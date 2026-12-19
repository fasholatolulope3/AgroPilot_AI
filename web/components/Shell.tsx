"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { api, getToken, clearToken } from "@/lib/api";
import { Logo } from "@/components/ui";
import { LanguageSelector, useLanguage } from "@/lib/i18n";

const NAV = [
  { href: "/dashboard", label: "Dashboard" },
  { href: "/report", label: "Report problem" },
  { href: "/cases", label: "My cases" },
  { href: "/dashboard/subscription", label: "Subscription" },
  { href: "/profile", label: "Profile" },
];

export default function Shell({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const path = usePathname();
  const [ready, setReady] = useState(false);
  const [due, setDue] = useState(0);
  const { t } = useLanguage();
  useEffect(() => { if (!getToken()) router.replace("/login"); else setReady(true); }, [router]);
  // In-app notification badge: reminders that are due now, straight from the database.
  useEffect(() => {
    if (!ready) return;
    api("/api/reminders").then((r: any[]) => setDue(r.filter((x) => new Date(x.dueAt) <= new Date()).length)).catch(() => {});
  }, [ready, path]);
  if (!ready) return null;
  return (
    <div className="min-h-screen">
      <header className="border-b border-stone-200 bg-white">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-2 px-4 py-3">
          <Link href="/dashboard"><Logo /></Link>
          <nav className="order-3 flex w-full gap-1 overflow-x-auto md:order-none md:w-auto" aria-label="Main">
            {NAV.map((n) => {
              const on =
                n.href === "/dashboard"
                  ? path === "/dashboard"
                  : path === n.href || path.startsWith(n.href + "/");
              const label =
                n.href === "/dashboard"
                  ? t("nav.dashboard")
                  : n.href === "/report"
                    ? t("nav.report")
                    : n.href === "/cases"
                      ? t("nav.cases")
                      : n.href === "/dashboard/subscription"
                        ? t("nav.subscription")
                        : t("nav.profile");
              return (
                <Link key={n.href} href={n.href} aria-current={on ? "page" : undefined}
                  className={`relative whitespace-nowrap rounded-lg px-3 py-2 font-bold ${on ? "bg-leaf-soft text-leaf" : "text-muted hover:text-leaf"}`}>
                  {label}
                  {n.href === "/dashboard" && due > 0 && <span className="ml-1 rounded-full bg-amber-500 px-2 text-sm text-white" aria-label={`${due} reminders due`}>{due}</span>}
                </Link>
              );
            })}
          </nav>
          <div className="flex items-center gap-1"><LanguageSelector /><button className="min-h-[44px] px-2 font-bold text-leaf underline" onClick={() => { clearToken(); router.replace("/"); }}>{t("nav.logout")}</button></div>
        </div>
      </header>
      <div className="mx-auto max-w-5xl px-4 pb-16 pt-6">
        {children}
        <p className="mt-10 text-base text-muted">FarmIQ supports farmers but does not replace a qualified agricultural expert. Advice can be wrong; when unsure, ask your extension officer.</p>
      </div>
    </div>
  );
}
