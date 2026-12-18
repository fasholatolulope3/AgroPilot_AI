"use client";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import Shell from "@/components/Shell";
import PrivateImage from "@/components/PrivateImage";
import MediaGallery from "@/components/MediaGallery";
import ProgressForm from "@/components/ProgressForm";
import { CostSection, SourcesSection, WeatherSection } from "@/components/CaseDetails";
import { api } from "@/lib/api";
import { ErrorNote, OUTCOME_LABEL, SeverityBadge, StatusBadge } from "@/components/ui";

export default function CasePage() {
  const { id } = useParams<{ id: string }>();
  const [c, setC] = useState<any>(null); const [err, setErr] = useState(""); const [msg, setMsg] = useState("");
  const load = useCallback(() => api(`/api/cases/${id}`).then(setC).catch((e) => setErr(e.message)), [id]);
  useEffect(() => { load(); }, [load]);

  if (err) return <Shell><ErrorNote>{err}</ErrorNote></Shell>;
  if (!c) return <Shell><p className="text-muted">Loading...</p></Shell>;
  const open = c.reminders.filter((r: any) => !r.done);

  return (
    <Shell>
      <Link href="/cases" className="font-bold text-leaf underline">All cases</Link>
      <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
        <h1 className="text-3xl font-bold text-leaf">{c.crop} problem</h1>
        <span className="flex gap-2"><StatusBadge status={c.status} /><SeverityBadge severity={c.severity} /></span>
      </div>
      <p className="text-base text-muted">{c.location} · reported {new Date(c.createdAt).toLocaleDateString()}</p>
      {(c.cropVariety || c.growthStage) && <p className="text-base text-muted">{[c.cropVariety && `Variety: ${c.cropVariety}`, c.growthStage && `Stage: ${c.growthStage}`].filter(Boolean).join(" · ")}</p>}
      {c.escalation && (
        <p className="panel mt-3 border-amber-400 bg-amber-50 font-bold">Professional help is recommended. This case was sent to an extension officer ({c.escalation.status.toLowerCase().replace("_", " ")}). Reason: {c.escalation.reason}</p>
      )}

      <div className="mt-4 grid gap-4 lg:grid-cols-3">
        <div className="space-y-4 lg:col-span-2">
          <section className="panel"><h2 className="text-xl font-bold text-leaf">Summary</h2><p className="mt-1">{c.summary}</p><p className="mt-2 text-base text-muted">You said: {c.description}{c.startedWhen ? ` (started: ${c.startedWhen})` : ""}</p></section>

          <section><h2 className="text-xl font-bold text-leaf">Possible causes</h2>
            {c.assessment.map((a: any, i: number) => (
              <div key={i} className="panel mt-2"><p className="font-bold">{a.cause} <span className="font-normal text-muted">({a.likelihood} chance)</span></p><p>{a.reasoning}</p></div>))}
            <p className="mt-2 text-base text-muted">These are possibilities, not a confirmed diagnosis. An expert or lab test is needed to confirm.</p>
          </section>

          <section className="panel"><h2 className="text-xl font-bold text-leaf">What to do</h2>
            <ol className="mt-2 list-decimal space-y-2 pl-6">{c.recommendations.map((r: string, i: number) => <li key={i}>{r}</li>)}</ol></section>

          {c.safetyWarnings?.length > 0 && <section className="panel border-amber-400 bg-amber-50"><h2 className="text-xl font-bold">Safety</h2><ul className="mt-2 list-disc space-y-1 pl-6">{c.safetyWarnings.map((s: string, i: number) => <li key={i}>{s}</li>)}</ul></section>}

          <WeatherSection w={c.weather} />
          <CostSection cost={c.costEstimate} />
          <SourcesSection sources={c.sources} />
        </div>

        <aside className="space-y-4">
          <MediaGallery media={c.media} legacyImage={c.imageFile} />

          <section className="panel"><h2 className="text-xl font-bold text-leaf">Follow-up</h2>
            {open.length ? open.map((r: any) => <p key={r.id} className="mt-1">Due {new Date(r.dueAt).toLocaleDateString()}: {r.reason}</p>) : <p className="mt-1 text-muted">{c.status === "RESOLVED" ? "Case closed. No reminders pending." : "No reminder pending."}</p>}
          </section>

          <section className="panel"><h2 className="text-xl font-bold text-leaf">History</h2>
            {c.updates.length === 0 ? <p className="mt-1 text-muted">No updates yet.</p> : (
              <ol className="mt-2 space-y-3">{c.updates.map((u: any) => (
                <li key={u.id} className="border-l-4 border-leaf-lime pl-3">
                  <p className="font-bold">{OUTCOME_LABEL[u.outcome] ?? u.outcome} <span className="text-base font-normal text-muted">{new Date(u.createdAt).toLocaleDateString()}</span></p>
                  {u.actionTaken && <p className="text-base">Did: {u.actionTaken}</p>}
                  {u.note && <p className="text-base">{u.note}</p>}
                  {u.imageFile && <PrivateImage file={u.imageFile} alt="Follow-up crop photo" className="mt-1 max-h-40 rounded-xl object-cover" />}
                </li>))}</ol>)}
          </section>

          <section className="panel"><h2 className="text-xl font-bold text-leaf">Add an update</h2>
            {msg && <p role="status" className="mt-2 rounded-lg bg-green-50 p-3 font-bold text-green-900">{msg}</p>}
            <ProgressForm caseId={c.id} onSaved={(r) => { setMsg(r.escalated ? "Saved. Because the problem is not getting better, this case was sent to an extension officer." : "Update saved."); load(); }} />
          </section>
        </aside>
      </div>
    </Shell>
  );
}
