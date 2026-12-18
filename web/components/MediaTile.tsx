"use client";
import type { Item } from "@/components/useEvidence";

// One photo or video preview with its upload state, a remove button and a retry button.
export default function MediaTile({ it, onRemove, onRetry }: { it: Item; onRemove: () => void; onRetry: () => void }) {
  return (
    <li className="overflow-hidden rounded-xl border border-stone-200 bg-white">
      <div className="relative bg-stone-100">
        {it.kind === "IMAGE"
          ? <img src={it.preview} alt={`Preview of ${it.name}`} className="h-36 w-full object-cover" />
          : <video src={it.preview + "#t=0.1"} controls playsInline preload="metadata" aria-label={`Preview of video ${it.name}`} className="h-36 w-full bg-black object-contain" />}
        <span className="absolute left-2 top-2 rounded-full bg-black/60 px-2 py-0.5 text-sm font-bold text-white">{it.kind === "IMAGE" ? "Photo" : "Video"}</span>
        <button type="button" onClick={onRemove} aria-label={`Remove ${it.kind === "IMAGE" ? "photo" : "video"} ${it.name}`}
          className="absolute right-2 top-2 flex h-11 w-11 items-center justify-center rounded-full bg-white/95 text-xl font-bold text-red-800 shadow">✕</button>
      </div>
      <div className="p-2 text-base">
        {it.status === "uploading" && (<>
          <div className="h-2 overflow-hidden rounded-full bg-stone-200" role="progressbar" aria-valuenow={it.progress} aria-valuemin={0} aria-valuemax={100} aria-label={`Uploading ${it.name}`}>
            <div className="h-full bg-leaf-mid transition-all" style={{ width: `${it.progress}%` }} />
          </div>
          <p className="mt-1 text-muted">Uploading… {it.progress}%</p>
        </>)}
        {it.status === "done" && <p className="font-bold text-green-800">✓ Ready</p>}
        {it.status === "error" && (<>
          <p role="alert" className="font-bold text-red-800">{it.error}</p>
          <button type="button" onClick={onRetry} className="mt-1 min-h-[44px] font-bold text-leaf underline">Try again</button>
        </>)}
      </div>
    </li>
  );
}
