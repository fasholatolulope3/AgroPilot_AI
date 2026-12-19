import "dotenv/config";
import fs from "fs";
import path from "path";
import crypto from "crypto";
import express, { Request, Response, NextFunction } from "express";
import cors from "cors";
import multer from "multer";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { prisma } from "./db";
import { requireAuth, signToken, AuthedRequest } from "./auth";
import { runAgent } from "./agent";
import { Ctx } from "./tools";
import { fetchWeather } from "./weather";
import { applyCaseUpdate, OUTCOMES } from "./cases";
import { LIMITS, UPLOADS } from "./media";
import { prepareVisuals } from "./visuals";
import { clean, matchCrop } from "./crops";
import { mediaRouter } from "./routes.media";
import { cleanupOrphans } from "./mediaStore";
import { COMMON_CROPS } from "./geo";

const app = express();
const allowedOrigins = (process.env.WEB_ORIGIN || "http://localhost:3000")
  .split(",")
  .map((s) => s.trim().replace(/\/+$/, ""))
  .filter(Boolean);
app.use(cors({
  origin: (origin, cb) => {
    if (!origin || allowedOrigins.includes(origin.replace(/\/+$/, ""))) return cb(null, true);
    cb(null, false);
  },
}));
app.use(express.json({ limit: "1mb" }));

app.get("/", (_req, res) => res.json({ ok: true, service: "farmiq-server" }));
app.get("/api/health", (_req, res) => res.json({ ok: true, service: "farmiq-server" }));
app.get("/favicon.ico", (_req, res) => res.status(204).end());

const EXT: Record<string, string> = { "image/jpeg": ".jpg", "image/png": ".png", "image/webp": ".webp" };
const upload = multer({
  limits: { fileSize: 8 * 1024 * 1024 },
  fileFilter: (_r, f, cb) => cb(null, !!EXT[f.mimetype]),
  storage: multer.diskStorage({
    destination: (req, _f, cb) => { const d = path.join(UPLOADS, (req as AuthedRequest).user.id); fs.mkdirSync(d, { recursive: true }); cb(null, d); },
    filename: (_r, f, cb) => cb(null, crypto.randomUUID() + EXT[f.mimetype]),
  }),
});

const wrap = (fn: (req: AuthedRequest, res: Response) => Promise<unknown>) => (req: Request, res: Response, next: NextFunction) =>
  fn(req as AuthedRequest, res).catch(next);
const j = (s: string | null) => (s ? JSON.parse(s) : null);
const caseOut = (c: any) => ({ ...c, assessment: j(c.assessment), recommendations: j(c.recommendations), safetyWarnings: j(c.safetyWarnings), sources: j(c.sources), weather: j(c.weather), costEstimate: j(c.costEstimate) });

// ---------- Auth ----------
const farmFields = {
  farmName: z.string().min(2).max(80), location: z.string().min(2).max(120), crops: z.string().min(2).max(200),
  farmType: z.string().max(40).optional(), sizeHectares: z.number().positive().max(100000).optional(),
};
const personFields = {
  name: z.string().min(2).max(80), phone: z.string().max(30).optional(),
  language: z.string().max(30).default("English"), experience: z.string().max(40).optional(),
};
const sha = (s: string) => crypto.createHash("sha256").update(s).digest("hex");

app.post("/api/auth/register", wrap(async (req, res) => {
  const b = z.object({ ...personFields, ...farmFields, email: z.string().email(), password: z.string().min(8).max(100) }).parse(req.body);
  if (await prisma.user.findUnique({ where: { email: b.email.toLowerCase() } })) return res.status(409).json({ error: "That email is already registered." });
  const u = await prisma.user.create({ data: { name: b.name, email: b.email.toLowerCase(), phone: b.phone, language: b.language, experience: b.experience,
    passwordHash: await bcrypt.hash(b.password, 10),
    farms: { create: { name: b.farmName, location: b.location, crops: b.crops, farmType: b.farmType, sizeHectares: b.sizeHectares } } } });
  res.json({ token: signToken(u) });
}));

