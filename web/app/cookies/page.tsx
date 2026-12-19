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

export default function CookiesPage() {
  const { t } = useLanguage();
  return (
    <SiteShell
      title={t("footer.cookies")}
      subtitle="Clear, accurate information about browser storage and cookies used by FarmIQ."
      updatedAt={UPDATED}
      isLegal
    >
      <Section title="1. What Cookies and Browser Storage Are">
        <p>
          Cookies are small text files stored by a website in your browser. Modern web applications also use browser storage (such as <code>localStorage</code>) to remember essential settings directly on your device.
        </p>
      </Section>

      <Section title="2. Essential Cookies and Local Storage">
        <p>
          FarmIQ does <strong>not</strong> set custom HTTP tracking cookies. Instead, it uses only two strictly essential <code>localStorage</code> entries required for core functionality:
        </p>
        <div className="overflow-x-auto">
          <table className="mt-2 w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-stone-300 text-leaf">
                <th className="py-2 pr-4 font-bold">Key</th>
                <th className="py-2 pr-4 font-bold">Storage</th>
                <th className="py-2 pr-4 font-bold">Purpose</th>
                <th className="py-2 font-bold">Duration</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-200">
              <tr>
                <td className="py-2 pr-4 font-mono">ap_token</td>
                <td className="py-2 pr-4">localStorage</td>
                <td className="py-2 pr-4">Stores your login token so you remain signed in while viewing your dashboard, reports, and cases.</td>
                <td className="py-2">Cleared on logout; token expires after 7 days.</td>
              </tr>
              <tr>
                <td className="py-2 pr-4 font-mono">agropilot_language</td>
                <td className="py-2 pr-4">localStorage</td>
                <td className="py-2 pr-4">Remembers your chosen display language (English, Yoruba, Hausa, Igbo, or Nigerian Pidgin).</td>
                <td className="py-2">Until cleared in your browser.</td>
              </tr>
            </tbody>
          </table>
        </div>
      </Section>

      <Section title="3. Authentication and Session Handling">
        <p>
          When you log in, the API issues a signed JSON Web Token (JWT) stored in <code>ap_token</code> and sent in the <code>Authorization</code> header with authenticated API requests. Logging out immediately removes this token from your browser.
        </p>
        <p>
          Our hosting provider (Vercel) may automatically process standard technical network headers or strictly necessary security cookies to deliver and protect the website.
        </p>
      </Section>

      <Section title="4. Analytics and Advertising Cookies">
        <p>
          FarmIQ does <strong>not</strong> currently use third-party analytics cookies, tracking pixels, behavioral profiling, or advertising cookies. If optional analytics or cookies are introduced in the future, this policy will be updated clearly before they are enabled.
        </p>
      </Section>

      <Section title="5. How to Manage Browser Storage and Cookies">
        <p>
          You can clear cookies and site storage anytime through your browser&apos;s Privacy or Site Data settings. Note that clearing <code>ap_token</code> will sign you out, and clearing <code>agropilot_language</code> will reset your display language to English.
        </p>
      </Section>

      <Section title="6. Questions">
        <p>
          If you have questions about how FarmIQ stores data in your browser, please reach out via our{" "}
          <Link href="/contact" className="font-bold text-leaf underline">Contact Us</Link> page.
        </p>
      </Section>
    </SiteShell>
  );
}
