"use client";

import {
  BillingCycle,
  PlanDefinition,
  PlanId,
  calcYearlyTotalNGN,
  formatNGN,
  getDisplayMonthlyPriceNGN,
  getYearlySavingsNGN,
  isUpgrade,
} from "@/lib/subscriptions";

function CheckIcon({ accent = false }: { accent?: boolean }) {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 20 20"
      fill="none"
      aria-hidden="true"
      className={`mt-0.5 shrink-0 ${accent ? "text-leaf-lime" : "text-leaf-mid"}`}
    >
      <circle cx="10" cy="10" r="9" fill="currentColor" fillOpacity={accent ? 0.2 : 0.14} />
      <path
        d="M6.2 10.3l2.4 2.4 5.2-5.4"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export default function PricingCard({
  plan,
  billing,
  currentPlanId,
  onSelect,
}: {
  plan: PlanDefinition;
  billing: BillingCycle;
  currentPlanId: PlanId;
  onSelect: (plan: PlanDefinition) => void;
}) {
  const isCurrent = currentPlanId === plan.id;
  const isPaid = plan.monthlyPriceNGN > 0;
  const displayMonthly = getDisplayMonthlyPriceNGN(plan, billing);
  const yearlyTotal = calcYearlyTotalNGN(plan.monthlyPriceNGN);
  const yearlySavings = getYearlySavingsNGN(plan);
  const highlighted = Boolean(plan.highlighted);

  const buttonLabel = isCurrent
    ? "Current Plan"
    : isUpgrade(currentPlanId, plan.id)
      ? plan.ctaLabel
      : `Switch to ${plan.shortName}`;

  return (
    <article
      className={`relative flex flex-col rounded-3xl p-6 transition ${
        highlighted
          ? "border-2 border-leaf bg-leaf text-white shadow-lg ring-4 ring-leaf-lime/40"
          : "border border-stone-200 bg-white text-ink shadow-card"
      }`}
    >
      {plan.badge && (
        <span className="absolute -top-3.5 left-6 rounded-full bg-leaf-lime px-4 py-1 text-sm font-bold text-leaf-dark shadow-sm">
          {plan.badge}
        </span>
      )}

      <div>
        <div className="flex items-start justify-between gap-2">
          <h3 className={`text-2xl font-bold ${highlighted ? "text-white" : "text-leaf"}`}>
            {plan.name}
          </h3>
          {isCurrent && (
            <span
              className={`rounded-full px-3 py-1 text-xs font-bold ${
                highlighted ? "bg-white/20 text-white" : "bg-leaf-soft text-leaf"
              }`}
            >
              Active (Demo)
            </span>
          )}
        </div>
        <p className={`mt-2 text-base ${highlighted ? "text-white/85" : "text-muted"}`}>
          {plan.audience}
        </p>
      </div>

      <div className={`mt-6 border-y py-5 ${highlighted ? "border-white/20" : "border-stone-200"}`}>
        <div className="flex items-baseline gap-1.5">
          <span className={`text-4xl font-bold tracking-tight ${highlighted ? "text-white" : "text-leaf"}`}>
            {formatNGN(displayMonthly)}
          </span>
          <span className={`text-base ${highlighted ? "text-white/80" : "text-muted"}`}>
            /month
          </span>
        </div>

        {isPaid && billing === "yearly" ? (
          <p className={`mt-1.5 text-sm ${highlighted ? "text-leaf-lime" : "text-leaf-mid"}`}>
            {formatNGN(yearlyTotal)} billed yearly (save {formatNGN(yearlySavings)} — 15% simulated discount)
          </p>
        ) : (
          <p className={`mt-1.5 text-sm ${highlighted ? "text-white/75" : "text-muted"}`}>
            {isPaid ? "Billed monthly · proposed pricing" : "Free forever for basic exploration"}
          </p>
        )}

        <div className={`mt-4 grid grid-cols-3 gap-2 rounded-2xl p-3 text-center ${highlighted ? "bg-white/10" : "bg-leaf-soft"}`}>
          <div>
            <p className={`text-lg font-bold ${highlighted ? "text-white" : "text-leaf"}`}>
              {plan.allocations.aiQuestionsPerMonth}
            </p>
            <p className={`text-xs ${highlighted ? "text-white/80" : "text-muted"}`}>AI Qs / mo</p>
          </div>
          <div>
            <p className={`text-lg font-bold ${highlighted ? "text-white" : "text-leaf"}`}>
              {plan.allocations.imageDiagnosesPerMonth}
            </p>
            <p className={`text-xs ${highlighted ? "text-white/80" : "text-muted"}`}>Photos / mo</p>
          </div>
          <div>
            <p className={`text-lg font-bold ${highlighted ? "text-white" : "text-leaf"}`}>
              {plan.allocations.savedReports}
            </p>
            <p className={`text-xs ${highlighted ? "text-white/80" : "text-muted"}`}>Reports</p>
          </div>
        </div>
      </div>

      <ul className="mt-5 flex-1 space-y-2.5 text-base">
        {plan.features.map((f) => (
          <li key={f} className="flex items-start gap-2.5">
            <CheckIcon accent={highlighted} />
            <span className={highlighted ? "text-white/90" : "text-ink"}>{f}</span>
          </li>
        ))}
      </ul>

      <button
        type="button"
        disabled={isCurrent}
        onClick={() => onSelect(plan)}
        className={`mt-6 w-full ${
          highlighted
            ? isCurrent
              ? "inline-flex min-h-[52px] items-center justify-center rounded-xl bg-white/20 px-6 font-bold text-white/90"
              : "btn-lime"
            : isCurrent
              ? "inline-flex min-h-[52px] items-center justify-center rounded-xl border-2 border-stone-200 bg-stone-100 px-6 font-bold text-muted"
              : "btn"
        }`}
      >
        {buttonLabel}
      </button>
    </article>
  );
}
