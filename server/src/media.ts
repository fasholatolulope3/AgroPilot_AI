import fs from "fs";
import os from "os";
import path from "path";
import crypto from "crypto";
import { probeVideo } from "./video";

// Photo + video verification by file CONTENT (not by what the browser claims), size and duration limits.

export const UPLOADS = process.env.VERCEL
  ? path.join(os.tmpdir(), "agropilot-uploads")
  : path.join(__dirname, "..", "uploads");
export const LIMITS = {
  maxImages: 6, maxVideos: 2,
  imageBytes: 10 * 1024 * 1024, videoBytes: 100 * 1024 * 1024, videoSeconds: 30,
  aiFrames: 8, // total video frames sent to the AI per report
};
export const MEDIA_FILE_RE = /^[a-f0-9-]{36}\.(jpg|png|webp|heic|mp4|mov|webm|3gp)$/;

export class UploadError extends Error {
  constructor(message: string, public status = 400) { super(message); }
}

type Info = { kind: "IMAGE" | "VIDEO"; mime: string; ext: string };
const HEIC = ["heic", "heix", "hevc", "hevx", "heim", "heis", "mif1", "msf1"];
const MP4 = ["isom", "iso2", "iso4", "iso5", "iso6", "mp41", "mp42", "avc1", "M4V ", "M4VH", "M4VP", "dash", "mmp4"];

// Identify a file from its first bytes. Returns null for anything we do not accept.
export function sniff(b: Buffer): Info | null {
  if (b.length < 12) return null;
  if (b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return { kind: "IMAGE", mime: "image/jpeg", ext: "jpg" };
  if (b.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return { kind: "IMAGE", mime: "image/png", ext: "png" };
  if (b.toString("ascii", 0, 4) === "RIFF" && b.toString("ascii", 8, 12) === "WEBP") return { kind: "IMAGE", mime: "image/webp", ext: "webp" };
  if (b.readUInt32BE(0) === 0x1a45dfa3) return { kind: "VIDEO", mime: "video/webm", ext: "webm" };
  if (b.toString("ascii", 4, 8) === "ftyp") {
    const brand = b.toString("ascii", 8, 12);
    if (HEIC.includes(brand)) return { kind: "IMAGE", mime: "image/heic", ext: "heic" };
    if (brand === "qt  ") return { kind: "VIDEO", mime: "video/quicktime", ext: "mov" };
    if (brand.startsWith("3g")) return { kind: "VIDEO", mime: "video/3gpp", ext: "3gp" };
    if (MP4.includes(brand)) return { kind: "VIDEO", mime: "video/mp4", ext: "mp4" };
  }
  return null;
}

// Cheap first look at a temp file: what is it really, and is the type allowed? Throws UploadError (and deletes the file) if not.
export function identify(filePath: string, size: number): Info {
  const fd = fs.openSync(filePath, "r"); const head = Buffer.alloc(16);
  try { fs.readSync(fd, head, 0, 16, 0); } finally { fs.closeSync(fd); }
  const info = sniff(head);
  if (!info) { fs.rmSync(filePath, { force: true }); throw new UploadError("This file type is not supported. Use a JPG, PNG, WebP or HEIC photo, or an MP4, MOV, WebM or 3GP video.", 415); }
  const max = info.kind === "IMAGE" ? LIMITS.imageBytes : LIMITS.videoBytes;
  if (size > max) { fs.rmSync(filePath, { force: true }); throw new UploadError(`This ${info.kind === "IMAGE" ? "photo" : "video"} is too big (${Math.round(size / 1048576)} MB). The limit is ${max / 1048576} MB.`, 413); }
  return info;
}

export type Accepted = { file: string; kind: "IMAGE" | "VIDEO"; mime: string; sizeBytes: number; durationSec: number | null };

// Verifies an uploaded temp file and gives it its final, safe name. Deletes the temp file on any failure.
export async function acceptUpload(f: { path: string; size: number }, o: { allowVideo: boolean }): Promise<Accepted> {
  try {
    const fd = fs.openSync(f.path, "r"); const head = Buffer.alloc(16);
    try { fs.readSync(fd, head, 0, 16, 0); } finally { fs.closeSync(fd); }
    const info = sniff(head);
    if (!info) throw new UploadError(`This file type is not supported. Use a JPG, PNG, WebP or HEIC photo${o.allowVideo ? ", or an MP4, MOV, WebM or 3GP video" : ""}.`, 415);
    if (info.kind === "VIDEO" && !o.allowVideo) throw new UploadError("Only photos are accepted here.", 415);
    const max = info.kind === "IMAGE" ? LIMITS.imageBytes : LIMITS.videoBytes;
    if (f.size > max) throw new UploadError(`This ${info.kind === "IMAGE" ? "photo" : "video"} is too big (${Math.round(f.size / 1048576)} MB). The limit is ${max / 1048576} MB.`, 413);
    let durationSec: number | null = null;
    if (info.kind === "VIDEO") {
      durationSec = (await probeVideo(f.path)).durationSec;
      if (durationSec > LIMITS.videoSeconds + 0.5) throw new UploadError(`This video is ${Math.round(durationSec)} seconds long. The limit is ${LIMITS.videoSeconds} seconds. Please record a shorter one.`, 413);
    }
    const file = `${crypto.randomUUID()}.${info.ext}`;
    fs.renameSync(f.path, path.join(path.dirname(f.path), file));
    return { file, kind: info.kind, mime: info.mime, sizeBytes: f.size, durationSec };
  } catch (e) {
    fs.rmSync(f.path, { force: true });
    throw e;
  }
}

export const mediaPath = (userId: string, file: string) => path.join(UPLOADS, userId, file);
