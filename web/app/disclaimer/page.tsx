"use client";

import Link from "next/link";
import SiteShell from "@/components/SiteShell";
import { useLanguage } from "@/lib/i18n";

const UPDATED = "December 19, 2026";

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="panel space-y-3 text-base leading-relaxed text-ink">
      <h2 className="text-xl font-bold text-leaf">{title}</h2>
      {children}
    </section>
  );
}

export default function DisclaimerPage() {
  const { t } = useLanguage();
  return (
    <SiteShell
      title="Agricultural Disclaimer"
      subtitle="Important limits of AI-assisted agricultural information, weather forecasts, and farming guidance on FarmIQ."
      updatedAt={UPDATED}
      isLegal
    >
      <div className="rounded-2xl border border-amber-300 bg-amber-50 p-5 text-base font-bold text-amber-950">
        FarmIQ provides AI-assisted agricultural information and decision support. It does NOT replace qualified agricultural extension officers, agronomists, plant pathologists, or veterinarians.
      </div>

      <Section title="1. Decision Support Only — Not Guaranteed Diagnoses">
        <p>
          AI-generated assessments based on photos, videos, and farmer descriptions are possible causes and practical next steps — not confirmed laboratory or field diagnoses. Many crop pests, viral diseases, fungal infections, waterlogging problems, and nutrient deficiencies produce similar visual symptoms.
        </p>
      </Section>

      <Section title="2. Verification by Qualified Professionals">
        <p>
          Always seek confirmation from a qualified agricultural extension officer or certified specialist before taking costly, irreversible, or wide-scale actions — especially when symptoms spread rapidly, involve suspected high-consequence diseases, or do not improve after follow-up.
        </p>
      </Section>

      <Section title="3. Weather Forecast Limitations">
        <p>
          Local weather forecasts are retrieved live from Open-Meteo and are estimates that can change rapidly or differ from micro-conditions on your exact plot. Do not rely solely on forecast data for high-risk spraying, planting, or harvesting decisions.
        </p>
      </Section>

      <Section title="4. Chemical and Pesticide Safety">
        <p>
          Before applying any pesticide, herbicide, fungicide, or fertilizer, verify that the product is officially registered in Nigeria (for example, with NAFDAC) for your specific crop and pest. Always read and follow the manufacturer&apos;s label instructions, dosage, protective gear requirements, and pre-harvest waiting periods.
        </p>
        <p>
          If anyone feels unwell after exposure to an agricultural chemical, seek immediate medical assistance.
        </p>
      </Section>

      <Section title="5. Cost Estimates and Reference Prices">
        <p>
          Input cost estimates are only shown when FarmIQ has a dated reference price in its data. Actual local market prices vary by state, season, brand, and agro-dealer. Always confirm current prices locally before purchasing inputs.
        </p>
      </Section>

      <Section title="6. No Guarantee of Yield or Financial Outcome">
        <p>
          Crop health and farm profitability depend on many factors outside FarmIQ&apos;s control, including soil condition, seed quality, pests, weather extremes, timing, and market prices. FarmIQ does not guarantee specific crop yields, pest eradication, or financial outcomes.
        </p>
      </Section>

      <Section title="7. More Guidance">
        <p>
          Browse our starter agricultural reference summaries on the{" "}
          <Link href="/resources" className="font-bold text-leaf underline">Agricultural Resources</Link> page, or send us a question through{" "}
          <Link href="/contact" className="font-bold text-leaf underline">Contact Us</Link>.
        </p>
      </Section>
    </SiteShell>
  );
}
