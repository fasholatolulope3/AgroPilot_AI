import fs from "fs";
import os from "os";
import path from "path";
import crypto from "crypto";
import { spawn } from "child_process";
import ffmpegStatic from "ffmpeg-static";

// ffmpeg helpers: check a video is readable and short enough, and pull still frames out of it for the AI.
export const FFMPEG = ffmpegStatic || "ffmpeg";

export class VideoError extends Error {}

export function run(args: string[], timeoutMs: number): Promise<{ code: number | null; stderr: string }> {
  return new Promise((resolve) => {
    const p = spawn(FFMPEG, args, { windowsHide: true });
    let stderr = "";
    p.stderr.on("data", (d) => { if (stderr.length < 200_000) stderr += d.toString(); });
    const t = setTimeout(() => p.kill("SIGKILL"), timeoutMs);
    p.on("error", () => { clearTimeout(t); resolve({ code: -1, stderr: stderr || "ffmpeg could not be started" }); });
    p.on("close", (code) => { clearTimeout(t); resolve({ code, stderr }); });
  });
}
const toSec = (m: RegExpMatchArray) => Number(m[1]) * 3600 + Number(m[2]) * 60 + Number(m[3]);

// Reads the real duration from the file. Phone-recorded WebM often has no duration header, so we fall back to
// decoding (capped at 40 s) and reading the last timestamp. Also proves the video can be decoded.
export async function probeVideo(file: string): Promise<{ durationSec: number }> {
  const bad = () => { const e: any = new Error("This video could not be read. Please record it again."); e.status = 400; return e; };
  const head = await run(["-hide_banner", "-i", file], 15000);
  if (!/Stream #\d+:\d+.*Video:/.test(head.stderr)) throw bad();
  let durationSec: number | null = null;
  const m = /Duration: (\d+):(\d+):(\d+(?:\.\d+)?)/.exec(head.stderr);
  if (m) durationSec = toSec(m);
  const decode = await run(["-hide_banner", "-t", "40", "-i", file, "-frames:v", "1", "-f", "null", "-"], 20000);
  if (decode.code !== 0) throw bad();
  if (durationSec === null) {
    const full = await run(["-hide_banner", "-t", "40", "-i", file, "-f", "null", "-"], 45000);
    const times = [...full.stderr.matchAll(/time=(\d+):(\d+):(\d+(?:\.\d+)?)/g)];
    if (!times.length) throw bad();
    durationSec = toSec(times[times.length - 1]);
  }
  return { durationSec };
}

// Extracts up to `count` evenly spaced JPEG frames (max 1024 px wide) into a private temp folder.
// The caller MUST call cleanup() when done; it removes every extracted frame.
export async function extractFrames(videoPath: string, durationSec: number, count: number) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "agropilot-frames-"));
  const cleanup = () => fs.rmSync(dir, { recursive: true, force: true });
  try {
    const n = Math.max(1, count);
    const files: string[] = [];
    for (let i = 0; i < n; i++) {
      const t = Math.max(0, ((i + 0.5) / n) * durationSec); // middle of each segment, avoids black first/last frames
      const out = path.join(dir, `f${i}-${crypto.randomBytes(3).toString("hex")}.jpg`);
      const r = await run(["-hide_banner", "-y", "-ss", t.toFixed(2), "-i", videoPath, "-frames:v", "1", "-vf", "scale='min(1024,iw)':-2", "-q:v", "4", out], 20000);
      if (r.code === 0 && fs.existsSync(out) && fs.statSync(out).size > 500) files.push(out);
    }
    return { files, cleanup };
  } catch (e) { cleanup(); throw e; }
}
