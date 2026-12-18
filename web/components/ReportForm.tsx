"use client";
import CropInput from "@/components/CropInput";
import EvidencePicker from "@/components/EvidencePicker";
import LocationFields, { Loc } from "@/components/LocationFields";
import { ErrorNote } from "@/components/ui";
import { GROWTH_STAGES } from "@/lib/ng";
import type { Evidence } from "@/components/useEvidence";
import { VoiceInput } from "@/components/VoiceControls";

export type ReportData = { crop: string; variety: string; growthStage: string; description: string; startedWhen: string; loc: Loc };

const Section = ({ n, title, hint, children }: { n: number; title: string; hint?: string; children: React.ReactNode }) => (
  <section className="panel">
    <h2 className="flex items-center gap-2 text-xl font-bold text-leaf">
      <span className="flex h-8 w-8 items-center justify-center rounded-full bg-leaf-lime text-base text-leaf-dark" aria-hidden="true">{n}</span>{title}
    </h2>
    {hint && <p className="mb-3 mt-1 text-base text-muted">{hint}</p>}
    <div className={hint ? "" : "mt-3"}>{children}</div>
  </section>
);

// The four sections of the report: evidence, crop, problem, location, then submit.
export default function ReportForm(p: {
  data: ReportData; setData: (d: ReportData) => void; ev: Evidence; errors: string[];
  busy: boolean; stage: string; onSubmit: (e: React.FormEvent) => void;
}) {
  const { data: d, setData } = p;
  const set = (k: keyof ReportData) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setData({ ...d, [k]: e.target.value });
  const waiting = p.ev.uploading;

  return (
    <form onSubmit={p.onSubmit} className="mt-4 max-w-2xl space-y-4" noValidate>
      <Section n={1} title="Show the problem" hint="Take photos or a short video of the affected plants. This helps most.">
        <EvidencePicker ev={p.ev} />
      </Section>

      <Section n={2} title="About your crop">
        <div className="space-y-4">
          <div><label className="label" htmlFor="crop">Crop name</label><CropInput id="crop" value={d.crop} onChange={(v) => setData({ ...d, crop: v })} /></div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div><label className="label" htmlFor="variety">Variety (optional)</label><input id="variety" className="field" maxLength={60} value={d.variety} onChange={set("variety")} placeholder="Example: TME 419, Oba Super" /></div>
            <div><label className="label" htmlFor="stage">Growth stage (optional)</label>
              <input id="stage" className="field" list="stages" maxLength={40} value={d.growthStage} onChange={set("growthStage")} placeholder="Choose or type" autoComplete="off" />
              <datalist id="stages">{GROWTH_STAGES.map((s) => <option key={s} value={s} />)}</datalist></div>
          </div>
        </div>
      </Section>

      <Section n={3} title="Describe the problem" hint="Use simple words. Say what you see, and how many plants are affected.">
        <label className="sr-only" htmlFor="what">What do you see?</label>
        <textarea id="what" rows={5} maxLength={2000} className="field" value={d.description} onChange={set("description")}
          placeholder="Example: The leaves have yellow patches and are curling. Some of the plants are beginning to dry." />
        <div className="mt-2"><VoiceInput onTranscript={(text) => setData({ ...d, description: d.description.trim() ? `${d.description.trim()} ${text}` : text })} disabled={p.busy} /></div>
        <div className="mt-3"><label className="label" htmlFor="when">When did it start? (optional)</label>
          <input id="when" className="field" maxLength={100} value={d.startedWhen} onChange={set("startedWhen")} placeholder="Example: About 2 weeks ago" /></div>
      </Section>

      <Section n={4} title="Where is your farm?">
        <LocationFields v={d.loc} onChange={(loc) => setData({ ...d, loc })} />
      </Section>

      {p.errors.length > 0 && <div role="alert" className="space-y-1 rounded-lg bg-red-50 p-3 font-bold text-red-800">{p.errors.map((e, i) => <p key={i}>• {e}</p>)}</div>}
      {p.ev.photos + p.ev.videos === 0 && <p className="rounded-lg bg-amber-50 p-3 text-base text-amber-900">You have not added a photo or video. You can still send the report, but pictures help AgroPilot give better advice.</p>}
      {p.ev.failed > 0 && <ErrorNote>{p.ev.failed} file(s) did not upload. Tap “Try again” on the file, or remove it.</ErrorNote>}

      <button className="btn w-full text-xl" disabled={p.busy || waiting}>
        {p.busy ? p.stage : waiting ? "Uploading your files…" : "Send report for advice"}
      </button>
    </form>
  );
}
