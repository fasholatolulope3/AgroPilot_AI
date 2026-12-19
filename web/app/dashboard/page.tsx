"use client";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import Shell from "@/components/Shell";
import WeatherCard from "@/components/WeatherCard";
import ReminderCard from "@/components/ReminderCard";
import UsageMeter from "@/components/subscription/UsageMeter";
import { api } from "@/lib/api";
import { Empty, ErrorNote, Stat } from "@/components/ui";
import { formatDisplayDate, formatNGN, getNextRecommendedPlan } from "@/lib/subscriptions";
import { useSubscription } from "@/lib/subscriptionStore";

export default function Dashboard() {
  const [me, setMe] = useState<any>(null); const [stats, setStats] = useState<any>(null); const [rem, setRem] = useState<any[] | null>(null); const [err, setErr] = useState("");
  const load = useCallback(async () => {
    try { const [m, s, r] = await Promise.all([api("/api/me"), api("/api/dashboard"), api("/api/reminders")]); setMe(m); setStats(s); setRem(r); }
    catch (e: any) { setErr(e.message); }
  }, []);
  useEffect(() => { load(); }, [load]);
  const farm = me?.farms?.[0];
  const dueCount = rem?.filter((r) => new Date(r.dueAt) <= new Date()).length ?? 0;
  const { state: sub, plan } = useSubscription();
  const recommended = getNextRecommendedPlan(sub.planId);

  return (
    <Shell>
      {err && <ErrorNote>{err}</ErrorNote>}
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-3xl font-bold text-leaf">{me ? `Welcome, ${me.name.split(" ")[0]}` : "Loading..."}</h1>
          <p className="text-muted">{farm ? `${farm.name} · ${farm.location}` : "Here is how your farm is doing."}</p>
        </div>
        <Link href="/report" className="btn-lime text-xl">+ Report a crop problem</Link>
      </div>

      {stats && (
        <div className="mt-5 grid grid-cols-2 gap-3 md:grid-cols-4">
          <Stat label="Cases reported" value={stats.total} />
          <Stat label="Active cases" value={stats.active} />
          <Stat label="Sent to experts" value={stats.escalated} />
          <Stat label="Reminders due" value={dueCount} tone={dueCount ? "border-amber-400 bg-amber-50" : ""} />
        </div>
      )}

      <div className="mt-6 grid gap-4 lg:grid-cols-2">
        <WeatherCard />
        {farm && (
          <section className="panel">
            <h2 className="text-xl font-bold text-leaf">Your farm</h2>
            <dl className="mt-2 grid grid-cols-2 gap-2 text-base">
              <dt className="text-muted">Name</dt><dd className="font-bold">{farm.name}</dd>
              <dt className="text-muted">Location</dt><dd className="font-bold">{farm.location}</dd>
              <dt className="text-muted">Main crops</dt><dd className="font-bold">{farm.crops}</dd>
              {farm.farmType && <><dt className="text-muted">Type</dt><dd className="font-bold">{farm.farmType}</dd></>}
              {farm.sizeHectares && <><dt className="text-muted">Size</dt><dd className="font-bold">{farm.sizeHectares} ha</dd></>}
            </dl>
            <Link href="/profile" className="mt-3 inline-block font-bold text-leaf underline">Edit profile</Link>
          </section>
        )}
      </div>

      <section className="panel mt-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-xl font-bold text-leaf">{plan.name}</h2>
              <span className={`chip text-xs ${sub.status === "active" ? "bg-green-100 text-green-900" : "bg-amber-100 text-amber-900"}`}>
                {sub.status === "active" ? "Demo active" : "Demo cancelled"}
              </span>
            </div>
            <p className="mt-0.5 text-sm text-muted">
              {formatNGN(plan.monthlyPriceNGN)}/mo · {sub.billing} · Renewal (mock): {formatDisplayDate(sub.renewalDateIso)}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link href="/dashboard/subscription" className="btn-ghost min-h-[42px] px-4 text-sm">
              Manage Subscription
            </Link>
            {recommended && (
              <Link href="/pricing" className="btn min-h-[42px] px-4 text-sm">
                Upgrade Plan
              </Link>
            )}
          </div>
        </div>
        <div className="mt-4 grid gap-3 md:grid-cols-2">
          <UsageMeter
            label="AI Questions"
            used={sub.usage.aiQuestionsUsed}
            limit={plan.allocations.aiQuestionsPerMonth}
            recommendedPlan={recommended}
          />
          <UsageMeter
            label="Crop Image Diagnoses"
            used={sub.usage.imageDiagnosesUsed}
            limit={plan.allocations.imageDiagnosesPerMonth}
            recommendedPlan={recommended}
          />
        </div>
      </section>

      <section className="mt-8"><h2 className="text-2xl font-bold text-leaf">Follow-up reminders</h2>
        <div className="mt-3 space-y-3">
          {rem === null ? <p className="text-muted">Loading...</p> : rem.length === 0
            ? <Empty>No reminders right now. When FarmIQ saves a case, a check-up date appears here.</Empty>
            : rem.map((r) => <ReminderCard key={r.id} r={r} done={load} />)}
        </div>
      </section>

      <section className="mt-8"><div className="flex items-center justify-between"><h2 className="text-2xl font-bold text-leaf">Recent recommendations</h2><Link href="/cases" className="font-bold text-leaf underline">All cases</Link></div>
        <div className="mt-3 grid gap-3 md:grid-cols-3">
          {!stats ? <p className="text-muted">Loading...</p> : stats.recent.length === 0
            ? <div className="md:col-span-3"><Empty>No cases yet. Report your first crop problem to get a plan.</Empty></div>
            : stats.recent.map((c: any) => (
              <Link key={c.id} href={`/cases/${c.id}`} className="panel block hover:border-leaf-mid">
                <p className="font-bold">{c.crop}</p>
                <p className="mt-1 line-clamp-2 text-base">{c.summary}</p>
                {c.recommendations?.[0] && <p className="mt-2 line-clamp-2 text-base text-leaf">Next step: {c.recommendations[0]}</p>}
                <p className="mt-2 text-sm text-muted">{new Date(c.createdAt).toLocaleDateString()}</p>
              </Link>))}
        </div>
      </section>
    </Shell>
  );
}
