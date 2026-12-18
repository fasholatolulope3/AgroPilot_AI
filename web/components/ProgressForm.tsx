"use client";
import { useState } from "react";
import { api } from "@/lib/api";
import { ErrorNote } from "@/components/ui";

const OPTIONS = [["IMPROVED", "It is improving"], ["NOT_IMPROVED", "No change"], ["WORSE", "It is getting worse"], ["RESOLVED", "Problem solved"]];

// Records what the farmer did and how the crop looks now. Optional follow-up photo.
export default function ProgressForm({ caseId, onSaved }: { caseId: string; onSaved: (r: any) => void }) {
  const [outcome, setOutcome] = useState("NOT_IMPROVED");
  const [actionTaken, setAction] = useState(""); const [note, setNote] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [busy, setBusy] = useState(false); const [err, setErr] = useState("");
  async function submit(e: React.FormEvent) {
    e.preventDefault(); setBusy(true); setErr("");
    try {
      let imageId: string | undefined;
      if (file) { const fd = new FormData(); fd.append("image", file); imageId = (await api("/api/uploads", { form: fd })).imageId; }
      const r = await api(`/api/cases/${caseId}/updates`, { body: { outcome, actionTaken: actionTaken || undefined, note: note || undefined, imageId } });
      setAction(""); setNote(""); setFile(null); onSaved(r);
    } catch (e: any) { setErr(e.message); } finally { setBusy(false); }
  }
  return (
    <form onSubmit={submit} className="mt-3 space-y-3">
      <div><label className="label" htmlFor="outcome">How is the crop now?</label>
        <select id="outcome" className="field" value={outcome} onChange={(e) => setOutcome(e.target.value)}>{OPTIONS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select></div>
      <div><label className="label" htmlFor="act">What did you do? (optional)</label><textarea id="act" rows={2} className="field" value={actionTaken} onChange={(e) => setAction(e.target.value)} placeholder="Example: Removed 5 affected plants" /></div>
      <div><label className="label" htmlFor="note">Anything else? (optional)</label><textarea id="note" rows={2} className="field" value={note} onChange={(e) => setNote(e.target.value)} /></div>
      <div><label className="label" htmlFor="newphoto">New photo (optional)</label><input id="newphoto" type="file" accept="image/jpeg,image/png,image/webp" capture="environment" className="field" onChange={(e) => setFile(e.target.files?.[0] ?? null)} /></div>
      {err && <ErrorNote>{err}</ErrorNote>}
      <button className="btn w-full sm:w-auto" disabled={busy}>{busy ? "Saving..." : "Save update"}</button>
    </form>
  );
}