// Password reset. There is no email/SMS provider yet, so the reset link is printed in the SERVER console
// (and returned in the response only when EXPOSE_RESET_LINK=true, for local demos). Same reply either way,
// so the endpoint does not reveal which emails are registered.
app.post("/api/auth/forgot-password", wrap(async (req, res) => {
  const b = z.object({ email: z.string().email() }).parse(req.body);
  const u = await prisma.user.findUnique({ where: { email: b.email.toLowerCase() } });
  let link: string | undefined;
  if (u) {
    const token = crypto.randomBytes(32).toString("hex");
    await prisma.passwordReset.create({ data: { userId: u.id, tokenHash: sha(token), expiresAt: new Date(Date.now() + 30 * 60000) } });
    link = `${allowedOrigins[0] || "http://localhost:3000"}/reset-password?token=${token}`;
    console.log(`[password reset] ${u.email}: ${link}`);
  }
  res.json({ ok: true, message: "If that email is registered, a reset link has been created.", ...(process.env.EXPOSE_RESET_LINK === "true" && link ? { devResetLink: link } : {}) });
}));
app.post("/api/auth/reset-password", wrap(async (req, res) => {
  const b = z.object({ token: z.string().min(20).max(200), password: z.string().min(8).max(100) }).parse(req.body);
  const r = await prisma.passwordReset.findUnique({ where: { tokenHash: sha(b.token) } });
  if (!r || r.usedAt || r.expiresAt < new Date()) return res.status(400).json({ error: "This reset link is invalid or has expired. Request a new one." });
  await prisma.$transaction([
    prisma.user.update({ where: { id: r.userId }, data: { passwordHash: await bcrypt.hash(b.password, 10) } }),
    prisma.passwordReset.update({ where: { id: r.id }, data: { usedAt: new Date() } }),
  ]);
  res.json({ ok: true });
}));
app.post("/api/auth/login", wrap(async (req, res) => {
  const b = z.object({ email: z.string().email(), password: z.string().min(1) }).parse(req.body);
  const u = await prisma.user.findUnique({ where: { email: b.email.toLowerCase() } });
  if (!u || !(await bcrypt.compare(b.password, u.passwordHash))) return res.status(401).json({ error: "Wrong email or password." });
  res.json({ token: signToken(u) });
}));
app.get("/api/me", requireAuth, wrap(async (req, res) => {
  const u = await prisma.user.findUnique({ where: { id: req.user.id }, select: { id: true, name: true, email: true, phone: true, language: true, experience: true, role: true, farms: true } });
  res.json(u);
}));
app.put("/api/me", requireAuth, wrap(async (req, res) => {
  const b = z.object({ ...personFields, ...farmFields }).parse(req.body);
  await prisma.user.update({ where: { id: req.user.id }, data: { name: b.name, phone: b.phone ?? null, language: b.language, experience: b.experience ?? null } });
  const farm = await prisma.farm.findFirst({ where: { userId: req.user.id }, orderBy: { createdAt: "asc" } });
  const data = { name: b.farmName, location: b.location, crops: b.crops, farmType: b.farmType ?? null, sizeHectares: b.sizeHectares ?? null };
  if (farm) await prisma.farm.update({ where: { id: farm.id }, data });
  else await prisma.farm.create({ data: { ...data, userId: req.user.id } });
  res.json({ ok: true });
}));

// Dashboard numbers come straight from the database.
app.get("/api/dashboard", requireAuth, wrap(async (req, res) => {
  const userId = req.user.id;
  const [total, active, escalated, recent] = await Promise.all([
    prisma.farmCase.count({ where: { userId } }),
    prisma.farmCase.count({ where: { userId, status: { in: ["ACTIVE", "IMPROVING", "UNRESOLVED", "ESCALATED"] } } }),
    prisma.farmCase.count({ where: { userId, status: "ESCALATED" } }),
    prisma.farmCase.findMany({ where: { userId }, orderBy: { createdAt: "desc" }, take: 3, select: { id: true, crop: true, summary: true, recommendations: true, createdAt: true } }),
  ]);
  res.json({ total, active, escalated, recent: recent.map((c) => ({ ...c, recommendations: j(c.recommendations) })) });
}));
// Current weather for the farm location (live from Open-Meteo; 502 with a clear message when unavailable).
app.get("/api/weather", requireAuth, wrap(async (req, res) => {
  const farm = await prisma.farm.findFirst({ where: { userId: req.user.id }, orderBy: { createdAt: "asc" } });
  const location = z.string().min(2).max(120).optional().parse(req.query.location) ?? farm?.location;
  if (!location) return res.status(400).json({ error: "Add your farm location to see the weather." });
  const lat = Number(req.query.lat), lon = Number(req.query.lon);
  const coords = Number.isFinite(lat) && Number.isFinite(lon) && req.query.lat !== undefined ? { latitude: lat, longitude: lon } : undefined;
  try { res.json(await fetchWeather(location, coords)); }
  catch (e: any) { res.status(502).json({ error: `Weather could not be loaded right now. ${e?.message ?? ""}`.trim() }); }
}));

