import fs from "fs";
import os from "os";
import path from "path";
import crypto from "crypto";
import { Media } from "@prisma/client";
import { LIMITS, mediaPath } from "./media";
import { extractFrames, run } from "./video";

// Turns a report's stored photos and videos into the still images the AI model actually sees.
// Videos are never sent as videos: we extract evenly spaced frames. Temp files are removed by cleanup().

export type Visual = { mimeType: string; data: string; label: string };
export type VisualTrace = { tool: string; ok: boolean; note: string };

const SHRINK_ABOVE = 1024 * 1024;       // photos bigger than this are downscaled before sending
const MAX_INLINE_TOTAL = 14 * 1024 * 1024; // keeps the whole request under the model's inline limit
const MAX_HEIC = 5 * 1024 * 1024;

export async function prepareVisuals(rows: Media[]) {
  const visuals: Visual[] = [];
  const notes: string[] = [];       // facts the agent must be told (e.g. "video 1 could not be read")
  const trace: VisualTrace[] = [];  // shown to the farmer as steps that ran or failed
  const cleanups: (() => void)[] = [];
  let total = 0;

  const add = (v: Visual) => {
    const size = Math.ceil((v.data.length * 3) / 4);
    if (total + size > MAX_INLINE_TOTAL) { notes.push(`${v.label} was skipped because the report is too large to analyse in one go.`); return false; }
    total += size; visuals.push(v); return true;
  };

  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "agropilot-img-"));
  cleanups.push(() => fs.rmSync(tmp, { recursive: true, force: true }));

  const images = rows.filter((r) => r.kind === "IMAGE");
  const videos = rows.filter((r) => r.kind === "VIDEO");

  for (let i = 0; i < images.length; i++) {
    const m = images[i]; const label = `Photo ${i + 1} of ${images.length}`;
    const src = mediaPath(m.userId, m.file);
    try {
      if (m.mime === "image/heic") {
        if (m.sizeBytes > MAX_HEIC) { notes.push(`${label} (HEIC) is too large to analyse. Ask the farmer for a JPG or a smaller photo.`); continue; }
        add({ mimeType: "image/heic", data: fs.readFileSync(src).toString("base64"), label });
        continue;
      }
      let file = src; let mimeType = m.mime;
      if (m.sizeBytes > SHRINK_ABOVE) {
        const out = path.join(tmp, `${crypto.randomBytes(4).toString("hex")}.jpg`);
        const r = await run(["-hide_banner", "-y", "-i", src, "-vf", "scale='min(1600,iw)':-2", "-q:v", "3", out], 20000);
        if (r.code === 0 && fs.existsSync(out)) { file = out; mimeType = "image/jpeg"; }
        else if (m.sizeBytes > 5 * 1024 * 1024) { notes.push(`${label} is very large and could not be resized, so it was skipped.`); continue; }
      }
      add({ mimeType, data: fs.readFileSync(file).toString("base64"), label });
    } catch { notes.push(`${label} could not be read from storage and was skipped.`); }
  }

  // Share the frame budget between videos, but always at least 3 frames each.
  const perVideo = videos.length ? Math.max(3, Math.floor(LIMITS.aiFrames / videos.length)) : 0;
  for (let i = 0; i < videos.length; i++) {
    const m = videos[i]; const name = `Video ${i + 1}`;
    try {
      const { files, cleanup } = await extractFrames(mediaPath(m.userId, m.file), m.durationSec ?? LIMITS.videoSeconds, perVideo);
      cleanups.push(cleanup);
      if (!files.length) throw new Error("no frames");
      let used = 0;
      files.forEach((f, k) => {
        const at = ((k + 0.5) / files.length) * (m.durationSec ?? 0);
        if (add({ mimeType: "image/jpeg", data: fs.readFileSync(f).toString("base64"), label: `${name}, frame ${k + 1} of ${files.length} (about ${at.toFixed(0)}s into a ${(m.durationSec ?? 0).toFixed(0)}s video)` })) used++;
      });
      trace.push({ tool: "extractVideoFrames", ok: used > 0, note: used > 0 ? `${name}: ${used} frames` : `${name}: too large to analyse` });
    } catch {
      notes.push(`${name} was uploaded but no pictures could be taken from it, so it was NOT analysed. Say so to the farmer and ask for photos instead.`);
      trace.push({ tool: "extractVideoFrames", ok: false, note: `${name} could not be read` });
    }
  }
  return { visuals, notes, trace, imageCount: images.length, videoCount: videos.length, cleanup: () => cleanups.forEach((c) => c()) };
}
