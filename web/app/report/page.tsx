"use client";
import { useEffect, useRef, useState } from "react";
import Shell from "@/components/Shell";
import AgentThread, { Msg } from "@/components/AgentThread";
import ReportForm, { ReportData } from "@/components/ReportForm";
import { useEvidence } from "@/components/useEvidence";
import { api } from "@/lib/api";
import { newRef } from "@/lib/media";
import { splitLocation } from "@/lib/ng";
import { useLanguage } from "@/lib/i18n";
import { AiLimitBanner, DiagnosisLimitBanner, PremiumFeatureBadge } from "@/components/subscription/UpgradePrompts";
import { useSubscription } from "@/lib/subscriptionStore";

const EMPTY: ReportData = { crop: "", variety: "", growthStage: "", description: "", startedWhen: "", loc: { state: "", lga: "", community: "" } };

export default function Report() {
  const { language } = useLanguage();
  const { incrementDemoUsage } = useSubscription();
  const [data, setData] = useState<ReportData>(EMPTY);
  const ev = useEvidence();
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [answer, setAnswer] = useState("");
  const [started, setStarted] = useState(false);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const [errors, setErrors] = useState<string[]>([]);
  const [trace, setTrace] = useState<{ tool: string; ok: boolean; note: string }[]>([]);
  const [caseId, setCaseId] = useState<string | null>(null);
  const [escalated, setEscalated] = useState(false);
  const [evidenceNote, setEvidenceNote] = useState("");
  const clientRef = useRef(newRef());   // same key for every send of this report, so a double tap cannot create two cases
  const sending = useRef(false);

  // Prefill the location from the farmer's saved farm.
  useEffect(() => {
    api("/api/me").then((m) => {
      const loc = m.farms?.[0]?.location; if (!loc) return;
      const s = splitLocation(loc);
      setData((d) => (d.loc.state || d.loc.community ? d : { ...d, loc: { ...d.loc, state: s.state, community: s.community } }));
    }).catch(() => {});
  }, []);

  function validate(): string[] {
    const e: string[] = [];
    if (data.crop.trim().length < 2) e.push("Enter the name of your crop.");
    if (data.description.trim().length < 5) e.push("Describe what you see in a few words.");
    if (!data.loc.state) e.push("Choose your state.");
    if (data.loc.community.trim().length < 2) e.push("Enter your community or town.");
    if (ev.uploading) e.push("Please wait for your files to finish uploading.");
    if (ev.failed) e.push("Some files did not upload. Try them again or remove them.");
    return e;
  }

  async function ask(history: Msg[]) {
    if (sending.current) return;            // blocks double taps while a request is running
    sending.current = true; setBusy(true); setErr("");
    const l = data.loc;
    const location = [l.community.trim(), l.lga && `${l.lga} LGA`, l.state].filter(Boolean).join(", ");
    try {
      const r = await api("/api/agent/chat", { body: {
        language,
        report: {
          crop: data.crop.trim(), variety: data.variety || undefined, growthStage: data.growthStage || undefined, description: data.description,
          startedWhen: data.startedWhen || undefined, location, state: l.state, lga: l.lga || undefined, community: l.community.trim(),
          latitude: l.latitude, longitude: l.longitude,
        },
        mediaIds: ev.mediaIds, clientRef: clientRef.current, messages: history,
      } });
      setMsgs([...history, { role: "model", text: r.reply }]); setTrace(r.trace); setCaseId(r.caseId); setEscalated(r.escalated);
      incrementDemoUsage("aiQuestionsUsed", 1);
      if (history.length === 0 && ev.photos + ev.videos > 0) incrementDemoUsage("imageDiagnosesUsed", 1);
      if (r.caseId) incrementDemoUsage("savedReportsUsed", 1);
      if (r.evidence && (r.evidence.photos || r.evidence.videos))
        setEvidenceNote(`FarmIQ looked at ${r.evidence.picturesAnalysed} picture(s) from your ${[r.evidence.photos && `${r.evidence.photos} photo(s)`, r.evidence.videos && `${r.evidence.videos} video(s)`].filter(Boolean).join(" and ")}.`);
    } catch (e: any) { setErr(e.message); } finally { sending.current = false; setBusy(false); }
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const v = validate(); setErrors(v);
    if (v.length) { window.scrollTo({ top: 0, behavior: "smooth" }); return; }
    setStarted(true); await ask([]);
  }

  function reply(e: React.FormEvent) {
    e.preventDefault(); if (!answer.trim()) return;
    const h: Msg[] = [...msgs, { role: "user", text: answer.trim() }]; setMsgs(h); setAnswer(""); void ask(h);
  }

  return (
    <Shell>
      <h1 className="text-3xl font-bold text-leaf">Report a crop problem</h1>
      <p className="text-muted">Show the problem, tell us about it, and FarmIQ will check trusted guidance and your local weather.</p>
      <div className="mt-3 flex flex-wrap items-center gap-2">
        <PremiumFeatureBadge feature="voice" />
        <PremiumFeatureBadge feature="priority" />
      </div>
      <div className="mt-3 space-y-3">
        <AiLimitBanner compact />
        <DiagnosisLimitBanner />
      </div>
      {!started ? (
        <ReportForm data={data} setData={setData} ev={ev} errors={errors} busy={busy} stage="Sending your report…" onSubmit={submit} />
      ) : (
        <>
          {evidenceNote && <p role="status" className="mt-4 max-w-2xl rounded-lg bg-leaf-soft p-3 text-base font-bold text-leaf">✓ Report received. {evidenceNote}</p>}
          <AgentThread msgs={msgs} busy={busy} err={err} trace={trace} caseId={caseId} escalated={escalated}
            answer={answer} setAnswer={setAnswer} onReply={reply} onRetry={() => ask(msgs)} />
          {!busy && !caseId && err && msgs.length === 0 && <button className="btn-ghost mt-3" onClick={() => setStarted(false)}>Back to my report</button>}
        </>
      )}
    </Shell>
  );
}
