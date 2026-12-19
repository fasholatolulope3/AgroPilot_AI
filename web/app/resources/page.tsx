"use client";

import Link from "next/link";
import SiteShell from "@/components/SiteShell";
import { DISEASE_ENTRIES, GENERAL_GUIDES } from "@/lib/resources";
import { useLanguage } from "@/lib/i18n";

const CROP_BADGE: Record<string, string> = {
  cassava: "bg-green-100 text-green-900",
  maize: "bg-amber-100 text-amber-900",
  yam: "bg-orange-100 text-orange-900",
  general: "bg-sky-100 text-sky-900",
};

export default function ResourcesPage() {
  const { t } = useLanguage();
  return (
    <SiteShell
      title={t("resources.title")}
      subtitle="Starter summaries used by FarmIQ, referencing public guidance from IITA and FAO. Always confirm serious problems with a qualified extension officer."
    >
      <section id="diseases" className="scroll-mt-6 space-y-4">
        <h2 className="text-2xl font-bold text-leaf">{t("footer.diseases")}</h2>
        <p className="text-base text-muted">
          Crops currently covered in FarmIQ&apos;s starter knowledge base: cassava, maize, and yam.
        </p>
        <div className="grid gap-4 md:grid-cols-2">
          {DISEASE_ENTRIES.map((item) => (
            <article key={item.id} className="panel flex flex-col justify-between space-y-3">
              <div className="space-y-2">
                <span className={`chip capitalize ${CROP_BADGE[item.crop] ?? CROP_BADGE.general}`}>
                  {item.crop}
                </span>
                <h3 className="text-xl font-bold text-leaf">{item.title}</h3>
                <p className="text-base text-ink">{item.signs}</p>
                <ul className="list-disc space-y-1 pl-5 text-sm text-muted">
                  {item.actions.map((a) => (
                    <li key={a}>{a}</li>
                  ))}
                </ul>
              </div>
              <div className="border-t border-stone-200 pt-3 text-sm text-muted">
                <p className="font-bold text-ink">When to escalate: <span className="font-normal text-muted">{item.escalate}</span></p>
                <p className="mt-1">Source: {item.source}</p>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section id="guides" className="scroll-mt-6 space-y-4 pt-4">
        <h2 className="text-2xl font-bold text-leaf">{t("footer.guides")}</h2>
        <div className="grid gap-4 md:grid-cols-2">
          {GENERAL_GUIDES.map((item) => (
            <article key={item.id} className="panel flex flex-col justify-between space-y-3">
              <div className="space-y-2">
                <span className="chip bg-sky-100 text-sky-900">General guidance</span>
                <h3 className="text-xl font-bold text-leaf">{item.title}</h3>
                <ul className="list-disc space-y-1 pl-5 text-base text-ink">
                  {item.actions.map((a) => (
                    <li key={a}>{a}</li>
                  ))}
                </ul>
              </div>
              <div className="border-t border-stone-200 pt-3 text-sm text-muted">
                <p className="font-bold text-ink">Safety / escalation: <span className="font-normal text-muted">{item.escalate}</span></p>
                <p className="mt-1">Source: {item.source}</p>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section id="weather" className="panel scroll-mt-6 space-y-3 bg-leaf-soft">
        <h2 className="text-2xl font-bold text-leaf">{t("footer.weatherUpdates")}</h2>
        <p className="text-base text-ink">
          FarmIQ pulls live 7-day weather forecasts from <strong>Open-Meteo</strong> for your farm location (or optional GPS coordinates). If weather data cannot be reached, the app tells you directly instead of guessing.
        </p>
        <div className="flex flex-wrap gap-3 pt-1">
          <Link href="/dashboard" className="btn min-h-[44px] px-5 text-base">
            Check weather on Dashboard
          </Link>
          <Link href="/report" className="btn-ghost min-h-[44px] px-5 text-base">
            Start a crop report
          </Link>
        </div>
      </section>
    </SiteShell>
  );
}
