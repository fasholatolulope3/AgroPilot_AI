"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import SiteShell from "@/components/SiteShell";
import { ErrorNote } from "@/components/ui";
import { api } from "@/lib/api";
import { useLanguage } from "@/lib/i18n";
import { SITE_CONFIG, activeSocials, hasAnyContactDetail } from "@/lib/siteConfig";

type Fields = { name: string; email: string; subject: string; message: string; website: string };
const INITIAL: Fields = { name: "", email: "", subject: "", message: "", website: "" };

export default function ContactPage() {
  const { t } = useLanguage();
  const [form, setForm] = useState<Fields>(INITIAL);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submittedId, setSubmittedId] = useState<string | null>(null);
  const startedAt = useRef<number>(Date.now());

  const socials = activeSocials();
  const hasContact = hasAnyContactDetail();

  function validate(): string | null {
    if (form.name.trim().length < 2) return "Please enter your full name (at least 2 characters).";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) return "Please enter a valid email address.";
    if (form.subject.trim().length < 3) return "Please enter a short subject (at least 3 characters).";
    if (form.message.trim().length < 10) return "Please write a message of at least 10 characters.";
    return null;
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    const problem = validate();
    if (problem) {
      setError(problem);
      return;
    }
    setBusy(true);
    try {
      const res = await api<{ ok: boolean; id: string }>("/api/contact", {
        body: {
          name: form.name.trim(),
          email: form.email.trim(),
          subject: form.subject.trim(),
          message: form.message.trim(),
          website: form.website,
          formStartedAt: startedAt.current,
        },
      });
      if (!res.ok) throw new Error("Your message could not be saved. Please try again.");
      setSubmittedId(res.id);
      setForm(INITIAL);
      startedAt.current = Date.now();
    } catch (err: any) {
      setError(err?.message || "Could not send your message right now. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <SiteShell title={t("contact.title")} subtitle={t("contact.subtitle")}>
      <div className="grid gap-6 md:grid-cols-5">
        <div className="panel md:col-span-3">
          {submittedId ? (
            <div role="status" className="space-y-4">
              <div className="rounded-xl border border-green-300 bg-green-50 p-4 text-green-950">
                <h2 className="text-xl font-bold">{t("contact.successTitle")}</h2>
                <p className="mt-1 text-base">{t("contact.successBody")}</p>
                <p className="mt-2 text-sm text-green-900">
                  Reference ID: <span className="font-mono font-bold">{submittedId}</span>
                </p>
              </div>
              <button
                type="button"
                className="btn-ghost"
                onClick={() => setSubmittedId(null)}
              >
                Send another message
              </button>
            </div>
          ) : (
            <form onSubmit={onSubmit} noValidate className="space-y-4">
              {error && <ErrorNote>{error}</ErrorNote>}

              {/* Honeypot anti-spam field (hidden from real users and screen readers) */}
              <div className="hidden" aria-hidden="true">
                <label htmlFor="contact-website">Website</label>
                <input
                  id="contact-website"
                  name="website"
                  type="text"
                  tabIndex={-1}
                  autoComplete="off"
                  value={form.website}
                  onChange={(e) => setForm({ ...form, website: e.target.value })}
                />
              </div>

              <div>
                <label htmlFor="contact-name" className="label">{t("contact.name")}</label>
                <input
                  id="contact-name"
                  type="text"
                  required
                  maxLength={100}
                  autoComplete="name"
                  className="field"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="e.g. Adebayo Okafor"
                />
              </div>

              <div>
                <label htmlFor="contact-email" className="label">{t("contact.email")}</label>
                <input
                  id="contact-email"
                  type="email"
                  required
                  maxLength={160}
                  autoComplete="email"
                  className="field"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  placeholder="you@example.com"
                />
              </div>

              <div>
                <label htmlFor="contact-subject" className="label">{t("contact.subject")}</label>
                <input
                  id="contact-subject"
                  type="text"
                  required
                  maxLength={150}
                  className="field"
                  value={form.subject}
                  onChange={(e) => setForm({ ...form, subject: e.target.value })}
                  placeholder="e.g. Question about my crop report"
                />
              </div>

              <div>
                <label htmlFor="contact-message" className="label">{t("contact.message")}</label>
                <textarea
                  id="contact-message"
                  required
                  rows={5}
                  maxLength={3000}
                  className="field"
                  value={form.message}
                  onChange={(e) => setForm({ ...form, message: e.target.value })}
                  placeholder="Write your question or feedback..."
                />
              </div>

              <button type="submit" disabled={busy} className="btn w-full sm:w-auto">
                {busy ? t("contact.sending") : t("contact.send")}
              </button>
            </form>
          )}
        </div>

        <aside className="space-y-4 md:col-span-2">
          <div className="panel space-y-3">
            <h2 className="text-xl font-bold text-leaf">Direct Contact</h2>
            {SITE_CONFIG.contact.email && (
              <p className="text-base">
                <span className="block text-sm font-bold text-muted">Email</span>
                <a href={`mailto:${SITE_CONFIG.contact.email}`} className="break-all font-bold text-leaf underline">
                  {SITE_CONFIG.contact.email}
                </a>
              </p>
            )}
            {SITE_CONFIG.contact.phone && (
              <p className="text-base">
                <span className="block text-sm font-bold text-muted">Phone</span>
                <a href={`tel:${SITE_CONFIG.contact.phone}`} className="font-bold text-leaf underline">
                  {SITE_CONFIG.contact.phone}
                </a>
              </p>
            )}
            {SITE_CONFIG.contact.address && (
              <p className="text-base">
                <span className="block text-sm font-bold text-muted">Address</span>
                <span className="text-ink">{SITE_CONFIG.contact.address}</span>
              </p>
            )}
            {!hasContact && (
              <p className="text-base text-muted">
                Official email, phone number, and office address are not yet configured. Use the form on this page to send your message directly to FarmIQ.
              </p>
            )}
          </div>

          {socials.length > 0 && (
            <div className="panel space-y-2">
              <h2 className="text-xl font-bold text-leaf">{t("footer.social")}</h2>
              <ul className="space-y-1">
                {socials.map((s) => (
                  <li key={s.key}>
                    <a
                      href={s.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-bold text-leaf underline"
                    >
                      {s.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className="panel space-y-2 bg-leaf-soft">
            <h2 className="text-lg font-bold text-leaf">Need crop help right now?</h2>
            <p className="text-base text-ink">
              For crop symptom checks, sign in and send a photo using the AI assistant, or browse starter disease summaries.
            </p>
            <div className="flex flex-wrap gap-2 pt-1">
              <Link href="/report" className="btn min-h-[44px] px-4 text-base">
                Report a problem
              </Link>
              <Link href="/resources" className="btn-ghost min-h-[44px] px-4 text-base">
                View resources
              </Link>
            </div>
          </div>
        </aside>
      </div>
    </SiteShell>
  );
}
