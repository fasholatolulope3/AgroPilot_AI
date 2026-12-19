"use client";

import Link from "next/link";
import { Logo } from "@/components/ui";
import { useLanguage } from "@/lib/i18n";
import { SITE_CONFIG, activeSocials, hasAnyContactDetail, type SocialKey } from "@/lib/siteConfig";

function SocialIcon({ name }: { name: SocialKey }) {
  if (name === "facebook") {
    return (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M13.5 21v-8h2.7l.4-3h-3.1V8.1c0-.9.3-1.5 1.5-1.5h1.7V3.9c-.3 0-1.3-.1-2.5-.1-2.5 0-4.2 1.5-4.2 4.3V10H7.3v3H10v8h3.5Z" />
      </svg>
    );
  }
  if (name === "instagram") {
    return (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
        <rect x="3" y="3" width="18" height="18" rx="5" />
        <circle cx="12" cy="12" r="4" />
        <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
      </svg>
    );
  }
  if (name === "linkedin") {
    return (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M6.9 8.8H4V19h2.9V8.8ZM5.5 4.2a1.7 1.7 0 1 0 0 3.4 1.7 1.7 0 0 0 0-3.4ZM20 13.1c0-3-1.6-4.5-3.8-4.5-1.7 0-2.5.9-2.9 1.6V8.8h-2.9c0 .8 0 10.2 0 10.2h2.9v-5.7c0-.3 0-.6.1-.8.2-.6.8-1.2 1.7-1.2 1.2 0 1.7.9 1.7 2.2V19H20v-5.9Z" />
      </svg>
    );
  }
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M18.9 4h2.7l-5.9 6.7L22.6 20h-5.4l-4.2-5.6L8.2 20H5.5l6.3-7.2L5.2 4h5.5l3.8 5.1L18.9 4Zm-.9 14.4h1.5L9.9 5.5H8.3l9.7 12.9Z" />
    </svg>
  );
}

const linkCls =
  "inline-block rounded py-1 text-base text-white/85 transition hover:text-leaf-lime hover:underline focus-visible:outline-leaf-lime";

