"use client";
import { useEffect, useRef, useState } from "react";

// Desktop fallback for "Take Photo": opens the computer's webcam. Phones use the native camera instead.
export default function WebcamModal({ onCapture, onClose }: { onCapture: (f: File) => void; onClose: () => void }) {
  const video = useRef<HTMLVideoElement>(null);
  const stream = useRef<MediaStream | null>(null);
  const [err, setErr] = useState(""); const [ready, setReady] = useState(false);

  useEffect(() => {
    let dead = false;
    navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment", width: { ideal: 1920 } }, audio: false })
      .then((s) => {
        if (dead) { s.getTracks().forEach((t) => t.stop()); return; }
        stream.current = s;
        if (video.current) { video.current.srcObject = s; video.current.play().then(() => setReady(true)).catch(() => setReady(true)); }
      })
      .catch((e) => setErr(e?.name === "NotAllowedError" ? "Camera permission was denied. Allow the camera in your browser, or use Upload Photo." : "No camera could be opened. Use Upload Photo instead."));
    return () => { dead = true; stream.current?.getTracks().forEach((t) => t.stop()); };
  }, []);

  function snap() {
    const v = video.current; if (!v || !v.videoWidth) return;
    const c = document.createElement("canvas"); c.width = v.videoWidth; c.height = v.videoHeight;
    c.getContext("2d")!.drawImage(v, 0, 0);
    c.toBlob((b) => { if (b) { onCapture(new File([b], `photo-${Date.now()}.jpg`, { type: "image/jpeg" })); onClose(); } }, "image/jpeg", 0.9);
  }

  return (
    <div role="dialog" aria-modal="true" aria-label="Take a photo with your camera" className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
      <div className="w-full max-w-lg rounded-2xl bg-white p-4">
        {err ? <p role="alert" className="rounded-lg bg-red-50 p-3 font-bold text-red-800">{err}</p>
          : <video ref={video} playsInline muted className="aspect-video w-full rounded-xl bg-black object-cover" />}
        <div className="mt-3 flex gap-2">
          {!err && <button type="button" className="btn flex-1" disabled={!ready} onClick={snap}>Take photo</button>}
          <button type="button" className="btn-ghost flex-1" onClick={onClose}>{err ? "Close" : "Cancel"}</button>
        </div>
      </div>
    </div>
  );
}
