"use client";

import Link from "next/link";
import { Logo, TAGLINE } from "@/components/ui";
import { LanguageSelector, useLanguage } from "@/lib/i18n";

const STEPS = [
  { t: "1. Show the problem", d: "Take a photo of the affected plant and describe what you see in your own words." },
  { t: "2. Answer a few questions", d: "If something important is missing, AgroPilot asks short follow-up questions instead of guessing." },
  { t: "3. Get a clear plan", d: "Steps, safety notes, local weather and sources. Honest about what it is not sure of." },
  { t: "4. Check progress", d: "Reminders bring you back to report how the crop is doing. Hard cases go to an extension officer." },
];
const TRUST = [
  ["Not a guess", "Advice comes from a knowledge base with named sources, not from the AI's memory alone."],
  ["Real weather", "Forecasts come live from Open-Meteo. If the weather cannot be loaded, we say so."],
  ["Honest costs", "Costs only appear when we have a dated, verified price. Otherwise we tell you."],
  ["Experts in the loop", "Uncertain, serious or worsening cases are flagged for human review."],
];

export default function Landing() {
  const { t } = useLanguage();
  return (
    <main>
      <section className="bg-leaf text-white">
        <div className="mx-auto max-w-5xl px-4 py-6">
          <div className="flex items-center justify-between">
            <Logo light />
            <div className="flex flex-wrap items-center justify-end gap-2">
              <LanguageSelector />
              <Link href="/login" className="rounded-xl px-4 py-2 font-bold hover:bg-white/10">{t("landing.login")}</Link>
              <Link href="/register" className="btn-lime min-h-[44px]">{t("landing.start")}</Link>
            </div>
          </div>
          <div className="grid items-center gap-8 py-14 md:grid-cols-2">
            <div>
              <p className="chip bg-leaf-lime text-leaf-dark">Built for farmers across Nigeria</p>
              <h1 className="mt-4 text-4xl font-bold leading-tight md:text-5xl">{TAGLINE}</h1>
              <p className="mt-4 text-xl text-white/85">Send a photo and a few words about your crop problem. AgroPilot checks trusted farming guidance and your local weather, gives you simple steps, and reminds you to check again.</p>
              <div className="mt-6 flex flex-wrap gap-3">
                <Link href="/register" className="btn-lime text-xl">Report a crop problem</Link>
                <Link href="/login" className="inline-flex min-h-[52px] items-center rounded-xl border-2 border-white/60 px-6 font-bold hover:bg-white/10">I have an account</Link>
              </div>
            </div>
            <svg viewBox="0 0 400 300" role="img" aria-label="Illustration of a cassava field under the sun" className="w-full rounded-3xl bg-leaf-dark">
              <circle cx="320" cy="70" r="36" fill="#C7E78B" />
              <path d="M0 220 Q100 170 200 210 T400 190 V300 H0Z" fill="#2E8B57" />
              <path d="M0 250 Q120 215 220 245 T400 235 V300 H0Z" fill="#174C35" />
              {[70, 150, 230, 310].map((x, i) => (
                <g key={x} transform={`translate(${x} ${200 + (i % 2) * 18})`} stroke="#C7E78B" strokeWidth="4" strokeLinecap="round" fill="none">
                  <path d="M0 40V0M0 10 -22 -8M0 10 22 -8M0 22 -18 8M0 22 18 8" />
                </g>
              ))}
            </svg>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-5xl px-4 py-12">
        <h2 className="text-3xl font-bold text-leaf">How it works</h2>
        <div className="mt-5 grid gap-4 md:grid-cols-4">
          {STEPS.map((s) => <div key={s.t} className="panel"><h3 className="font-bold text-leaf">{s.t}</h3><p className="mt-1 text-base text-muted">{s.d}</p></div>)}
        </div>
      </section>

      <section className="bg-leaf-soft">
        <div className="mx-auto max-w-5xl px-4 py-12">
          <h2 className="text-3xl font-bold text-leaf">Why you can trust it</h2>
          <div className="mt-5 grid gap-4 md:grid-cols-4">
            {TRUST.map(([t, d]) => <div key={t} className="panel"><h3 className="font-bold text-leaf">{t}</h3><p className="mt-1 text-base text-muted">{d}</p></div>)}
          </div>
        </div>
      </section>

      <footer className="mx-auto max-w-5xl px-4 py-8 text-base text-muted">
        <p>AgroPilot AI supports farmers but does not replace a qualified agricultural expert. Crops covered today: cassava, maize, yam and general nutrient and chemical-safety guidance. More crops are added through the knowledge base.</p>
      </footer>
    </main>
  );
}
