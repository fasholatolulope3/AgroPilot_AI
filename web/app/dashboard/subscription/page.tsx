"use client";

import { useState } from "react";
import Link from "next/link";
import Shell from "@/components/Shell";
import UsageMeter from "@/components/subscription/UsageMeter";
import UpgradeModal from "@/components/subscription/UpgradeModal";
import {
  BillingCycle,
  DEFAULT_MOCK_USAGE,
  PLANS,
  PlanDefinition,
  formatDisplayDate,
  formatNGN,
  getDisplayMonthlyPriceNGN,
  getNextRecommendedPlan,
  getPayableAmountNGN,
  isUpgrade,
} from "@/lib/subscriptions";
import { useSubscription } from "@/lib/subscriptionStore";

export default function SubscriptionDashboardPage() {
  const {
    state,
    plan,
    activatePlan,
    cancelDemoSubscription,
    resumeDemoSubscription,
    setDemoUsage,
    resetDemoState,
  } = useSubscription();

  const [selectedPlan, setSelectedPlan] = useState<PlanDefinition | null>(null);
  const [modalBilling, setModalBilling] = useState<BillingCycle>(state.billing);
  const [cancelOpen, setCancelOpen] = useState(false);
  const [cancelBusy, setCancelBusy] = useState(false);

  const recommended = getNextRecommendedPlan(state.planId);
  const isPaid = plan.monthlyPriceNGN > 0;
  const displayMonthly = getDisplayMonthlyPriceNGN(plan, state.billing);
  const periodTotal = getPayableAmountNGN(plan, state.billing);

  function openPlanModal(target: PlanDefinition) {
    setModalBilling(target.monthlyPriceNGN > 0 ? state.billing : "monthly");
    setSelectedPlan(target);
  }

  async function confirmCancel() {
    setCancelBusy(true);
    try {
      await cancelDemoSubscription();
      setCancelOpen(false);
    } finally {
      setCancelBusy(false);
    }
  }

  async function handleResume() {
    setCancelBusy(true);
    try {
      await resumeDemoSubscription();
    } finally {
      setCancelBusy(false);
    }
  }

  return (
    <Shell>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="chip bg-amber-100 text-amber-900">Demo Mode · Frontend Prototype</p>
          <h1 className="mt-2 text-3xl font-bold text-leaf">Subscription &amp; Usage</h1>
          <p className="mt-1 text-muted">
            Preview your plan allocations, mock monthly usage, and simulated upgrade flow. No real payment or billing occurs.
          </p>
        </div>
        <Link href="/pricing" className="btn-lime">
          {recommended ? `Upgrade to ${recommended.shortName}` : "Compare Plans"}
        </Link>
      </div>

      {/* Current Plan Summary */}
      <section className="panel mt-6 grid gap-6 md:grid-cols-3 md:items-center">
        <div className="md:col-span-2">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-2xl font-bold text-leaf">{plan.name}</h2>
            <span
              className={`chip text-sm ${
                state.status === "active"
                  ? "bg-green-100 text-green-900"
                  : "bg-amber-100 text-amber-900"
              }`}
            >
              {state.status === "active" ? "Active (Demo)" : "Cancelled (Demo)"}
            </span>
          </div>
          <p className="mt-1 text-base text-muted">{plan.tagline}</p>

          <dl className="mt-4 grid grid-cols-2 gap-3 text-base sm:grid-cols-3">
            <div>
              <dt className="text-sm text-muted">Simulated price</dt>
              <dd className="font-bold text-ink">
                {formatNGN(displayMonthly)}/mo
                {isPaid && state.billing === "yearly" && (
                  <span className="block text-xs font-normal text-muted">
                    {formatNGN(periodTotal)}/yr
                  </span>
                )}
              </dd>
            </div>
            <div>
              <dt className="text-sm text-muted">Billing frequency</dt>
              <dd className="font-bold capitalize text-ink">
                {isPaid ? state.billing : "Free tier"}
              </dd>
            </div>
            <div>
              <dt className="text-sm text-muted">
                {state.status === "cancelled_demo" ? "Demo ends on" : "Next renewal (mock)"}
              </dt>
              <dd className="font-bold text-ink">{formatDisplayDate(state.renewalDateIso)}</dd>
            </div>
          </dl>
        </div>

        <div className="flex flex-col gap-2.5">
          {recommended && (
            <button type="button" className="btn w-full" onClick={() => openPlanModal(recommended)}>
              Upgrade Plan
            </button>
          )}
          <Link href="/pricing" className="btn-ghost w-full text-center">
            Manage Subscription
          </Link>
        </div>
      </section>

      {state.status === "cancelled_demo" && (
        <div
          role="status"
          className="mt-4 rounded-2xl border border-amber-300 bg-amber-50 p-4 text-amber-950"
        >
          <p className="font-bold">Simulated cancellation active</p>
          <p className="mt-0.5 text-sm">
            This is a frontend-only simulation — no real payment subscription exists or was cancelled.
          </p>
          <button
            type="button"
            disabled={cancelBusy}
            onClick={handleResume}
            className="btn-ghost mt-3 min-h-[42px] px-4 text-sm"
          >
            {cancelBusy ? "Resuming..." : "Resume Demo Subscription"}
          </button>
        </div>
      )}

      {/* Usage Progress Indicators */}
      <section className="mt-8">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-2xl font-bold text-leaf">Monthly Usage (Mock Data)</h2>
            <p className="text-sm text-muted">
              Proposed prototype allocations for {plan.name}.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() =>
                setDemoUsage({
                  aiQuestionsUsed: Math.round(plan.allocations.aiQuestionsPerMonth * 0.8),
                  imageDiagnosesUsed: Math.round(plan.allocations.imageDiagnosesPerMonth * 0.8),
                })
              }
              className="rounded-xl border border-stone-300 bg-white px-3 py-1.5 text-xs font-bold text-ink hover:bg-stone-50"
            >
              Simulate 80% usage
            </button>
            <button
              type="button"
              onClick={() =>
                setDemoUsage({
                  aiQuestionsUsed: plan.allocations.aiQuestionsPerMonth,
                  imageDiagnosesUsed: plan.allocations.imageDiagnosesPerMonth,
                })
              }
              className="rounded-xl border border-stone-300 bg-white px-3 py-1.5 text-xs font-bold text-ink hover:bg-stone-50"
            >
              Simulate limit reached
            </button>
            <button
              type="button"
              onClick={() => setDemoUsage({ ...DEFAULT_MOCK_USAGE[state.planId] })}
              className="rounded-xl border border-stone-300 bg-white px-3 py-1.5 text-xs font-bold text-muted hover:bg-stone-50"
            >
              Default sample
            </button>
          </div>
        </div>

        <div className="mt-4 grid gap-4 md:grid-cols-3">
          <UsageMeter
            label="AI Questions"
            used={state.usage.aiQuestionsUsed}
            limit={plan.allocations.aiQuestionsPerMonth}
            recommendedPlan={recommended}
          />
          <UsageMeter
            label="Crop Image Diagnoses"
            used={state.usage.imageDiagnosesUsed}
            limit={plan.allocations.imageDiagnosesPerMonth}
            recommendedPlan={recommended}
          />
          <UsageMeter
            label="Saved Reports"
            used={state.usage.savedReportsUsed}
            limit={plan.allocations.savedReports}
            recommendedPlan={recommended}
          />
        </div>
      </section>

      {/* Change Plan / Upgrade Options */}
      <section className="mt-8">
        <h2 className="text-2xl font-bold text-leaf">Subscription Settings &amp; Plans</h2>
        <p className="mt-1 text-sm text-muted">
          Switch plans below to test how FarmIQ updates allocations and upgrade prompts across the app.
        </p>

        <div className="mt-4 grid gap-4 md:grid-cols-3">
          {PLANS.map((p) => {
            const current = p.id === state.planId;
            return (
              <div
                key={p.id}
                className={`panel flex flex-col justify-between ${
                  current ? "border-2 border-leaf bg-leaf-soft/40" : ""
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-lg font-bold text-leaf">{p.name}</h3>
                    {current && (
                      <span className="rounded-full bg-leaf px-2.5 py-0.5 text-xs font-bold text-white">
                        Current
                      </span>
                    )}
                  </div>
                  <p className="mt-1 text-2xl font-bold text-ink">
                    {formatNGN(p.monthlyPriceNGN)}
                    <span className="text-sm font-normal text-muted">/month</span>
                  </p>
                  <p className="mt-2 text-sm text-muted">
                    {p.allocations.aiQuestionsPerMonth} AI Qs · {p.allocations.imageDiagnosesPerMonth} photo checks · {p.allocations.savedReports} reports
                  </p>
                </div>
                <button
                  type="button"
                  disabled={current}
                  onClick={() => openPlanModal(p)}
                  className={`mt-4 w-full ${
                    current
                      ? "inline-flex min-h-[44px] items-center justify-center rounded-xl bg-stone-200 px-4 text-sm font-bold text-muted"
                      : isUpgrade(state.planId, p.id)
                        ? "btn min-h-[44px] text-sm"
                        : "btn-ghost min-h-[44px] text-sm"
                  }`}
                >
                  {current ? "Current Plan" : isUpgrade(state.planId, p.id) ? "Upgrade Plan" : "Change Plan"}
                </button>
              </div>
            );
          })}
        </div>

        {/* Cancellation & reset controls */}
        <div className="panel mt-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h3 className="font-bold text-ink">Demo Subscription Controls</h3>
            <p className="text-sm text-muted">
              Cancellation and reset only change local demo state stored in your browser.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            {isPaid && state.status === "active" && (
              <button
                type="button"
                onClick={() => setCancelOpen(true)}
                className="inline-flex min-h-[44px] items-center justify-center rounded-xl border-2 border-red-300 bg-white px-4 text-sm font-bold text-red-800 transition hover:bg-red-50"
              >
                Cancel Subscription
              </button>
            )}
            <button
              type="button"
              onClick={resetDemoState}
              className="btn-ghost min-h-[44px] px-4 text-sm"
            >
              Reset Demo State
            </button>
          </div>
        </div>
      </section>

      {/* Upgrade Confirmation Modal */}
      <UpgradeModal
        open={Boolean(selectedPlan)}
        plan={selectedPlan}
        billing={modalBilling}
        onBillingChange={setModalBilling}
        onClose={() => setSelectedPlan(null)}
        onConfirm={async (p, b) => {
          await activatePlan(p.id, b);
        }}
      />

      {/* Cancel Confirmation Modal */}
      {cancelOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="cancel-modal-title"
          onClick={(e) => {
            if (e.target === e.currentTarget && !cancelBusy) setCancelOpen(false);
          }}
        >
          <div className="w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl">
            <p className="chip bg-amber-100 text-amber-900">Demo mode</p>
            <h2 id="cancel-modal-title" className="mt-2 text-2xl font-bold text-ink">
              Cancel {plan.name}?
            </h2>
            <p className="mt-2 text-base text-muted">
              This only simulates cancellation inside your browser prototype. No real payment subscription exists or will be cancelled.
            </p>
            <div className="mt-5 flex flex-col gap-2 sm:flex-row">
              <button
                type="button"
                disabled={cancelBusy}
                onClick={confirmCancel}
                className="inline-flex min-h-[48px] flex-1 items-center justify-center rounded-xl bg-red-700 px-5 font-bold text-white transition hover:bg-red-800 disabled:opacity-50"
              >
                {cancelBusy ? "Simulating..." : "Confirm Demo Cancellation"}
              </button>
              <button
                type="button"
                disabled={cancelBusy}
                onClick={() => setCancelOpen(false)}
                className="btn-ghost"
              >
                Keep Plan
              </button>
            </div>
          </div>
        </div>
      )}
    </Shell>
  );
}
