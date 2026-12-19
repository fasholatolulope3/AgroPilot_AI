"use client";

import Image from "next/image";
import Link from "next/link";
import { Logo, TAGLINE } from "@/components/ui";
import Footer from "@/components/Footer";
import { LanguageSelector, useLanguage } from "@/lib/i18n";

const STEPS = [
  { t: "1. Show the problem", d: "Take a photo of the affected plant and describe what you see in your own words." },
  { t: "2. Answer a few questions", d: "If something important is missing, FarmIQ asks short follow-up questions instead of guessing." },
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
    <div className="flex min-h-screen flex-col">
      <main className="flex-1">
        <section className="bg-leaf text-white">
          <div className="mx-auto max-w-6xl px-4 py-6">
            <div className="flex items-center justify-between gap-3">
              <Logo light />
              <div className="flex flex-wrap items-center justify-end gap-2">
                <LanguageSelector />
                <Link href="/pricing" className="rounded-xl px-4 py-2 font-bold hover:bg-white/10">
                  {t("nav.pricing")}
                </Link>
                <Link href="/login" className="rounded-xl px-4 py-2 font-bold hover:bg-white/10">
                  {t("landing.login")}
                </Link>
                <Link href="/register" className="btn-lime min-h-[44px]">
                  {t("landing.start")}
                </Link>
              </div>
            </div>
            <div className="grid items-center gap-8 py-12 md:grid-cols-2 md:py-16">
              <div>
                <p className="chip bg-leaf-lime text-leaf-dark">{t("landing.badge")}</p>
                <h1 className="mt-4 text-4xl font-bold leading-tight md:text-5xl">{TAGLINE}</h1>
                <p className="mt-4 text-xl text-white/85">{t("landing.subtitle")}</p>
                <div className="mt-6 flex flex-wrap gap-3">
                  <Link href="/register" className="btn-lime text-xl">
                    {t("landing.report")}
                  </Link>
                  <Link
                    href="/login"
                    className="inline-flex min-h-[52px] items-center rounded-xl border-2 border-white/60 px-6 font-bold hover:bg-white/10"
                  >
                    {t("landing.account")}
                  </Link>
                </div>
              </div>
              <div className="overflow-hidden rounded-3xl bg-leaf-dark shadow-card ring-1 ring-white/15">
                <Image
                  src="/images/hero-farmer.jpg"
                  alt="A Nigerian woman farmer inspecting a healthy cassava leaf while holding a smartphone between rows of cassava and maize in morning sunlight"
                  width={1152}
                  height={864}
                  priority
                  sizes="(max-width: 768px) 100vw, 50vw"
                  className="h-auto w-full object-cover"
                />
              </div>
            </div>
          </div>
        </section>

        <section id="how-it-works" className="mx-auto max-w-6xl scroll-mt-6 px-4 py-12">
          <h2 className="text-3xl font-bold text-leaf">{t("landing.how")}</h2>
          <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {STEPS.map((s) => (
              <div key={s.t} className="panel">
                <h3 className="font-bold text-leaf">{s.t}</h3>
                <p className="mt-1 text-base text-muted">{s.d}</p>
              </div>
            ))}
          </div>
        </section>

        <section id="features" className="scroll-mt-6 bg-leaf-soft">
          <div className="mx-auto max-w-6xl px-4 py-12">
            <h2 className="text-3xl font-bold text-leaf">{t("landing.trust")}</h2>
            <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {TRUST.map(([title, desc]) => (
                <div key={title} className="panel">
                  <h3 className="font-bold text-leaf">{title}</h3>
                  <p className="mt-1 text-base text-muted">{desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section id="about" className="mx-auto max-w-6xl scroll-mt-6 px-4 py-12">
          <div className="panel grid gap-6 md:grid-cols-3 md:items-center">
            <div className="space-y-2 md:col-span-2">
              <h2 className="text-3xl font-bold text-leaf">{t("landing.about")}</h2>
              <p className="text-base leading-relaxed text-ink">
                FarmIQ is a practical decision-support assistant built for smallholder farmers across Nigeria. It combines photo and short-video crop reporting, starter reference summaries grounded in public IITA and FAO guidance, live Open-Meteo local weather forecasts, and structured follow-up reminders.
              </p>
              <p className="text-sm text-muted">
                Crops covered today: cassava, maize, yam, plus general plant nutrition and chemical-safety guidance.
              </p>
            </div>
            <div className="flex flex-wrap gap-3 md:flex-col md:items-stretch">
              <Link href="/resources" className="btn-ghost text-center text-base">
                Browse resources
              </Link>
              <Link href="/contact" className="btn text-center text-base">
                {t("footer.contactUs")}
              </Link>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