// ---------- Uploads (private: stored per user, served only to the owner) ----------
app.post("/api/uploads", requireAuth, upload.single("image"), (req, res) => {
  if (!req.file) return res.status(400).json({ error: "Upload a JPG, PNG or WebP photo under 8 MB." });
  res.json({ imageId: req.file.filename });
});
app.get("/api/images/:file", requireAuth, (req, res) => {
  const file = path.basename(req.params.file);
  const p = path.join(UPLOADS, (req as AuthedRequest).user.id, file);
  fs.existsSync(p) ? res.sendFile(p) : res.status(404).json({ error: "Image not found." });
});

app.use(mediaRouter); // /api/media: photo + video upload, delete, signed streaming

// ---------- Agent ----------
const optText = (max: number) => z.string().max(max).optional().transform((s) => { const c = s ? clean(s) : ""; return c || undefined; });
const ReportSchema = z.object({
  crop: z.string().transform(clean).pipe(z.string().min(2, "Enter the name of your crop.").max(60)),
  variety: optText(60), growthStage: optText(40),
  location: z.string().transform(clean).pipe(z.string().min(2, "Enter your location.").max(160)),
  state: optText(60), lga: optText(60), community: optText(80),
  description: z.string().transform(clean).pipe(z.string().min(5, "Describe what you see in a few words.").max(2000)),
  startedWhen: optText(100),
  latitude: z.number().min(-90).max(90).optional(), longitude: z.number().min(-180).max(180).optional(),
});
const inflight = new Set<string>(); // one agent run per farmer + report at a time

app.post("/api/agent/chat", requireAuth, wrap(async (req, res) => {
  const b = z.object({
    report: ReportSchema,
    language: z.enum(["English", "Yoruba", "Hausa", "Igbo", "Pidgin"]).optional(),
    mediaIds: z.array(z.string().min(5).max(40)).max(LIMITS.maxImages + LIMITS.maxVideos).default([]),
    imageId: z.string().regex(/^[a-f0-9-]{36}\.(jpg|png|webp)$/).optional(), // legacy single-photo clients
    clientRef: z.string().min(8).max(64).regex(/^[A-Za-z0-9_-]+$/).optional(),
    messages: z.array(z.object({ role: z.enum(["user", "model"]), text: z.string().max(2000) })).max(12),
  }).parse(req.body);
  if (b.messages.length && b.messages[b.messages.length - 1].role !== "user") return res.status(400).json({ error: "Last message must be from the farmer." });

  // Same report sent twice (double tap, retry after a timeout): return the saved case instead of making a second one.
  if (b.clientRef) {
    const done = await prisma.farmCase.findFirst({ where: { userId: req.user.id, clientRef: b.clientRef }, include: { escalation: true } });
    if (done) return res.json({ reply: "This report was already submitted. Open the case to see the plan.", trace: [], caseId: done.id, escalated: !!done.escalation, duplicate: true });
  }
  const lock = `${req.user.id}:${b.clientRef ?? "none"}`;
  if (b.clientRef && inflight.has(lock)) return res.status(409).json({ error: "This report is already being checked. Please wait a moment." });

  // Only the farmer's own, still-unattached uploads can be used.
  let rows = b.mediaIds.length ? await prisma.media.findMany({ where: { id: { in: b.mediaIds }, userId: req.user.id, caseId: null }, orderBy: { createdAt: "asc" } }) : [];
  if (rows.length !== new Set(b.mediaIds).size) return res.status(400).json({ error: "One of your photos or videos is no longer available. Remove it and add it again." });
  if (b.imageId && !rows.length) {
    const p = path.join(UPLOADS, req.user.id, b.imageId);
    if (!fs.existsSync(p)) return res.status(400).json({ error: "Photo not found. Upload it again." });
    rows = [{ id: "legacy", userId: req.user.id, caseId: null, kind: "IMAGE", file: b.imageId, mime: b.imageId.endsWith(".png") ? "image/png" : b.imageId.endsWith(".webp") ? "image/webp" : "image/jpeg", sizeBytes: fs.statSync(p).size, durationSec: null, createdAt: new Date() }];
  }

  const prepared = await prepareVisuals(rows);
  const canonicalCrop = matchCrop(b.report.crop);
  const account = await prisma.user.findUnique({ where: { id: req.user.id }, select: { language: true } });
  const ctx: Ctx = {
    userId: req.user.id, language: b.language || account?.language || "English", visuals: prepared.visuals, evidenceNotes: prepared.notes, mediaIds: rows.filter((r) => r.id !== "legacy").map((r) => r.id),
    firstImageFile: rows.find((r) => r.kind === "IMAGE")?.file, clientRef: b.clientRef, canonicalCrop,
    report: b.report, retrieved: new Set(), trace: [...prepared.trace],
  };
  if (b.clientRef) inflight.add(lock);
  try {
    const out = await runAgent(ctx, b.messages);
    res.json({ ...out, evidence: { photos: prepared.imageCount, videos: prepared.videoCount, picturesAnalysed: prepared.visuals.length }, cropMatched: canonicalCrop });
  } catch (e: any) {
    console.error("Agent error:", e?.message);
    res.status(502).json({ error: /GEMINI_API_KEY/.test(e?.message) ? e.message : "The AI service could not be reached. Nothing was saved and your photos are still here. Please try again." });
  } finally {
    inflight.delete(lock);
    prepared.cleanup(); // removes temp video frames and resized copies
  }
}));

