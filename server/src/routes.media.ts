import fs from "fs";
import path from "path";
import crypto from "crypto";
import { Router, Request, Response, NextFunction } from "express";
import multer from "multer";
import { prisma } from "./db";
import { requireAuth, readUser, AuthedRequest } from "./auth";
import { LIMITS, UPLOADS, MEDIA_FILE_RE, UploadError, acceptUpload, identify, mediaPath } from "./media";
import { signMedia, verifyMedia } from "./mediaStore";

// Photo + video upload and private streaming.
export const mediaRouter = Router();

const upload = multer({
  limits: { fileSize: LIMITS.videoBytes, files: 1 },
  storage: multer.diskStorage({
    destination: (req, _f, cb) => { const d = path.join(UPLOADS, (req as AuthedRequest).user.id); fs.mkdirSync(d, { recursive: true }); cb(null, d); },
    filename: (_r, _f, cb) => cb(null, `.tmp-${crypto.randomUUID()}`), // renamed only after the content is verified
  }),
});

const single = (req: Request, res: Response, next: NextFunction) =>
  upload.single("file")(req, res, (err: any) => {
    if (!err) return next();
    if (err.code === "LIMIT_FILE_SIZE") return res.status(413).json({ error: `This file is too big. Videos can be up to ${LIMITS.videoBytes / 1048576} MB and photos up to ${LIMITS.imageBytes / 1048576} MB.` });
    res.status(400).json({ error: "The upload failed. Please try again." });
  });

const out = (m: { id: string; kind: string; file: string; mime: string; sizeBytes: number; durationSec: number | null }) =>
  ({ id: m.id, kind: m.kind, file: m.file, mime: m.mime, sizeBytes: m.sizeBytes, durationSec: m.durationSec });

// Upload one photo or video. Field name: "file" (the old "image" field is still accepted by the legacy route in index.ts).
mediaRouter.post("/api/media", requireAuth, single, async (req, res, next) => {
  try {
    const r = req as AuthedRequest;
    if (!req.file) return res.status(400).json({ error: "No file received. Choose a photo or a video." });
    // 1) What is it really, and is that type/size allowed? (bad files get the precise error, whatever the counts are)
    const info = identify(req.file.path, req.file.size);
    // 2) Count unattached uploads so one report cannot pile up unlimited files.
    const pending = await prisma.media.count({ where: { userId: r.user.id, caseId: null, kind: info.kind } });
    const max = info.kind === "VIDEO" ? LIMITS.maxVideos : LIMITS.maxImages;
    if (pending >= max) { fs.rmSync(req.file.path, { force: true }); return res.status(409).json({ error: `You can add up to ${max} ${info.kind === "VIDEO" ? "videos" : "photos"} to one report. Remove one first.` }); }
    // 3) Full check (video length, decodability) and final name.
    const a = await acceptUpload({ path: req.file.path, size: req.file.size }, { allowVideo: true });
    const m = await prisma.media.create({ data: { userId: r.user.id, kind: a.kind, file: a.file, mime: a.mime, sizeBytes: a.sizeBytes, durationSec: a.durationSec } });
    res.json(out(m));
  } catch (e: any) {
    if (e instanceof UploadError || e?.status) return res.status(e.status || 400).json({ error: e.message });
    next(e);
  }
});

// Remove an upload that is not yet part of a saved report.
mediaRouter.delete("/api/media/:id", requireAuth, async (req, res, next) => {
  try {
    const r = req as AuthedRequest;
    const m = await prisma.media.findFirst({ where: { id: req.params.id, userId: r.user.id } });
    if (!m) return res.status(404).json({ error: "File not found." });
    if (m.caseId) return res.status(409).json({ error: "This file belongs to a saved report and cannot be removed." });
    fs.rmSync(mediaPath(m.userId, m.file), { force: true });
    await prisma.media.delete({ where: { id: m.id } });
    res.json({ ok: true });
  } catch (e) { next(e); }
});

// A short-lived signed link for the owner, so <video>/<img> tags can load private files.
mediaRouter.get("/api/media/:file/link", requireAuth, async (req, res, next) => {
  try {
    const r = req as AuthedRequest;
    if (!MEDIA_FILE_RE.test(req.params.file)) return res.status(404).json({ error: "File not found." });
    const m = await prisma.media.findFirst({ where: { file: req.params.file, userId: r.user.id } });
    if (!m) return res.status(404).json({ error: "File not found." });
    const { exp, sig } = signMedia(m.file);
    res.json({ url: `/api/media/${m.file}/raw?exp=${exp}&sig=${sig}` });
  } catch (e) { next(e); }
});

// Streams the file (Range supported by sendFile, so videos can seek). Needs a valid signature OR the owner's login.
mediaRouter.get("/api/media/:file/raw", async (req, res, next) => {
  try {
    const file = req.params.file;
    if (!MEDIA_FILE_RE.test(file)) return res.status(404).json({ error: "File not found." });
    const m = await prisma.media.findUnique({ where: { file } });
    if (!m) return res.status(404).json({ error: "File not found." });
    const user = readUser(req);
    const signed = verifyMedia(file, Number(req.query.exp), String(req.query.sig ?? ""));
    if (!signed && user?.id !== m.userId) return res.status(403).json({ error: "This link is not valid or has expired." });
    const p = mediaPath(m.userId, m.file);
    if (!fs.existsSync(p)) return res.status(404).json({ error: "File not found." });
    res.setHeader("Content-Type", m.mime);
    res.setHeader("X-Content-Type-Options", "nosniff");
    res.setHeader("Cache-Control", "private, max-age=600");
    res.sendFile(p);
  } catch (e) { next(e); }
});
