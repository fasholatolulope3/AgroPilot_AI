"use client";

import Link from "next/link";
import { PlanDefinition, getUsageLevel, getUsagePercent } from "@/lib/subscriptions";

export default function UsageMeter({
  label,
  used,
  limit,
  unit = "used",
  recommendedPlan,
}: {
  label: string;
  used: number;
  limit: number;
  unit?: string;
  recommendedPlan?: PlanDefinition | null;
}) {
  const pct = getUsagePercent(used, limit);
  const level = getUsageLevel(used, limit);
  const remaining = Math.max(0, limit - used);

  const barCls =
    level === "limit"
      ? "bg-red-600"
      : level === "warning"
        ? "bg-amber-500"
        : "bg-leaf-mid";

  const badgeCls =
    level === "limit"
      ? "bg-red-100 text-red-900"
      : level === "warning"
        ? "bg-amber-100 text-amber-900"
        : "bg-leaf-soft text-leaf";

  return (
    <div className="space-y-2 rounded-2xl border border-stone-200 bg-white p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="font-bold text-ink">{label}</p>
          <p className="text-sm text-muted">
            <span className="font-bold text-ink">{used}</span> / {limit} {unit} · {remaining} remaining
          </p>
        </div>
        <span className={`rounded-full px-3 py-1 text-xs font-bold ${badgeCls}`}>
          {level === "limit" ? "Limit reached" : level === "warning" ? "Approaching limit" : `${pct}% used`}
        </span>
      </div>

      <div
        role="progressbar"
        aria-label={label}
        aria-valuenow={Math.min(used, limit)}
        aria-valuemin={0}
        aria-valuemax={limit}
        className="h-3 w-full overflow-hidden rounded-full bg-stone-200"
      >
        <div
          className={`h-full rounded-full transition-all duration-300 ${barCls}`}
          style={{ width: `${pct}%` }}
        />
      </div>

      {level === "limit" && recommendedPlan && (
        <p className="pt-1 text-sm text-red-900">
          You&apos;ve reached your prototype limit for {label.toLowerCase()}.{" "}
          <Link href="/pricing" className="font-bold underline hover:text-leaf">
            Upgrade to {recommendedPlan.name}
          </Link>{" "}
          for higher monthly allocations.
        </p>
      )}
      {level === "warning" && recommendedPlan && (
        <p className="pt-1 text-sm text-amber-900">
          You&apos;re close to your monthly allocation.{" "}
          <Link href="/pricing" className="font-bold underline hover:text-leaf">
            View {recommendedPlan.shortName} plan
          </Link>
        </p>
      )}
    </div>
  );
}
