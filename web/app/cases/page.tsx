"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import Shell from "@/components/Shell";
import { api } from "@/lib/api";
import { Empty, ErrorNote, SeverityBadge, StatusBadge } from "@/components/ui";

const FILTERS = [["ALL", "All"], ["OPEN", "Open"], ["RESOLVED", "Resolved"]] as const;

export default function Cases() {
  const [cases, setCases] = useState<any[] | null>(null); const [err, setErr] = useState(""); const [filter, setFilter] = useState<string>("ALL");
  useEffect(() => { api("/api/cases").then(setCases).catch((e) => setErr(e.message)); }, []);
  const shown = (cases ?? []).filter((c) => filter === "ALL" || (filter === "RESOLVED" ? c.status === "RESOLVED" : c.status !== "RESOLVED"));
  return (
    <Shell>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-3xl font-bold text-leaf">My cases</h1>
        <Link href="/report" className="btn">+ New report</Link>
      </div>
      <div className="mt-4 flex gap-2" role="group" aria-label="Filter cases">
        {FILTERS.map(([v, l]) => <button key={v} onClick={() => setFilter(v)} aria-pressed={filter === v} className={filter === v ? "btn min-h-[44px]" : "btn-ghost min-h-[44px]"}>{l}</button>)}
      </div>
      {err && <div className="mt-3"><ErrorNote>{err}</ErrorNote></div>}
      <div className="mt-4 space-y-3">
        {cases === null && !err ? <p className="text-muted">Loading...</p> : shown.length === 0 && !err
          ? <Empty>{cases?.length ? "No cases match this filter." : "No cases yet. Report your first crop problem to get a plan."}</Empty>
          : shown.map((c) => (
            <Link key={c.id} href={`/cases/${c.id}`} className="panel block hover:border-leaf-mid">
              <div className="flex flex-wrap items-center justify-between gap-2"><span className="font-bold">{c.crop} · {c.location}</span><span className="flex gap-2"><StatusBadge status={c.status} /><SeverityBadge severity={c.severity} /></span></div>
              <p className="mt-1 line-clamp-2">{c.summary}</p>
              <p className="mt-1 text-base text-muted">Reported {new Date(c.createdAt).toLocaleDateString()}</p>
            </Link>))}
      </div>
    </Shell>
  );
}
