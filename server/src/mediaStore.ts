import fs from "fs";
import path from "path";
import crypto from "crypto";
import { prisma } from "./db";
import { UPLOADS, mediaPath } from "./media";

// Short-lived signed links so a <video> tag (which cannot send a login header) can stream a private file.
const key = () => crypto.createHmac("sha256", process.env.JWT_SECRET || "").update("agropilot-media-url").digest();
const mac = (file: string, exp: number) => crypto.createHmac("sha256", key()).update(`${file}.${exp}`).digest("hex");
export function signMedia(file: string, ttlSec = 900) { const exp = Math.floor(Date.now() / 1000) + ttlSec; return { exp, sig: mac(file, exp) }; }
export function verifyMedia(file: string, exp: number, sig: string) {
  if (!Number.isFinite(exp) || exp < Date.now() / 1000 || typeof sig !== "string") return false;
  const a = Buffer.from(mac(file, exp)); const b = Buffer.from(sig);
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

// Deletes uploads that were never attached to a report, and half-finished uploads (.tmp- files).
export async function cleanupOrphans(maxAgeMs = 24 * 3600 * 1000) {
  const old = await prisma.media.findMany({ where: { caseId: null, createdAt: { lt: new Date(Date.now() - maxAgeMs) } } });
  for (const m of old) fs.rmSync(mediaPath(m.userId, m.file), { force: true });
  if (old.length) await prisma.media.deleteMany({ where: { id: { in: old.map((m) => m.id) } } });
  let tmp = 0;
  if (fs.existsSync(UPLOADS)) for (const u of fs.readdirSync(UPLOADS)) {
    const dir = path.join(UPLOADS, u);
    if (!fs.statSync(dir).isDirectory()) continue;
    for (const f of fs.readdirSync(dir)) {
      if (f.startsWith(".tmp-") && Date.now() - fs.statSync(path.join(dir, f)).mtimeMs > 3600 * 1000) { fs.rmSync(path.join(dir, f), { force: true }); tmp++; }
    }
  }
  return { orphans: old.length, tmp };
}