// Crop name suggestions: common Nigerian crops plus any crop with knowledge-base entries.
app.get("/api/crops", requireAuth, (_req, res) => res.json({ crops: COMMON_CROPS }));

// ---------- Cases & reminders ----------
app.get("/api/cases", requireAuth, wrap(async (req, res) => {
  const cases = await prisma.farmCase.findMany({ where: { userId: req.user.id }, orderBy: { createdAt: "desc" }, take: 50, include: { escalation: true } });
  res.json(cases.map(caseOut));
}));
app.get("/api/cases/:id", requireAuth, wrap(async (req, res) => {
  const c = await prisma.farmCase.findFirst({ where: { id: req.params.id, userId: req.user.id }, include: { reminders: { orderBy: { dueAt: "asc" } }, updates: { orderBy: { createdAt: "asc" } }, escalation: true } });
  if (!c) return res.status(404).json({ error: "Case not found." });
  const media = await prisma.media.findMany({ where: { caseId: c.id }, orderBy: { createdAt: "asc" } });
  res.json({ ...caseOut(c), media: media.map((m) => ({ id: m.id, kind: m.kind, file: m.file, mime: m.mime, durationSec: m.durationSec })) });
}));
app.get("/api/reminders", requireAuth, wrap(async (req, res) => {
  res.json(await prisma.followUpReminder.findMany({ where: { done: false, case: { userId: req.user.id } }, orderBy: { dueAt: "asc" }, include: { case: { select: { id: true, crop: true } } } }));
}));
app.post("/api/reminders/:id/complete", requireAuth, wrap(async (req, res) => {
  const b = z.object({ outcome: z.enum(OUTCOMES), note: z.string().max(1000).optional() }).parse(req.body);
  const r = await prisma.followUpReminder.findFirst({ where: { id: req.params.id, case: { userId: req.user.id } } });
  if (!r) return res.status(404).json({ error: "Reminder not found." });
  res.json({ ok: true, ...(await applyCaseUpdate(r.caseId, { outcome: b.outcome, note: b.note, reminderId: r.id })) });
}));
// Progress update with optional new photo (upload it first via /api/uploads, then pass imageId).
app.post("/api/cases/:id/updates", requireAuth, wrap(async (req, res) => {
  const b = z.object({
    outcome: z.enum(OUTCOMES), actionTaken: z.string().max(1000).optional(), note: z.string().max(1000).optional(),
    imageId: z.string().regex(/^[a-f0-9-]{36}\.(jpg|png|webp)$/).optional(),
  }).parse(req.body);
  const c = await prisma.farmCase.findFirst({ where: { id: req.params.id, userId: req.user.id } });
  if (!c) return res.status(404).json({ error: "Case not found." });
  if (b.imageId && !fs.existsSync(path.join(UPLOADS, req.user.id, b.imageId))) return res.status(400).json({ error: "Photo not found. Upload it again." });
  const open = await prisma.followUpReminder.findFirst({ where: { caseId: c.id, done: false }, orderBy: { dueAt: "asc" } });
  res.json({ ok: true, ...(await applyCaseUpdate(c.id, { outcome: b.outcome, actionTaken: b.actionTaken, note: b.note, imageFile: b.imageId, reminderId: open?.id })) });
}));

