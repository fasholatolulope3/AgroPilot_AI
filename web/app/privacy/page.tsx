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

export default function PrivacyPage() {
  const { t } = useLanguage();
  return (
    <SiteShell
      title={t("footer.privacy")}
      subtitle="How FarmIQ collects, uses, stores, and protects information — aligned accurately with the features implemented in this application."
      updatedAt={UPDATED}
      isLegal
    >
      <div className="rounded-2xl border border-leaf-mid/30 bg-leaf-soft p-5 text-base text-leaf-dark">
        <strong>Note on legal review:</strong> This policy is a practical initial draft designed to accurately describe current platform behavior and support review against the <strong>Nigeria Data Protection Act (NDPA)</strong>. It is not a legal compliance certification.
      </div>

      <Section title="1. Information We Collect">
        <p>FarmIQ collects only the information needed to deliver crop reporting, weather lookups, case tracking, and support:</p>
        <ul className="list-disc space-y-1 pl-6">
          <li><strong>Account information:</strong> Full name, email address, optional phone number, preferred language, farming experience, role, and a securely hashed password (via bcrypt).</li>
          <li><strong>Farm profile details:</strong> Farm name, general location, crops grown, optional farm type, and optional farm size in hectares.</li>
          <li><strong>Farm location information:</strong> State, LGA, community, or farm location text you provide. Exact GPS latitude and longitude are collected only if you explicitly choose to share them.</li>
          <li><strong>Uploaded photographs and videos:</strong> Crop photos (JPG, PNG, WebP, HEIC) and short videos (MP4, MOV, WebM, 3GP) you attach to a crop report or progress update, plus file metadata (type, size, video duration).</li>
          <li><strong>AI conversations and reports:</strong> Crop descriptions, follow-up answers, progress updates, reminders, escalation reasons, retrieved knowledge sources, weather snapshots, and AI-generated assessments saved as farm cases.</li>
          <li><strong>Contact form submissions:</strong> Name, email address, subject, and message submitted through the Contact Us page.</li>
        </ul>
      </Section>

      <Section title="2. How We Use Information">
        <ul className="list-disc space-y-1 pl-6">
          <li>To authenticate your account and protect access to your private farm records and media.</li>
          <li>To analyze your crop reports and attached photos or extracted video frames with AI guidance tools.</li>
          <li>To retrieve relevant agricultural knowledge and fetch live local weather forecasts for your location.</li>
          <li>To save case history, schedule follow-up reminders, track progress updates, and flag serious or uncertain cases for extension officer review.</li>
          <li>To respond to inquiries submitted through the Contact Us form.</li>
        </ul>
      </Section>

      <Section title="3. Data Storage and Security">
        <ul className="list-disc space-y-1 pl-6">
          <li>Passwords are stored using salted bcrypt hashes — never in plain text.</li>
          <li>Password-reset tokens are stored only as SHA-256 hashes and expire after 30 minutes.</li>
          <li>Account, farm, case, reminder, media metadata, and contact records are stored in a PostgreSQL database accessed via Prisma.</li>
          <li>Private media files are restricted to the owning user and served using authentication checks or short-lived HMAC-signed links (15 minutes).</li>
          <li>No online system can guarantee absolute security, so we encourage using a strong unique password and keeping your device secure.</li>
        </ul>
      </Section>

      <Section title="4. Third-Party Service Providers">
        <p>To operate core features, FarmIQ sends only the data necessary to these external providers:</p>
        <ul className="list-disc space-y-1 pl-6">
          <li><strong>Google Gemini API (@google/genai):</strong> Receives crop report text, follow-up messages, and submitted photos or extracted video frames to generate symptom assessments and recommendations.</li>
          <li><strong>Open-Meteo:</strong> Receives location text or optional GPS coordinates to look up local weather forecasts.</li>
          <li><strong>Vercel &amp; PostgreSQL hosting:</strong> Host the web frontend, API server, and database infrastructure.</li>
        </ul>
        <p>We do not sell personal data or share it with third-party advertising networks.</p>
      </Section>

      <Section title="5. Data Retention">
        <ul className="list-disc space-y-1 pl-6">
          <li>Account, farm, and case records remain stored while your account is active so you can review past assessments and follow-up progress.</li>
          <li>In local/persistent server environments, unattached media uploads older than 24 hours are cleaned up automatically. In serverless environments, temporary uploaded files reside in ephemeral storage.</li>
          <li>Contact messages are retained as needed to review and respond to your inquiry.</li>
        </ul>
      </Section>

      <Section title="6. Your Privacy Rights">
        <p>Subject to applicable Nigerian data protection law (including the NDPA), you may request:</p>
        <ul className="list-disc space-y-1 pl-6">
          <li>Access to the personal information stored about your account.</li>
          <li>Correction of inaccurate account or farm profile details (also editable directly in your Profile page).</li>
          <li>Deletion of your account, reports, or contact inquiries, where legally permissible.</li>
          <li>Clarification on how your data is processed.</li>
        </ul>
      </Section>

      <Section title="7. Contact Information">
        <p>
          To exercise your privacy rights or ask questions about this policy, submit a request through our{" "}
          <Link href="/contact" className="font-bold text-leaf underline">Contact Us</Link> page.
        </p>
      </Section>
    </SiteShell>
  );
}
