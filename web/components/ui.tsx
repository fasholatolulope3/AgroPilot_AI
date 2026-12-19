import Link from "next/link";

export const TAGLINE = "Smarter Farming. Better Decisions. Stronger Harvests.";

export function Logo({ light = false }: { light?: boolean }) {
  const bg = light ? "#C7E78B" : "#174C35";
  const stem = light ? "#174C35" : "#C7E78B";
  const leafMain = light ? "#174C35" : "#C7E78B";
  const leafAccent = light ? "#2E8B57" : "#2E8B57";
  const node = light ? "#FFFFFF" : "#FFFFFF";
  return (
    <span className={`inline-flex items-center gap-2.5 text-xl font-bold tracking-tight ${light ? "text-white" : "text-leaf"}`}>
      <svg width="32" height="32" viewBox="0 0 64 64" aria-hidden="true" className="shrink-0">
        <rect width="64" height="64" rx="16" fill={bg} />
        <path d="M32 50V26" stroke={stem} strokeWidth="4" strokeLinecap="round" />
        <path d="M32 28c0-10 6.5-16 17-16 0 10.5-6 16-17 16Z" fill={leafMain} />
        <path d="M32 37c0-8.5-5.5-13.5-15-13.5 0 8.5 5 13.5 15 13.5Z" fill={leafAccent} />
        <circle cx="32" cy="24" r="3.5" fill={node} />
        <path d="M46 43l2 4 4 2-4 2-2 4-2-4-4-2 4-2 2-4Z" fill={stem} />
      </svg>
      <span>
        Farm<span className={light ? "text-leaf-lime" : "text-leaf-mid"}>IQ</span>
      </span>
    </span>
  );
}

// Centered card layout used by login / register / password pages.
export function AuthLayout({ title, subtitle, children }: { title: string; subtitle?: string; children: React.ReactNode }) {
  return (
    <main className="mx-auto max-w-lg px-4 py-8">
      <Link href="/"><Logo /></Link>
      <h1 className="mt-6 text-3xl font-bold text-leaf">{title}</h1>
      {subtitle && <p className="mt-1 text-muted">{subtitle}</p>}
      <div className="panel mt-5">{children}</div>
    </main>
  );
}

const STATUS: Record<string, { label: string; cls: string }> = {
  ACTIVE: { label: "Active", cls: "bg-sky-100 text-sky-900" },
  IMPROVING: { label: "Improving", cls: "bg-green-100 text-green-900" },
  UNRESOLVED: { label: "Unresolved", cls: "bg-amber-100 text-amber-900" },
  ESCALATED: { label: "Sent to expert", cls: "bg-red-100 text-red-900" },
  RESOLVED: { label: "Resolved", cls: "bg-stone-200 text-stone-800" },
};
export const StatusBadge = ({ status }: { status: string }) => {
  const s = STATUS[status] ?? STATUS.ACTIVE;
  return <span className={`chip ${s.cls}`}>{s.label}</span>;
};

const SEV: Record<string, string> = { low: "bg-green-100 text-green-900", medium: "bg-amber-100 text-amber-900", high: "bg-red-100 text-red-900" };
export const SeverityBadge = ({ severity }: { severity: string }) => <span className={`chip ${SEV[severity] ?? SEV.low}`}>{severity} concern</span>;

export const Stat = ({ label, value, tone = "" }: { label: string; value: number | string; tone?: string }) => (
  <div className={`panel ${tone}`}><p className="text-3xl font-bold text-leaf">{value}</p><p className="text-base text-muted">{label}</p></div>
);

export const Empty = ({ children }: { children: React.ReactNode }) => (
  <div className="panel border-dashed text-center text-muted">{children}</div>
);

export const ErrorNote = ({ children }: { children: React.ReactNode }) => (
  <p role="alert" className="rounded-lg bg-red-50 p-3 font-bold text-red-800">{children}</p>
);

export const OUTCOME_LABEL: Record<string, string> = { IMPROVED: "Improved", NOT_IMPROVED: "Not improved", WORSE: "Getting worse", RESOLVED: "Solved" };