// ---------- Contact Us (public, validated, rate-limited & persisted) ----------
const contactHits = new Map<string, number[]>();
const CONTACT_WINDOW_MS = 15 * 60 * 1000;
const CONTACT_MAX = 5;

function isContactRateLimited(ip: string): boolean {
  const now = Date.now();
  const recent = (contactHits.get(ip) ?? []).filter((t) => now - t < CONTACT_WINDOW_MS);
  if (recent.length >= CONTACT_MAX) { contactHits.set(ip, recent); return true; }
  recent.push(now);
  contactHits.set(ip, recent);
  if (contactHits.size > 500) {
    for (const [k, v] of contactHits) if (!v.some((t) => now - t < CONTACT_WINDOW_MS)) contactHits.delete(k);
  }
  return false;
}

const ContactSchema = z.object({
  name: z.string().transform(clean).pipe(z.string().min(2, "Please enter your full name.").max(100)),
  email: z.string().trim().toLowerCase().email("Please enter a valid email address.").max(160),
  subject: z.string().transform(clean).pipe(z.string().min(3, "Please enter a short subject.").max(150)),
  message: z.string().transform(clean).pipe(z.string().min(10, "Please write at least 10 characters.").max(3000)),
  website: z.string().max(200).optional(), // honeypot: real users leave this empty
  formStartedAt: z.number().optional(),
});

app.post("/api/contact", wrap(async (req, res) => {
  const b = ContactSchema.parse(req.body);
  // Silently ignore bot submissions that filled the hidden honeypot field.
  if (b.website && b.website.trim().length > 0) return res.json({ ok: true, id: "received" });
  if (typeof b.formStartedAt === "number" && Date.now() - b.formStartedAt < 1500) {
    return res.status(400).json({ error: "Please take a moment to review your message before sending." });
  }
  const forwarded = String(req.headers["x-forwarded-for"] ?? "").split(",")[0].trim();
  const ip = forwarded || req.ip || "unknown";
  if (isContactRateLimited(ip)) {
    return res.status(429).json({ error: "Too many messages sent from this connection. Please wait 15 minutes and try again." });
  }
  const saved = await prisma.contactMessage.create({
    data: { name: b.name, email: b.email, subject: b.subject, message: b.message },
    select: { id: true },
  });
  console.log(`[contact] saved message ${saved.id} (${b.subject})`);
  res.status(201).json({ ok: true, id: saved.id });
}));

// ---------- Expert review (basic) ----------
app.get("/api/expert/escalations", requireAuth, wrap(async (req, res) => {
  if (!["EXTENSION_OFFICER", "ADMIN"].includes(req.user.role)) return res.status(403).json({ error: "Extension officers only." });
  const list = await prisma.expertEscalation.findMany({ orderBy: { createdAt: "desc" }, include: { case: true } });
  res.json(list.map((e) => ({ ...e, case: caseOut(e.case) })));
}));

app.use((err: any, _req: Request, res: Response, _next: NextFunction) => {
  if (err?.name === "ZodError") return res.status(400).json({ error: "Please check the form: " + err.issues.map((i: any) => `${i.path.join(".")} ${i.message}`).join("; ") });
  console.error(err);
  res.status(500).json({ error: "Something went wrong on the server." });
});

if (!process.env.VERCEL) {
  const port = Number(process.env.PORT) || 4000;
  app.listen(port, () => {
    console.log(`FarmIQ API on http://localhost:${port}`);
    // Remove uploads that never became part of a report (and abandoned half-uploads): at start-up, then hourly.
    const sweep = () => cleanupOrphans().then((r) => { if (r.orphans || r.tmp) console.log(`[cleanup] removed ${r.orphans} unattached uploads, ${r.tmp} partial files`); }).catch((e) => console.error("[cleanup]", e?.message));
    sweep(); setInterval(sweep, 3600 * 1000).unref();
  });
}

export default app;
