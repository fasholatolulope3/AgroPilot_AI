"use client";

import { useState } from "react";
import Link from "next/link";
import {
  FEATURE_GATES,
  PLAN_BY_ID,
  PLAN_ORDER,
  PlanId,
  getNextRecommendedPlan,
  getUsageLevel,
} from "@/lib/subscriptions";
import { useSubscription } from "@/lib/subscriptionStore";

export function AiLimitBanner({ compact = false }: { compact?: boolean }) {
  const { state, plan } = useSubscription();
  const level = getUsageLevel(state.usage.aiQuestionsUsed, plan.allocations.aiQuestionsPerMonth);
  const next = getNextRecommendedPlan(state.planId);
  if (level === "ok" || !next) return null;

  const isLimit = level === "limit";
  return (
    <div
      role="status"
      className={`rounded-2xl border p-4 ${
        isLimit
          ? "border-red-300 bg-red-50 text-red-950"
          : "border-amber-300 bg-amber-50 text-amber-950"
      } ${compact ? "text-sm" : "text-base"}`}
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="font-bold">
            {isLimit
              ? "You've reached your monthly AI question limit (demo)."
              : "You've used most of your monthly AI questions."}
          </p>
          <p className="mt-0.5 text-sm">
            {state.usage.aiQuestionsUsed} / {plan.allocations.aiQuestionsPerMonth} used on {plan.name}. Upgrade to{" "}
            <strong>{next.name}</strong> for more agricultural intelligence.
          </p>
        </div>
        <Link href="/pricing" className="btn min-h-[42px] px-4 text-sm">
          View Plans
        </Link>
      </div>
    </div>
  );
}

export function DiagnosisLimitBanner() {
  const { state, plan } = useSubscription();
  const level = getUsageLevel(
    state.usage.imageDiagnosesUsed,
    plan.allocations.imageDiagnosesPerMonth
  );
  const next = getNextRecommendedPlan(state.planId);
  if (level === "ok" || !next) return null;

  const isLimit = level === "limit";
  return (
    <div
      role="status"
      className={`rounded-2xl border p-4 ${
        isLimit
          ? "border-red-300 bg-red-50 text-red-950"
          : "border-amber-300 bg-amber-50 text-amber-950"
      }`}
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="font-bold">
            {isLimit
              ? "You've reached your monthly crop diagnosis limit (demo)."
              : "You're close to your monthly crop diagnosis limit."}
          </p>
          <p className="mt-0.5 text-sm">
            {state.usage.imageDiagnosesUsed} / {plan.allocations.imageDiagnosesPerMonth} used on {plan.name}. Upgrade your plan to analyze more crop images.
          </p>
        </div>
        <Link href="/pricing" className="btn min-h-[42px] px-4 text-sm">
          Explore Plans
        </Link>
      </div>
    </div>
  );
}

function hasTier(current: PlanId, required: PlanId): boolean {
  return PLAN_ORDER.indexOf(current) >= PLAN_ORDER.indexOf(required);
}

export function PremiumFeatureBadge({
  feature,
}: {
  feature: keyof typeof FEATURE_GATES;
}) {
  const { state } = useSubscription();
  const [open, setOpen] = useState(false);
  const info = FEATURE_GATES[feature];
  const unlocked = hasTier(state.planId, info.requiredPlan);
  const requiredPlan = PLAN_BY_ID[info.requiredPlan];

  if (unlocked) {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-leaf-soft px-2.5 py-0.5 text-xs font-bold text-leaf">
        ✓ Included in {PLAN_BY_ID[state.planId].shortName}
      </span>
    );
  }

  return (
    <div className="inline-block">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className="inline-flex items-center gap-1 rounded-full border border-amber-300 bg-amber-50 px-2.5 py-0.5 text-xs font-bold text-amber-950 transition hover:bg-amber-100"
      >
        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden="true">
          <rect x="4" y="11" width="16" height="10" rx="2" />
          <path d="M8 11V7a4 4 0 0 1 8 0v4" />
        </svg>
        {requiredPlan.shortName} feature
      </button>
      {open && (
        <div
          role="region"
          aria-label={info.label}
          className="mt-2 max-w-sm rounded-xl border border-amber-200 bg-white p-3 text-sm text-ink shadow-card"
        >
          <p className="font-bold text-leaf">{info.label}</p>
          <p className="mt-1 text-muted">{info.description}</p>
          <div className="mt-2 flex items-center gap-3">
            <Link href="/pricing" className="font-bold text-leaf underline">
              Unlock with {requiredPlan.name}
            </Link>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="text-xs font-bold text-muted hover:text-ink"
            >
              Dismiss
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
