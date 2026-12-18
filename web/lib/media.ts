// Client-side checks and helpers for photos and videos. The server repeats every check by inspecting the file itself.
export const LIMITS = { maxImages: 6, maxVideos: 2, imageMB: 10, videoMB: 100, videoSeconds: 30 };

const IMG_EXT = /\.(jpe?g|png|webp|heic|heif)$/i;
const VID_EXT = /\.(mp4|mov|webm|3gp|m4v)$/i;

export function kindOf(f: File): "IMAGE" | "VIDEO" | null {
  if (f.type.startsWith("image/") || IMG_EXT.test(f.name)) return IMG_EXT.test(f.name) || /^image\/(jpeg|png|webp|heic|heif)$/.test(f.type) ? "IMAGE" : null;
  if (f.type.startsWith("video/") || VID_EXT.test(f.name)) return VID_EXT.test(f.name) || /^video\/(mp4|quicktime|webm|3gpp|x-m4v)$/.test(f.type) ? "VIDEO" : null;
  return null;
}

// Reads a video's length in the browser. Returns null when the browser cannot tell (the server then checks it).
export function videoDuration(url: string): Promise<number | null> {
  return new Promise((resolve) => {
    const v = document.createElement("video");
    v.preload = "metadata";
    const done = (n: number | null) => { v.removeAttribute("src"); v.load(); resolve(n); };
    v.onloadedmetadata = () => done(Number.isFinite(v.duration) ? v.duration : null);
    v.onerror = () => done(null);
    setTimeout(() => done(null), 8000);
    v.src = url;
  });
}

// Shrinks big phone photos before upload (saves mobile data). If the browser cannot decode the file (e.g. HEIC on
// Android), the original is uploaded unchanged and the server handles it.
export async function shrinkImage(f: File, maxSide = 2048): Promise<{ blob: Blob; name: string }> {
  const keep = { blob: f as Blob, name: f.name || "photo.jpg" };
  if (f.size < 1.2 * 1024 * 1024 || /\.(heic|heif)$/i.test(f.name) || /heic|heif/.test(f.type)) return keep;
  try {
    const bmp = await createImageBitmap(f);
    const scale = Math.min(1, maxSide / Math.max(bmp.width, bmp.height));
    const c = document.createElement("canvas");
    c.width = Math.round(bmp.width * scale); c.height = Math.round(bmp.height * scale);
    c.getContext("2d")!.drawImage(bmp, 0, 0, c.width, c.height);
    bmp.close();
    const blob: Blob | null = await new Promise((r) => c.toBlob(r, "image/jpeg", 0.85));
    if (blob && blob.size < f.size) return { blob, name: (f.name || "photo").replace(/\.\w+$/, "") + ".jpg" };
  } catch { /* fall back to the original */ }
  return keep;
}

export const mb = (n: number) => `${(n / 1048576).toFixed(n > 10485760 ? 0 : 1)} MB`;
export const newRef = () => (typeof crypto !== "undefined" && "randomUUID" in crypto ? crypto.randomUUID() : `r${Date.now()}${Math.random().toString(36).slice(2)}`).replace(/[^A-Za-z0-9_-]/g, "");