export default function Footer() {
  const { t } = useLanguage();
  const year = new Date().getFullYear();
  const socials = activeSocials();
  const hasContact = hasAnyContactDetail();

  return (
    <footer className="bg-leaf-dark text-white">
      <div className="mx-auto max-w-6xl px-4 py-12">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-12">
          {/* Brand Information */}
          <div className="lg:col-span-4">
            <Link href="/" className="inline-block rounded focus-visible:outline-leaf-lime">
              <Logo light />
            </Link>
            <p className="mt-4 max-w-sm text-base leading-relaxed text-white/85">
              {SITE_CONFIG.description}
            </p>
            <p className="mt-3 text-sm font-bold text-leaf-lime">{SITE_CONFIG.tagline}</p>

            {/* Social Media — only active links rendered when official URLs are configured */}
            <div className="mt-6">
              <p className="text-sm font-bold uppercase tracking-wide text-white/70">
                {t("footer.social")}
              </p>
              {socials.length > 0 ? (
                <div className="mt-3 flex flex-wrap gap-2">
                  {socials.map((s) => (
                    <a
                      key={s.key}
                      href={s.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={s.label}
                      className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-white/25 text-white transition hover:border-leaf-lime hover:bg-white/10 hover:text-leaf-lime focus-visible:outline-leaf-lime"
                    >
                      <SocialIcon name={s.key} />
                    </a>
                  ))}
                </div>
              ) : (
                <div className="mt-3 flex flex-wrap items-center gap-2">
                  {SITE_CONFIG.socials.map((s) => (
                    <span
                      key={s.key}
                      title={`${s.label} (coming soon)`}
                      aria-label={`${s.label} not yet configured`}
                      className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-white/15 text-white/35"
                    >
                      <SocialIcon name={s.key} />
                    </span>
                  ))}
                  <span className="text-sm text-white/60">Official channels coming soon</span>
                </div>
              )}
            </div>
          </div>

          {/* Quick Links */}
          <nav aria-label={t("footer.quickLinks")} className="lg:col-span-2">
            <h2 className="text-base font-bold text-white">{t("footer.quickLinks")}</h2>
            <ul className="mt-3 space-y-1.5">
              <li><Link href="/" className={linkCls}>{t("footer.home")}</Link></li>
              <li><Link href="/#about" className={linkCls}>{t("footer.about")}</Link></li>
              <li><Link href="/#features" className={linkCls}>{t("footer.features")}</Link></li>
              <li><Link href="/#how-it-works" className={linkCls}>{t("footer.how")}</Link></li>
              <li><Link href="/report" className={linkCls}>{t("footer.assistant")}</Link></li>
              <li><Link href="/report" className={linkCls}>{t("footer.diagnosis")}</Link></li>
              <li><Link href="/dashboard" className={linkCls}>{t("footer.weatherIntel")}</Link></li>
              <li><Link href="/pricing" className={linkCls}>{t("footer.pricing")}</Link></li>
              <li><Link href="/contact" className={linkCls}>{t("footer.contactUs")}</Link></li>
            </ul>
          </nav>

          {/* Agricultural Resources */}
          <nav aria-label={t("footer.resources")} className="lg:col-span-2">
            <h2 className="text-base font-bold text-white">{t("footer.resources")}</h2>
            <ul className="mt-3 space-y-1.5">
              <li><Link href="/resources#diseases" className={linkCls}>{t("footer.diseases")}</Link></li>
              <li><Link href="/resources#guides" className={linkCls}>{t("footer.guides")}</Link></li>
              <li><Link href="/resources#weather" className={linkCls}>{t("footer.weatherUpdates")}</Link></li>
              <li><Link href="/resources" className={linkCls}>{t("footer.knowledge")}</Link></li>
              <li><Link href="/contact" className={linkCls}>{t("footer.support")}</Link></li>
            </ul>
          </nav>

          {/* Legal Information */}
          <nav aria-label={t("footer.legal")} className="lg:col-span-2">
            <h2 className="text-base font-bold text-white">{t("footer.legal")}</h2>
            <ul className="mt-3 space-y-1.5">
              <li><Link href="/terms" className={linkCls}>{t("footer.terms")}</Link></li>
              <li><Link href="/privacy" className={linkCls}>{t("footer.privacy")}</Link></li>
              <li><Link href="/cookies" className={linkCls}>{t("footer.cookies")}</Link></li>
              <li><Link href="/disclaimer" className={linkCls}>{t("footer.disclaimer")}</Link></li>
            </ul>
          </nav>

          {/* Contact Us */}
          <div className="lg:col-span-2">
            <h2 className="text-base font-bold text-white">{t("footer.contact")}</h2>
            <div className="mt-3 space-y-2 text-base text-white/85">
              {SITE_CONFIG.contact.email && (
                <p>
                  <a href={`mailto:${SITE_CONFIG.contact.email}`} className={`${linkCls} break-all`}>
                    {SITE_CONFIG.contact.email}
                  </a>
                </p>
              )}
              {SITE_CONFIG.contact.phone && (
                <p>
                  <a href={`tel:${SITE_CONFIG.contact.phone}`} className={linkCls}>
                    {SITE_CONFIG.contact.phone}
                  </a>
                </p>
              )}
              {SITE_CONFIG.contact.address && (
                <p className="text-white/80">{SITE_CONFIG.contact.address}</p>
              )}
              {!hasContact && (
                <p className="text-sm text-white/70">
                  Direct email and phone details are not published yet. Reach us through our contact form.
                </p>
              )}
              <Link
                href="/contact"
                className="mt-2 inline-flex min-h-[42px] items-center justify-center rounded-xl bg-leaf-lime px-4 text-sm font-bold text-leaf-dark transition hover:brightness-95 focus-visible:outline-white"
              >
                {t("footer.contactUs")}
              </Link>
            </div>
          </div>
        </div>

        {/* Bottom Legal & Copyright Bar */}
        <div className="mt-10 border-t border-white/15 pt-6">
          <p className="text-sm text-white/70">{t("footer.notice")}</p>
          <div className="mt-4 flex flex-col gap-3 text-sm text-white/80 sm:flex-row sm:items-center sm:justify-between">
            <p>© {year} FarmIQ. {t("footer.rights")}</p>
            <div className="flex flex-wrap gap-x-5 gap-y-2">
              <Link href="/terms" className="hover:text-leaf-lime hover:underline">{t("footer.terms")}</Link>
              <Link href="/privacy" className="hover:text-leaf-lime hover:underline">{t("footer.privacy")}</Link>
              <Link href="/cookies" className="hover:text-leaf-lime hover:underline">{t("footer.cookies")}</Link>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
