import { call, check, upload, API } from "./smokeLib";
import { signMedia } from "./mediaStore";
import { matchCrop } from "./crops";
import path from "path";
import { mediaTests2 } from "./smokeMedia2";

export const A = (n: string) => path.join(__dirname, "..", "test-assets", n);

// Part 1: crop matching, upload validation, limits and privacy. Uses real CC0 photos and videos built from them
// (see server/test-assets/README.md).
export async function mediaTests(userId: string, ta: string, tb: string) {
  check("crop match: Cassava", matchCrop("Cassava") === "cassava");
  check("crop match: typo 'cassva'", matchCrop("cassva") === "cassava");
  check("crop match: 'corn' -> maize", matchCrop("corn") === "maize");
  check("crop match: 'white yam' -> yam", matchCrop("white yam") === "yam");
  check("crop match: custom 'Garden egg' -> none (kept as typed)", matchCrop("Garden egg") === null);
  check("crop match: custom 'Watermelon' -> none (kept as typed)", matchCrop("Watermelon") === null);

  check("upload requires login", (await upload(A("tomato-septoria-1.jpg"))).status === 401);
  const p1 = await upload(A("tomato-septoria-1.jpg"), ta);
  check("upload JPEG photo", p1.status === 200 && p1.data.kind === "IMAGE" && p1.data.mime === "image/jpeg", JSON.stringify(p1.data));
  const p2 = await upload(A("cassava.jpg"), ta);
  check("upload a second photo (multiple photos)", p2.status === 200 && p2.data.id !== p1.data.id);
  const p3 = await upload(A("blurry.jpg"), ta);
  check("upload blurry photo is accepted (AI judges clarity)", p3.status === 200);
  const long = await upload(A("too-long-35s.mp4"), ta);
  check("rejects video longer than 30 s (clear message)", long.status === 413 && /35 seconds/.test(long.data.error), JSON.stringify(long.data));
  const mp4 = await upload(A("tomato-video.mp4"), ta);
  check("upload MP4 video, duration read by server", mp4.status === 200 && mp4.data.kind === "VIDEO" && Math.abs(mp4.data.durationSec - 8) < 1, JSON.stringify(mp4.data));
  const webm = await upload(A("tomato-video.webm"), ta);
  check("upload WebM video (Android / desktop recording format)", webm.status === 200 && webm.data.mime === "video/webm", JSON.stringify(webm.data));
  check("video limit: third video rejected", (await upload(A("tomato-video.mov"), ta)).status === 409);
  check("rejects text file renamed to .jpg", (await upload(A("fake-photo.jpg"), ta)).status === 415);
  check("rejects non-media file named .mp4", (await upload(A("fake-photo.jpg"), ta, "clip.mp4")).status === 415);
  const big = await upload(A("too-big.jpg"), ta);
  check("rejects photo over 10 MB", big.status === 413, `${big.status} ${JSON.stringify(big.data)}`);

  const extra: string[] = [];
  for (let i = 0; i < 4; i++) { const r = await upload(A("tomato-septoria-2.jpg"), ta); if (r.status === 200) extra.push(r.data.id); }
  check("photo limit: 7th photo rejected", (await upload(A("tomato-septoria-2.jpg"), ta)).status === 409);

  const file = mp4.data.file as string;
  check("other farmer cannot get a link", (await call(`/api/media/${file}/link`, { token: tb })).status === 404);
  check("other farmer cannot delete", (await call(`/api/media/${mp4.data.id}`, { method: "DELETE", token: tb })).status === 404);
  check("raw file without link or login -> 403", (await fetch(`${API}/api/media/${file}/raw`)).status === 403);
  const link = await call(`/api/media/${file}/link`, { token: ta });
  const ok = await fetch(API + link.data.url);
  check("signed link streams the video (no login header)", ok.status === 200 && ok.headers.get("content-type") === "video/mp4");
  check("video supports Range requests (seeking on phones)", (await fetch(API + link.data.url, { headers: { Range: "bytes=0-99" } })).status === 206);
  check("tampered signature rejected", (await fetch(API + link.data.url.replace(/sig=.{6}/, "sig=000000"))).status === 403);
  const old = signMedia(file, -10);
  check("expired link rejected", (await fetch(`${API}/api/media/${file}/raw?exp=${old.exp}&sig=${old.sig}`)).status === 403);
  check("path traversal in file name rejected", (await fetch(`${API}/api/media/..%2f..%2f.env/raw`)).status === 404);

  await mediaTests2(userId, ta, tb, { p1: p1.data, p2: p2.data, p3: p3.data, mp4: mp4.data, webm: webm.data, extra });
}
