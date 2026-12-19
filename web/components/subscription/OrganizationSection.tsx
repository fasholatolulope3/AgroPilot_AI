import Link from "next/link";
import { ORGANIZATION_CAPABILITIES } from "@/lib/subscriptions";

export default function OrganizationSection() {
  return (
    <section
      id="organizations"
      className="rounded-3xl border border-leaf-mid/25 bg-leaf-soft p-6 md:p-8"
    >
      <div className="grid gap-6 md:grid-cols-3 md:items-center">
        <div className="space-y-3 md:col-span-2">
          <span className="chip bg-white text-leaf">Coming Soon</span>
          <h2 className="text-2xl font-bold text-leaf md:text-3xl">
            FarmIQ for Organizations
          </h2>
          <p className="text-base leading-relaxed text-ink">
            Empower agricultural cooperatives, NGOs and farming organizations with intelligent agricultural support for their members.
          </p>
          <ul className="grid gap-2 pt-2 text-sm text-ink sm:grid-cols-2">
            {ORGANIZATION_CAPABILITIES.map((cap) => (
              <li key={cap} className="flex items-start gap-2">
                <span className="mt-0.5 font-bold text-leaf-mid" aria-hidden="true">✓</span>
                <span>{cap}</span>
              </li>
            ))}
          </ul>
        </div>
        <div className="rounded-2xl border border-stone-200 bg-white p-5 text-center shadow-card">
          <p className="text-sm font-bold uppercase tracking-wide text-muted">
            Cooperatives &amp; NGOs
          </p>
          <p className="mt-2 text-2xl font-bold text-leaf">Custom pricing</p>
          <p className="mt-1 text-sm text-muted">Tailored to group size and reporting needs.</p>
          <Link href="/contact" className="btn mt-4 w-full text-base">
            Contact Sales
          </Link>
          <p className="mt-2 text-xs text-muted">Presentation preview only.</p>
        </div>
      </div>
    </section>
  );
}
