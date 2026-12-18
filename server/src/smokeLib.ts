// Tiny helpers for the smoke test (src/smoke.ts).
export const API = process.env.API || "http://localhost:4000";
export let failed = 0;
export const check = (name: string, ok: boolean, extra = "") => {
  console.log(`${ok ? "PASS" : "FAIL"}  ${name}${ok ? "" : "  " + extra}`);
  if (!ok) failed++;
};
export const markFailed = () => { failed++; };

// Multipart upload of a file from disk (what the browser does for /api/media).
export async function upload(filePath: string, token?: string, asName?: string) {
  const fs = await import("fs"); const path = await import("path");
  const fd = new FormData();
  fd.append("file", new Blob([fs.readFileSync(filePath)]), asName ?? path.basename(filePath));
  const res = await fetch(API + "/api/media", { method: "POST", headers: token ? { Authorization: `Bearer ${token}` } : {}, body: fd });
  return { status: res.status, data: (await res.json().catch(() => ({}))) as any };
}

export async function call(path: string, o: { method?: string; body?: unknown; token?: string } = {}) {
  const res = await fetch(API + path, {
    method: o.method || (o.body ? "POST" : "GET"),
    headers: { "Content-Type": "application/json", ...(o.token ? { Authorization: `Bearer ${o.token}` } : {}) },
    body: o.body ? JSON.stringify(o.body) : undefined,
  });
  return { status: res.status, data: (await res.json().catch(() => ({}))) as any };
}
