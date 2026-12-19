"use client";

import Link from "next/link";
import { Logo } from "@/components/ui";
import Footer from "@/components/Footer";
import { LanguageSelector, useLanguage } from "@/lib/i18n";

export default function SiteShell({
  title,
  subtitle,
  updatedAt,
  isLegal = false,
  children,
}: {
  title: string;
  subtitle?: string;
  updatedAt?: string;
  isLegal?: boolean;
  children: React.ReactNode;
}) {
  const { language, t } = useLanguage();
  return (
    <div className="flex min-h-screen flex-col bg-paper">
      <header className="bg-leaf text-white">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-4">
          <Link href="/" className="rounded focus-visible:outline-leaf-lime">
            <Logo light />
          </Link>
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
      </header>

      <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-10">
        <Link href="/" className="inline-block text-base font-bold text-leaf hover:underline">
          ← {t("legal.backHome")}
        </Link>
        <h1 className="mt-4 text-3xl font-bold text-leaf md:text-4xl">{title}</h1>
        {subtitle && <p className="mt-2 text-lg text-muted">{subtitle}</p>}
        {updatedAt && (
          <p className="mt-2 text-sm text-muted">Last updated: {updatedAt}</p>
        )}
        {isLegal && language !== "English" && (
          <p className="mt-4 rounded-xl border border-leaf-mid/30 bg-leaf-soft px-4 py-3 text-base text-leaf-dark">
            {t("legal.englishNote")}
          </p>
        )}
        <div className="mt-8 space-y-6">{children}</div>
      </main>

      <Footer />
    </div>
  );
}
