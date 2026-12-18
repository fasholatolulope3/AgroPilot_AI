"use client";
import Link from "next/link";
import { ErrorNote } from "@/components/ui";
import { ListenButton, VoiceInput } from "@/components/VoiceControls";

export type Msg = { role: "user" | "model"; text: string };
type Trace = { tool: string; ok: boolean; note: string };

// The conversation with the agent: messages, which tools ran (or failed), and the saved-case banner.
export default function AgentThread(p: {
  msgs: Msg[]; busy: boolean; err: string; trace: Trace[]; caseId: string | null; escalated: boolean;
  answer: string; setAnswer: (s: string) => void; onReply: (e: React.FormEvent) => void; onRetry: () => void;
}) {
  return (
    <div className="mt-4 max-w-2xl space-y-3" aria-live="polite">
      {p.msgs.map((m, i) => (
        <div key={i} className={m.role === "user" ? "ml-10 rounded-2xl bg-leaf-soft p-4" : "mr-4 whitespace-pre-wrap rounded-2xl border border-stone-200 bg-white p-4 shadow-card"}>
          <p>{m.text}</p>{m.role === "model" && <ListenButton text={m.text} />}
        </div>
      ))}
      {p.busy && (
        <div className="panel flex items-center gap-3" role="status">
          <span className="h-5 w-5 shrink-0 animate-spin rounded-full border-4 border-leaf-lime border-t-leaf" aria-hidden="true" />
          <p className="font-bold text-leaf">AgroPilot is studying your photos and video, checking the guidance and the weather. This can take up to a minute. Please keep this page open.</p>
        </div>
      )}
      {p.trace.length > 0 && (
        <ul className="flex flex-wrap gap-2 text-base" aria-label="Steps the assistant took">
          {p.trace.map((t, i) => <li key={i} className={`chip ${t.ok ? "bg-green-100 text-green-900" : "bg-red-100 text-red-900"}`}>{t.ok ? "Done" : "Failed"}: {t.tool}{t.ok ? "" : ` (${t.note})`}</li>)}
        </ul>
      )}
      {p.err && <ErrorNote>{p.err}</ErrorNote>}
      {p.caseId ? (
        <div className="panel border-leaf-mid">
          <p className="font-bold">Case saved. A follow-up reminder is on your dashboard.</p>
          {p.escalated && <p className="mt-1 font-bold text-amber-900">This case was also sent to an extension officer for review. If the problem is spreading, please do not wait for the app: contact your local extension office.</p>}
          <Link className="btn mt-3" href={`/cases/${p.caseId}`}>See full plan</Link>
        </div>
      ) : !p.busy && p.msgs.length > 0 && !p.err && (
        <form onSubmit={p.onReply} className="space-y-2">
          <label className="label" htmlFor="ans">Your answer</label>
          <VoiceInput onTranscript={(text) => p.setAnswer(text)} disabled={p.busy} />
          <textarea id="ans" rows={3} className="field" value={p.answer} onChange={(e) => p.setAnswer(e.target.value)} />
          <button className="btn w-full" disabled={!p.answer.trim()}>Send answer</button>
        </form>
      )}
      {!p.busy && p.err && <button className="btn-ghost" onClick={p.onRetry}>Try again</button>}
    </div>
  );
}
