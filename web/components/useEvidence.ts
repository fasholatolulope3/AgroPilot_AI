"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { api, uploadMedia, UploadedMedia } from "@/lib/api";
import { LIMITS, kindOf, mb, shrinkImage, videoDuration } from "@/lib/media";

export type Item = {
  key: string; kind: "IMAGE" | "VIDEO"; name: string; size: number; preview: string;
  status: "uploading" | "done" | "error"; progress: number; error?: string; media?: UploadedMedia; source: File | Blob;
};

// Holds the photos and videos for one report. Each file is checked, then uploaded straight away with progress,
// so pressing Submit later is quick. Items can be retried, removed or replaced.
export function useEvidence() {
  const [items, setItems] = useState<Item[]>([]);
  const [notices, setNotices] = useState<string[]>([]);
  const ref = useRef<Item[]>([]);
  const ctrls = useRef(new Map<string, AbortController>());

  const commit = useCallback((fn: (cur: Item[]) => Item[]) => { ref.current = fn(ref.current); setItems(ref.current); }, []);
  const patch = useCallback((key: string, p: Partial<Item>) => commit((cur) => cur.map((i) => (i.key === key ? { ...i, ...p } : i))), [commit]);

  const upload = useCallback(async (it: Item) => {
    const ctrl = new AbortController(); ctrls.current.set(it.key, ctrl);
    patch(it.key, { status: "uploading", progress: 0, error: undefined });
    try {
      let body: Blob = it.source; let name = it.name;
      if (it.kind === "IMAGE") { const s = await shrinkImage(it.source as File); body = s.blob; name = s.name; }
      const media = await uploadMedia(body, name, (p) => patch(it.key, { progress: p }), ctrl.signal);
      patch(it.key, { status: "done", progress: 100, media });
    } catch (e: any) {
      if (e?.name === "AbortError") return;
      patch(it.key, { status: "error", error: e?.message || "The upload failed. Please try again." });
    } finally { ctrls.current.delete(it.key); }
  }, [patch]);

  const addFiles = useCallback(async (files: File[]) => {
    const problems: string[] = [];
    for (const f of files) {
      const kind = kindOf(f);
      const counted = (k: string) => ref.current.filter((i) => i.kind === k && i.status !== "error").length;
      if (!kind) { problems.push(`"${f.name}" is not a supported file. Use a photo (JPG, PNG, WebP, HEIC) or a video (MP4, MOV, WebM, 3GP).`); continue; }
      const maxMB = kind === "IMAGE" ? LIMITS.imageMB : LIMITS.videoMB;
      if (f.size > maxMB * 1048576) { problems.push(`"${f.name}" is too big (${mb(f.size)}). The limit is ${maxMB} MB.`); continue; }
      if (f.size < 200) { problems.push(`"${f.name}" looks empty. Please try again.`); continue; }
      if (kind === "IMAGE" && counted("IMAGE") >= LIMITS.maxImages) { problems.push(`You can add up to ${LIMITS.maxImages} photos. Remove one to add another.`); continue; }
      if (kind === "VIDEO" && counted("VIDEO") >= LIMITS.maxVideos) { problems.push(`You can add up to ${LIMITS.maxVideos} videos. Remove one to add another.`); continue; }
      const preview = URL.createObjectURL(f);
      if (kind === "VIDEO") {
        const d = await videoDuration(preview);
        if (d !== null && d > LIMITS.videoSeconds + 0.5) { URL.revokeObjectURL(preview); problems.push(`"${f.name || "Video"}" is ${Math.round(d)} seconds long. Videos can be up to ${LIMITS.videoSeconds} seconds. Please record a shorter one.`); continue; }
      }
      const it: Item = { key: `${Date.now()}-${Math.random().toString(36).slice(2)}`, kind, name: f.name || (kind === "IMAGE" ? "photo.jpg" : "video.mp4"), size: f.size, preview, status: "uploading", progress: 0, source: f };
      commit((cur) => [...cur, it]);
      void upload(it);
    }
    setNotices(problems);
  }, [commit, upload]);

  const remove = useCallback((key: string) => {
    const it = ref.current.find((i) => i.key === key); if (!it) return;
    ctrls.current.get(key)?.abort();
    URL.revokeObjectURL(it.preview);
    commit((cur) => cur.filter((i) => i.key !== key));
    if (it.media) api(`/api/media/${it.media.id}`, { method: "DELETE" }).catch(() => {}); // best effort; the server also sweeps leftovers
  }, [commit]);

  const retry = useCallback((key: string) => { const it = ref.current.find((i) => i.key === key); if (it) void upload(it); }, [upload]);

  useEffect(() => () => { ctrls.current.forEach((c) => c.abort()); ref.current.forEach((i) => URL.revokeObjectURL(i.preview)); }, []);

  return {
    items, notices, addFiles, remove, retry, clearNotices: () => setNotices([]),
    uploading: items.some((i) => i.status === "uploading"),
    failed: items.filter((i) => i.status === "error").length,
    mediaIds: items.flatMap((i) => (i.media ? [i.media.id] : [])),
    photos: items.filter((i) => i.kind === "IMAGE").length, videos: items.filter((i) => i.kind === "VIDEO").length,
  };
}
export type Evidence = ReturnType<typeof useEvidence>;
