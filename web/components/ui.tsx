import Link from "next/link";

export const TAGLINE = "From Crop Problems to Smarter Farming Decisions.";

export function Logo({ light = false }: { light?: boolean }) {
  return (
    <span className={`inline-flex items-center gap-2 text-xl font-bold ${light ? "text-white" : "text-leaf"}`}>
      <svg width="28" height="28" viewBox="0 0 32 32" aria-hidden="true">
        <circle cx="16" cy="16" r="16" fill="#C7E78B" />
        <path d="M16 26V14M16 14c0-5 3-8 8-8 0 5-3 8-8 8ZM16 18c0-4-2.5-6.5-7-6.5 0 4 2.5 6.5 7 6.5Z" stroke="#174C35" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      AgroPilot AI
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
