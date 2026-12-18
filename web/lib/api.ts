const BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";
export const getToken = () => (typeof window !== "undefined" ? localStorage.getItem("ap_token") : null);
export const setToken = (t: string) => localStorage.setItem("ap_token", t);
export const clearToken = () => localStorage.removeItem("ap_token");

export async function api<T = any>(path: string, opts: { method?: string; body?: unknown; form?: FormData } = {}): Promise<T> {
  const headers: Record<string, string> = {};
  const t = getToken();
  if (t) headers.Authorization = `Bearer ${t}`;
  let body: BodyInit | undefined;
  if (opts.form) body = opts.form;
  else if (opts.body !== undefined) { headers["Content-Type"] = "application/json"; body = JSON.stringify(opts.body); }
  let res: Response;
  try {
    res = await fetch(BASE + path, { method: opts.method || (body ? "POST" : "GET"), headers, body });
  } catch {
    throw new Error("Cannot reach the AgroPilot server. Check that it is running and your connection works.");
  }
  const data = await res.json().catch(() => ({}));
  if (res.status === 401 && t) { clearToken(); window.location.href = "/"; }
  if (!res.ok) throw new Error(data.error || "Something went wrong.");
  return data as T;
}

export const API_BASE = BASE;

export type UploadedMedia = { id: string; kind: "IMAGE" | "VIDEO"; file: string; mime: string; sizeBytes: number; durationSec: number | null };

// Uploads one photo or video with real progress (fetch cannot report upload progress, XHR can). Cancellable.
export function uploadMedia(file: File | Blob, name: string, onProgress: (pct: number) => void, signal?: AbortSignal): Promise<UploadedMedia> {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open("POST", BASE + "/api/media");
    const t = getToken();
    if (t) xhr.setRequestHeader("Authorization", `Bearer ${t}`);
    xhr.upload.onprogress = (e) => { if (e.lengthComputable) onProgress(Math.round((e.loaded / e.total) * 100)); };
    xhr.onload = () => {
      let data: any = {};
      try { data = JSON.parse(xhr.responseText); } catch { /* not JSON */ }
      if (xhr.status === 401) { clearToken(); window.location.href = "/login"; return; }
      if (xhr.status >= 200 && xhr.status < 300) { onProgress(100); resolve(data); }
      else reject(new Error(data.error || "The upload failed. Please try again."));
    };
    xhr.onerror = () => reject(new Error("The upload was interrupted. Check your connection and tap Try again."));
    xhr.ontimeout = () => reject(new Error("The upload took too long. Check your connection and try again."));
    xhr.onabort = () => reject(new DOMException("Upload cancelled", "AbortError"));
    xhr.timeout = 5 * 60 * 1000;
    signal?.addEventListener("abort", () => xhr.abort());
    const fd = new FormData();
    fd.append("file", file, name);
    xhr.send(fd);
  });
}

// Private files are loaded through a short-lived signed link so <img> and <video> tags work without a login header.
export async function mediaLink(file: string): Promise<string | null> {
  try { const { url } = await api<{ url: string }>(`/api/media/${file}/link`); return BASE + url; } catch { return null; }
}

// Images are private, so they are fetched with the login token and shown from a blob URL.
export async function imageUrl(file: string): Promise<string | null> {
  const res = await fetch(`${BASE}/api/images/${file}`, { headers: { Authorization: `Bearer ${getToken()}` } }).catch(() => null);
  return res && res.ok ? URL.createObjectURL(await res.blob()) : null;
}
