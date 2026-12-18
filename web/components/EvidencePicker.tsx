"use client";
import { useEffect, useRef, useState } from "react";
import WebcamModal from "@/components/WebcamModal";
import MediaTile from "@/components/MediaTile";
import { LIMITS } from "@/lib/media";
import type { Evidence } from "@/components/useEvidence";

const Icon = ({ d }: { d: string }) => (
  <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={d} /></svg>
);
const ICONS = {
  camera: "M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2zM12 17a4 4 0 1 0 0-8 4 4 0 0 0 0 8z",
  image: "M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M17 8l-5-5-5 5M12 3v12",
  video: "M23 7l-7 5 7 5V7zM3 5h11a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2z",
  film: "M4 4h16v16H4zM4 9h16M4 15h16M9 4v16M15 4v16",
};

// Take Photo / Upload Photo / Record Video / Upload Video, plus a preview area.
// Phones: the "capture" attribute opens the native camera app directly (Android and iOS). Computers: Take Photo uses
// the webcam when the browser allows it, otherwise the file picker; Record Video falls back to choosing a file.
export default function EvidencePicker({ ev }: { ev: Evidence }) {
  const photoCam = useRef<HTMLInputElement>(null), photoPick = useRef<HTMLInputElement>(null);
  const videoCam = useRef<HTMLInputElement>(null), videoPick = useRef<HTMLInputElement>(null);
  const [phone, setPhone] = useState(true); const [webcam, setWebcam] = useState(false); const [camOk, setCamOk] = useState(false);
  useEffect(() => {
    setPhone(window.matchMedia("(pointer: coarse)").matches || /Android|iPhone|iPad|iPod/i.test(navigator.userAgent));
    setCamOk(!!navigator.mediaDevices?.getUserMedia && window.isSecureContext);
  }, []);

  const onFiles = (e: React.ChangeEvent<HTMLInputElement>) => { const f = Array.from(e.target.files ?? []); e.target.value = ""; if (f.length) void ev.addFiles(f); };
  const takePhoto = () => (!phone && camOk ? setWebcam(true) : photoCam.current?.click());
  const photosFull = ev.photos >= LIMITS.maxImages, videosFull = ev.videos >= LIMITS.maxVideos;
  const btn = "flex min-h-[72px] flex-col items-center justify-center gap-1 rounded-2xl px-2 py-3 text-center text-base font-bold transition disabled:opacity-40";
  const ghost = `${btn} border-2 border-leaf text-leaf hover:bg-leaf-soft`;
  const hidden = { className: "sr-only", tabIndex: -1, "aria-hidden": true as const, onChange: onFiles };

  return (
    <div>
      <input ref={photoCam} type="file" accept="image/*" capture="environment" {...hidden} />
      <input ref={photoPick} type="file" accept="image/jpeg,image/png,image/webp,image/heic,image/heif,.heic,.heif" multiple {...hidden} />
      <input ref={videoCam} type="file" accept="video/*" capture="environment" {...hidden} />
      <input ref={videoPick} type="file" accept="video/mp4,video/quicktime,video/webm,video/3gpp,video/x-m4v,.mp4,.mov,.webm,.3gp,.m4v" {...hidden} />

      <div className="grid grid-cols-2 gap-3">
        <button type="button" disabled={photosFull} onClick={takePhoto} className={`${btn} col-span-2 bg-leaf text-lg text-white hover:bg-leaf-dark`}><Icon d={ICONS.camera} />Take Photo</button>
        <button type="button" disabled={photosFull} onClick={() => photoPick.current?.click()} className={ghost}><Icon d={ICONS.image} />Upload Photo</button>
        <button type="button" disabled={videosFull} onClick={() => videoCam.current?.click()} className={ghost}><Icon d={ICONS.video} />Record Video</button>
        <button type="button" disabled={videosFull} onClick={() => videoPick.current?.click()} className={`${ghost} col-span-2`}><Icon d={ICONS.film} />Upload Video</button>
      </div>
      <p className="mt-2 text-base text-muted">
        Up to {LIMITS.maxImages} photos and {LIMITS.maxVideos} videos. Videos can be up to {LIMITS.videoSeconds} seconds. Photos work best close up, in daylight.
        {!phone && " On a computer, Record Video lets you choose a video file."}
      </p>

      {ev.notices.length > 0 && (
        <div role="alert" className="mt-3 space-y-1 rounded-lg bg-red-50 p-3 font-bold text-red-800">
          {ev.notices.map((n, i) => <p key={i}>{n}</p>)}
          <button type="button" onClick={ev.clearNotices} className="min-h-[44px] font-bold underline">Dismiss</button>
        </div>
      )}

      {ev.items.length > 0 ? (
        <ul className="mt-4 grid grid-cols-1 gap-3 min-[420px]:grid-cols-2 md:grid-cols-3" aria-label="Your photos and videos">
          {ev.items.map((it) => <MediaTile key={it.key} it={it} onRemove={() => ev.remove(it.key)} onRetry={() => ev.retry(it.key)} />)}
        </ul>
      ) : (
        <div className="mt-4 rounded-xl border-2 border-dashed border-stone-300 p-5 text-center text-muted">Your photos and videos will show here.</div>
      )}

      {webcam && <WebcamModal onCapture={(f) => void ev.addFiles([f])} onClose={() => setWebcam(false)} />}
    </div>
  );
}
