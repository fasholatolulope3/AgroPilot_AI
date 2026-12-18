"use client";
import { useEffect, useState } from "react";
import { imageUrl } from "@/lib/api";

// Photos are private, so they are loaded with the login token and shown from a blob URL.
export default function PrivateImage({ file, alt, className }: { file: string; alt: string; className?: string }) {
  const [src, setSrc] = useState<string | null>(null); const [failed, setFailed] = useState(false);
  useEffect(() => {
    let url: string | null = null; let cancelled = false;
    imageUrl(file).then((u) => { if (cancelled) return; url = u; u ? setSrc(u) : setFailed(true); });
    return () => { cancelled = true; if (url) URL.revokeObjectURL(url); };
  }, [file]);
  if (failed) return <p className="text-base text-muted">Photo could not be loaded.</p>;
  return src ? <img src={src} alt={alt} className={className} /> : <div className={`animate-pulse rounded-xl bg-stone-200 ${className ?? ""}`} style={{ height: 120 }} />;
}
