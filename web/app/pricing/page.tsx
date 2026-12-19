"use client";

import { useState } from "react";
import Link from "next/link";
import { Logo } from "@/components/ui";
import Footer from "@/components/Footer";
import PricingCard from "@/components/subscription/PricingCard";
import UpgradeModal from "@/components/subscription/UpgradeModal";
import OrganizationSection from "@/components/subscription/OrganizationSection";
import { LanguageSelector, useLanguage } from "@/lib/i18n";
import {
  BillingCycle,
  COMPARISON_ROWS,
  PLANNED_PAYMENT_INFO,
  PLANS,
  PlanDefinition,
} from "@/lib/subscriptions";
import { useSubscription } from "@/lib/subscriptionStore";

export default function PricingPage() {
  const { t } = useLanguage();
  const { state, activatePlan } = useSubscription();
  const [billing, setBilling] = useState<BillingCycle>(state.billing);
  const [selectedPlan, setSelectedPlan] = useState<PlanDefinition | null>(null);

  return (
    <div className="flex min-h-screen flex-col bg-paper">
      <header className="bg-leaf text-white">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-4">
          <Link href="/" className="rounded focus-visible:outline-leaf-lime">
            <Logo light />
          </Link>
          <div className="flex flex-wrap items-center justify-end gap-2">
            <LanguageSelector />
            <Link href="/dashboard/subscription" className="rounded-xl px-4 py-2 font-bold hover:bg-white/10">
              {t("nav.subscription")}
            </Link>
            <Link href="/login" className="rounded-xl px-4 py-2 font-bold hover:bg-white/10">
              {t("landing.login")}
            </Link>
            <Link href="/register" className="btn-lime min-h-[44px]">
              {t("landing.start")}
            </Link>
          </div>
        </div>
      </header>

      <main className="flex-1">
        {/* Hero */}
        <section className="bg-leaf pb-20 pt-10 text-white">
          <div className="mx-auto max-w-6xl px-4 text-center">
            <p className="chip bg-leaf-lime text-leaf-dark">
              Prototype Pricing · Demo Mode
            </p>
            <h1 className="mx-auto mt-4 max-w-3xl text-4xl font-bold leading-tight md:text-5xl">
              Choose the Right Plan for Your Farm
            </h1>
            <p className="mx-auto mt-4 max-w-2xl text-lg text-white/85 md:text-xl">
              Get the agricultural intelligence you need to make smarter farming decisions. Start free and upgrade whenever you&apos;re ready.
            </p>

            {/* Billing selector */}
            <div className="mt-8 inline-flex items-center rounded-2xl bg-leaf-dark p-1.5 ring-1 ring-white/15">
              <button
                type="button"
                aria-pressed={billing === "monthly"}
                onClick={() => setBilling("monthly")}
                className={`min-h-[44px] rounded-xl px-5 font-bold transition ${
                  billing === "monthly" ? "bg-white text-leaf shadow-sm" : "text-white/85 hover:text-white"
                }`}
              >
                Monthly
              </button>
              <button
                type="button"
                aria-pressed={billing === "yearly"}
                onClick={() => setBilling("yearly")}
                className={`inline-flex min-h-[44px] items-center gap-2 rounded-xl px-5 font-bold transition ${
                  billing === "yearly" ? "bg-white text-leaf shadow-sm" : "text-white/85 hover:text-white"
                }`}
              >
                Yearly
                <span className="rounded-full bg-leaf-lime px-2.5 py-0.5 text-xs font-bold text-leaf-dark">
                  Save 15%
                </span>
              </button>
            </div>
            <p className="mt-3 text-sm text-white/75">
              {billing === "yearly"
                ? "Annual billing discount (15%) is simulated for prototype preview only — no live payment system is connected."
                : "All prices and monthly limits shown are proposed prototype allocations."}
            </p>
          </div>
        </section>

        {/* Pricing cards */}
        <section className="mx-auto -mt-12 max-w-6xl px-4 pb-12">
          <div className="grid items-stretch gap-6 lg:grid-cols-3">
            {PLANS.map((plan) => (
              <PricingCard
                key={plan.id}
                plan={plan}
                billing={billing}
                currentPlanId={state.planId}
                onSelect={(p) => setSelectedPlan(p)}
              />
            ))}
          </div>

          <p className="mt-5 text-center text-sm text-muted">
            Demo mode: Plan selection updates frontend prototype state only. No real payment or billing occurs.
          </p>
        </section>

        {/* Feature comparison */}
        <section className="mx-auto max-w-6xl px-4 py-10">
          <h2 className="text-3xl font-bold text-leaf">Compare Plans</h2>
          <p className="mt-1 text-base text-muted">
            Proposed feature allocations across Free, Plus, and Professional tiers.
          </p>
          <div className="panel mt-5 overflow-x-auto p-0">
            <table className="w-full min-w-[600px] border-collapse text-left text-base">
              <thead>
                <tr className="border-b border-stone-200 bg-leaf-soft/60 text-leaf">
                  <th className="px-5 py-4 font-bold">Feature</th>
                  <th className="px-4 py-4 text-center font-bold">Free</th>
                  <th className="px-4 py-4 text-center font-bold">Plus</th>
                  <th className="px-4 py-4 text-center font-bold">Professional</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-200">
                {COMPARISON_ROWS.map((row) => (
                  <tr key={row.label} className="hover:bg-paper">
                    <td className="px-5 py-3.5 text-ink">{row.label}</td>
                    {(["free", "plus", "professional"] as const).map((tier) => {
                      const val = row.values[tier];
                      return (
                        <td key={tier} className="px-4 py-3.5 text-center font-bold">
                          {typeof val === "boolean" ? (
                            val ? (
                              <span className="text-leaf-mid" aria-label="Included">✓</span>
                            ) : (
                              <span className="text-stone-300" aria-label="Not included">—</span>
                            )
                          ) : (
                            <span className="text-leaf">{val}</span>
                          )}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* Planned payment provider notice */}
        <section className="mx-auto max-w-6xl px-4 py-6">
          <div className="panel flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div>
              <p className="chip bg-stone-100 text-muted">Planned Integration</p>
              <h2 className="mt-2 text-xl font-bold text-leaf">
                Future Payment Provider: {PLANNED_PAYMENT_INFO.provider}
              </h2>
              <p className="mt-1 text-base text-muted">{PLANNED_PAYMENT_INFO.note}</p>
            </div>
            <div className="flex flex-wrap gap-2">
              {PLANNED_PAYMENT_INFO.methods.map((m) => (
                <span
                  key={m}
                  className="rounded-xl border border-stone-200 bg-paper px-3.5 py-2 text-sm font-bold text-muted"
                >
                  {m}
                </span>
              ))}
            </div>
          </div>
        </section>

        {/* Organizations coming soon */}
        <section className="mx-auto max-w-6xl px-4 py-10">
          <OrganizationSection />
        </section>
      </main>

      <Footer />

      <UpgradeModal
        open={Boolean(selectedPlan)}
        plan={selectedPlan}
        billing={billing}
        onBillingChange={setBilling}
        onClose={() => setSelectedPlan(null)}
        onConfirm={async (p, b) => {
          await activatePlan(p.id, b);
        }}
      />
    </div>
  );
}
