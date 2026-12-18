"use client";
import Link from "next/link";
import { useState } from "react";
import { api } from "@/lib/api";

const CHECKS = [
  { v: "IMPROVED", label: "It has improved", cls: "btn" },
  { v: "NOT_IMPROVED", label: "No change", cls: "btn-ghost" },
  { v: "WORSE", label: "It is worse", cls: "btn-ghost" },
  { v: "RESOLVED", label: "Problem solved", cls: "btn-ghost" },
];

// In-app follow-up reminder. Answering it writes a real case update (status, next reminder, escalation).
export default function ReminderCard({ r, done }: { r: any; done: () => void }) {
  const [note, setNote] = useState(""); const [err, setErr] = useState(""); const [busy, setBusy] = useState(false);
  const due = new Date(r.dueAt) <= new Date();
  async function send(outcome: string) {
    setBusy(true); setErr("");
    try { await api(`/api/reminders/${r.id}/complete`, { body: { outcome, note: note || undefined } }); done(); }
    catch (e: any) { setErr(e.message); setBusy(false); }
  }
  return (
    <div className={`rounded-xl border p-4 ${due ? "border-amber-400 bg-amber-50" : "border-stone-200 bg-white"}`}>
      <p className="font-bold">{r.case.crop}: {r.reason}</p>
      <p className="text-base text-muted">{due ? "Due now" : "Due " + new Date(r.dueAt).toLocaleDateString()} · <Link className="underline" href={`/cases/${r.case.id}`}>open case</Link></p>
      <label className="label mt-3" htmlFor={"n" + r.id}>Did you follow the steps? Any change? (optional)</label>
      <input id={"n" + r.id} className="field" value={note} onChange={(e) => setNote(e.target.value)} />
      <div className="mt-3 flex flex-wrap gap-2">
        {CHECKS.map((c) => <button key={c.v} className={c.cls} disabled={busy} onClick={() => send(c.v)}>{c.label}</button>)}
        <Link className="btn-ghost" href={`/cases/${r.case.id}`}>Add a new photo</Link>
      </div>
      {err && <p role="alert" className="mt-2 font-bold text-red-800">{err}</p>}
    </div>
  );
}
