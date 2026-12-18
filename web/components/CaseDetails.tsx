"use client";

// Read-only sections of a saved case. Everything shown comes from the database.
// Weather and cost only render when real data was saved; otherwise a clear "not available" message.

export function WeatherSection({ w }: { w: any }) {
  return (
    <section className="panel"><h2 className="text-xl font-bold text-leaf">Weather</h2>
      {w ? (<>
        <p className="text-base text-muted">{w.place} · from {w.source}, checked {new Date(w.fetchedAt).toLocaleString()}</p>
        {w.warnings?.length > 0 && <ul className="mt-2 space-y-1 rounded-lg bg-amber-50 p-3 text-base text-amber-900">{w.warnings.map((x: string, i: number) => <li key={i}>⚠ {x}</li>)}</ul>}
        <div className="mt-2 overflow-x-auto"><table className="w-full text-left text-base"><thead><tr><th className="pr-3">Day</th><th className="pr-3">Rain (mm)</th><th className="pr-3">Rain chance</th><th>Temp (°C)</th></tr></thead>
          <tbody>{w.days.map((d: any) => <tr key={d.date}><td className="pr-3">{new Date(d.date).toLocaleDateString(undefined, { weekday: "short", day: "numeric" })}</td><td className="pr-3">{d.rainMm}</td><td className="pr-3">{d.rainChancePct}%</td><td>{d.minC} to {d.maxC}</td></tr>)}</tbody></table></div>
        <p className="mt-2 text-sm text-muted">A forecast is a guide, not a guarantee.</p>
      </>) : <p>Weather could not be checked for this case.</p>}
    </section>
  );
}

export function CostSection({ cost }: { cost: any }) {
  return (
    <section className="panel"><h2 className="text-xl font-bold text-leaf">Estimated cost</h2>
      {cost?.lines?.length ? (
        <div className="mt-2 overflow-x-auto"><table className="w-full text-left text-base"><thead><tr><th className="pr-3">Item</th><th className="pr-3">Qty</th><th className="pr-3">Unit price</th><th className="pr-3">Total</th><th>Source</th></tr></thead>
          <tbody>{cost.lines.map((l: any, i: number) => <tr key={i}><td className="pr-3">{l.item}</td><td className="pr-3">{l.quantity} {l.unit}</td><td className="pr-3">₦{l.unitPriceNGN}</td><td className="pr-3">₦{l.totalNGN}</td><td className="text-muted">{l.priceSource}, {l.priceDate}</td></tr>)}</tbody></table></div>
      ) : <p>No verified local prices are available, so a cost cannot be estimated.</p>}
      {cost?.unverified?.length > 0 && <p className="mt-1 text-base text-muted">No verified price for: {cost.unverified.join(", ")}.</p>}
    </section>
  );
}

export function SourcesSection({ sources }: { sources: any[] }) {
  return (
    <section className="panel"><h2 className="text-xl font-bold text-leaf">Sources</h2>
      {sources.length ? <ul className="mt-2 space-y-1">{sources.map((s) => <li key={s.id}>{s.title} — {s.source}{s.status.includes("unverified") && <span className="text-base text-amber-900"> (starter summary, not yet checked against the original)</span>}</li>)}</ul> : <p>No sources were cited.</p>}
    </section>
  );
}
