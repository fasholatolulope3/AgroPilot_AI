"use client";
import { useEffect, useState } from "react";
import { mediaLink } from "@/lib/api";
import PrivateImage from "@/components/PrivateImage";

type M = { id: string; kind: string; file: string; durationSec: number | null };

function Clip({ m }: { m: M }) {
  const [src, setSrc] = useState<string | null>(null); const [bad, setBad] = useState(false);
  useEffect(() => { let on = true; mediaLink(m.file).then((u) => { if (!on) return; u ? setSrc(u) : setBad(true); }); return () => { on = false; }; }, [m.file]);
  if (bad) return <p className="text-base text-muted">Video could not be loaded.</p>;
  if (!src) return <div className="h-40 animate-pulse rounded-xl bg-stone-200" />;
  return <video src={src} controls playsInline preload="metadata" aria-label="Your crop video" className="max-h-72 w-full rounded-2xl bg-black" />;
}

// Everything the farmer submitted with the case. Old cases that only have a single saved photo still work.
export default function MediaGallery({ media, legacyImage }: { media: M[]; legacyImage?: string | null }) {
  const list = media ?? [];
  if (!list.length && !legacyImage) return null;
  return (
    <section className="space-y-3" aria-label="Photos and videos you sent">
      {list.length === 0 && legacyImage && <PrivateImage file={legacyImage} alt="Your crop photo" className="max-h-72 w-full rounded-2xl object-cover" />}
      {list.map((m, i) => m.kind === "VIDEO"
        ? <Clip key={m.id} m={m} />
        : <PrivateMediaImage key={m.id} file={m.file} alt={`Your crop photo ${i + 1}`} />)}
    </section>
  );
}

function PrivateMediaImage({ file, alt }: { file: string; alt: string }) {
  const [src, setSrc] = useState<string | null>(null); const [bad, setBad] = useState(false);
  useEffect(() => { let on = true; mediaLink(file).then((u) => { if (!on) return; u ? setSrc(u) : setBad(true); }); return () => { on = false; }; }, [file]);
  if (bad) return <p className="text-base text-muted">Photo could not be loaded.</p>;
  if (!src) return <div className="h-40 animate-pulse rounded-xl bg-stone-200" />;
  // HEIC photos cannot be shown by most browsers; the link still lets the farmer open or download the original.
  return <img src={src} alt={alt} className="max-h-72 w-full rounded-2xl object-cover" onError={() => setBad(true)} />;
}
