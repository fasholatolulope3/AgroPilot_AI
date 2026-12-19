"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  BillingCycle,
  PLANNED_PAYMENT_INFO,
  PlanDefinition,
  formatNGN,
  getPayableAmountNGN,
  getYearlySavingsNGN,
} from "@/lib/subscriptions";

export default function UpgradeModal({
  open,
  plan,
  billing,
  onBillingChange,
  onClose,
  onConfirm,
}: {
  open: boolean;
  plan: PlanDefinition | null;
  billing: BillingCycle;
  onBillingChange: (b: BillingCycle) => void;
  onClose: () => void;
  onConfirm: (plan: PlanDefinition, billing: BillingCycle) => Promise<void>;
}) {
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);

  useEffect(() => {
    if (open) {
      setBusy(false);
      setDone(false);
    }
  }, [open, plan?.id]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !busy) onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, busy, onClose]);

  if (!open || !plan) return null;

  const isPaid = plan.monthlyPriceNGN > 0;
  const effectiveBilling: BillingCycle = isPaid ? billing : "monthly";
  const payable = getPayableAmountNGN(plan, effectiveBilling);
  const savings = getYearlySavingsNGN(plan);

  async function handleConfirm() {
    if (!plan) return;
    setBusy(true);
    try {
      await onConfirm(plan, effectiveBilling);
      setDone(true);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="upgrade-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget && !busy) onClose();
      }}
    >
      <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-3xl bg-white p-6 shadow-2xl">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="chip bg-amber-100 text-amber-900">Demo mode</p>
            <h2 id="upgrade-modal-title" className="mt-2 text-2xl font-bold text-leaf">
              {done ? `${plan.name} Activated` : `Confirm ${plan.name}`}
            </h2>
          </div>
          {!busy && (
            <button
              type="button"
              onClick={onClose}
              aria-label="Close modal"
              className="rounded-xl px-3 py-1.5 text-lg font-bold text-muted hover:bg-stone-100 hover:text-ink"
            >
              ✕
            </button>
          )}
        </div>

        {done ? (
          <div className="mt-5 space-y-4">
            <div className="rounded-2xl border border-green-300 bg-green-50 p-4 text-green-950">
              <p className="font-bold">✓ Subscription updated in prototype state</p>
              <p className="mt-1 text-base">
                Your demo account is now previewing <strong>{plan.name}</strong> ({effectiveBilling}).
                Your monthly allocations and dashboard indicators have been updated.
              </p>
            </div>
            <p className="rounded-xl bg-stone-100 p-3 text-sm text-muted">
              Demo mode: No real payment has been processed and no transaction record was created.
            </p>
            <div className="flex flex-wrap gap-3">
              <Link href="/dashboard/subscription" className="btn flex-1" onClick={onClose}>
                View Subscription Dashboard
              </Link>
              <button type="button" className="btn-ghost" onClick={onClose}>
                Close
              </button>
            </div>
          </div>
        ) : (
          <div className="mt-4 space-y-4">
            <p className="rounded-xl border border-amber-300 bg-amber-50 p-3 text-sm font-bold text-amber-950">
              Demo mode: No real payment has been processed. Do not enter any card or bank details.
            </p>

            {isPaid && (
              <div>
                <p className="mb-2 text-sm font-bold text-muted">Billing period</p>
                <div className="grid grid-cols-2 gap-2 rounded-2xl bg-stone-100 p-1">
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => onBillingChange("monthly")}
                    className={`min-h-[42px] rounded-xl text-sm font-bold transition ${
                      effectiveBilling === "monthly" ? "bg-white text-leaf shadow-sm" : "text-muted hover:text-ink"
                    }`}
                  >
                    Monthly
                  </button>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => onBillingChange("yearly")}
                    className={`min-h-[42px] rounded-xl text-sm font-bold transition ${
                      effectiveBilling === "yearly" ? "bg-white text-leaf shadow-sm" : "text-muted hover:text-ink"
                    }`}
                  >
                    Yearly (-15%)
                  </button>
                </div>
              </div>
            )}

            <div className="rounded-2xl border border-stone-200 bg-paper p-4">
              <div className="flex items-baseline justify-between gap-2">
                <span className="font-bold text-ink">{plan.name}</span>
                <span className="text-2xl font-bold text-leaf">{formatNGN(payable)}</span>
              </div>
              <p className="mt-1 text-sm text-muted">
                {isPaid
                  ? effectiveBilling === "yearly"
                    ? `Simulated annual total (saves ${formatNGN(savings)} vs monthly)`
                    : "Simulated monthly total"
                  : "No cost — free tier"}
              </p>
              <ul className="mt-3 space-y-1.5 border-t border-stone-200 pt-3 text-sm text-ink">
                <li>• {plan.allocations.aiQuestionsPerMonth} AI agricultural questions / month</li>
                <li>• {plan.allocations.imageDiagnosesPerMonth} crop image diagnoses / month</li>
                <li>• Up to {plan.allocations.savedReports} saved diagnosis reports</li>
                {plan.features.slice(3, 6).map((f) => (
                  <li key={f}>• {f}</li>
                ))}
              </ul>
            </div>

            {isPaid && (
              <div className="rounded-2xl border border-dashed border-stone-300 bg-white p-4">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-sm font-bold text-ink">
                    Future payment provider: {PLANNED_PAYMENT_INFO.provider}
                  </p>
                  <span className="rounded-full bg-stone-100 px-2.5 py-0.5 text-xs font-bold text-muted">
                    Planned
                  </span>
                </div>
                <p className="mt-1 text-sm text-muted">{PLANNED_PAYMENT_INFO.note}</p>
                <div className="mt-2.5 flex flex-wrap gap-1.5">
                  {PLANNED_PAYMENT_INFO.methods.map((m) => (
                    <span
                      key={m}
                      className="rounded-lg border border-stone-200 bg-stone-50 px-2.5 py-1 text-xs font-bold text-muted"
                    >
                      {m}
                    </span>
                  ))}
                </div>
              </div>
            )}

            <div className="flex flex-col gap-2.5 sm:flex-row">
              <button
                type="button"
                disabled={busy}
                onClick={handleConfirm}
                className="btn flex-1"
              >
                {busy ? (
                  <span className="inline-flex items-center gap-2">
                    <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" aria-hidden="true" />
                    Activating demo plan…
                  </span>
                ) : (
                  `Confirm Demo Activation (${formatNGN(payable)})`
                )}
              </button>
              <button type="button" disabled={busy} onClick={onClose} className="btn-ghost">
                Cancel
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
