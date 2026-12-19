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

export default function TermsPage() {
  const { t } = useLanguage();
  return (
    <SiteShell
      title={t("footer.terms")}
      subtitle="Draft website terms governing access to and use of FarmIQ. Prepared for practical use and legal review against applicable Nigerian law."
      updatedAt={UPDATED}
      isLegal
    >
      <Section title="1. Acceptance of Terms">
        <p>
          By accessing, creating an account on, or using FarmIQ, you agree to these Terms and Conditions and our{" "}
          <Link href="/privacy" className="font-bold text-leaf underline">Privacy Policy</Link>,{" "}
          <Link href="/cookies" className="font-bold text-leaf underline">Cookie Policy</Link>, and{" "}
          <Link href="/disclaimer" className="font-bold text-leaf underline">Agricultural Disclaimer</Link>.
          If you do not agree, please do not use the platform.
        </p>
      </Section>

      <Section title="2. Eligibility and User Accounts">
        <p>
          You must provide accurate and current information when registering, including your name, email address, and farm profile details. You are responsible for keeping your password confidential and for all activity under your account.
        </p>
        <p>
          If you believe your account has been accessed without permission, update your password immediately using the password reset page and contact us through the{" "}
          <Link href="/contact" className="font-bold text-leaf underline">Contact Us</Link> page.
        </p>
      </Section>

      <Section title="3. Acceptable Use">
        <p>You agree to use FarmIQ only for lawful agricultural information and farm management purposes. You must not:</p>
        <ul className="list-disc space-y-1 pl-6">
          <li>Upload malicious files, illegal content, or media unrelated to legitimate crop reporting.</li>
          <li>Attempt to bypass authentication, access another farmer&apos;s account or media, or disrupt the service.</li>
          <li>Use automated scraping, spam, or abusive requests against the API or contact form.</li>
          <li>Misrepresent AI-generated output as certified professional diagnosis or official regulatory advice.</li>
        </ul>
      </Section>

      <Section title="4. User Responsibilities">
        <p>
          You remain responsible for all farming decisions, crop treatments, chemical applications, and purchases made on your farm. Always verify recommendations against local conditions, product labels approved by Nigeria&apos;s regulator (NAFDAC), and qualified agricultural extension officers.
        </p>
      </Section>

      <Section title="5. AI-Generated Agricultural Recommendations">
        <p>
          FarmIQ uses automated vision and language models combined with a starter agricultural knowledge base and live weather API data to provide decision-support guidance. Outputs may be incomplete, uncertain, or incorrect, and do not constitute guaranteed diagnoses. See our{" "}
          <Link href="/disclaimer" className="font-bold text-leaf underline">Agricultural Disclaimer</Link> for full details.
        </p>
      </Section>

      <Section title="6. Limitations of the Platform">
        <p>
          Current starter knowledge coverage focuses on cassava, maize, yam, basic plant nutrition, and general chemical safety. Weather data depends on third-party availability (Open-Meteo), and cost estimates are only provided when verified reference prices exist in the system.
        </p>
      </Section>

      <Section title="7. Intellectual Property">
        <p>
          The FarmIQ software, interface, brand elements, and original documentation remain the property of their respective owners. You retain ownership of the photographs, videos, descriptions, and farm notes you submit, and grant FarmIQ a limited license to store and process them strictly to provide the service to you.
        </p>
      </Section>

      <Section title="8. Service Availability">
        <p>
          We aim to keep FarmIQ reliable and accessible, but we do not guarantee uninterrupted, error-free availability. Features may be updated, temporarily paused for maintenance, or discontinued as the platform evolves.
        </p>
      </Section>

      <Section title="9. Account Suspension and Termination">
        <p>
          Accounts that violate these Terms, abuse platform resources, upload harmful content, or compromise security may be suspended or terminated. You may stop using the platform at any time and request account review or deletion through our contact page.
        </p>
      </Section>

      <Section title="10. Limitation of Liability">
        <p>
          To the fullest extent permitted by applicable law, FarmIQ and its contributors are not liable for crop loss, reduced yield, financial loss, chemical misuse, or indirect damages arising from reliance on AI-generated guidance, weather forecasts, or temporary service outages.
        </p>
      </Section>

      <Section title="11. Changes to These Terms">
        <p>
          We may update these Terms from time to time as FarmIQ adds features or responds to legal requirements. Updated versions will be posted on this page with a revised &ldquo;Last updated&rdquo; date. Continued use of the platform after updates means you accept the revised Terms.
        </p>
      </Section>

      <Section title="12. Contact Information">
        <p>
          Questions about these Terms can be sent via our{" "}
          <Link href="/contact" className="font-bold text-leaf underline">Contact Us</Link> page.
          This document is a practical initial policy draft and does not replace formal legal counsel or regulatory certification under Nigerian law.
        </p>
      </Section>
    </SiteShell>
  );
}
