"use client";
import { useEffect, useState } from "react";
import { api } from "@/lib/api";

// Live weather for the farm location. Shows a clear message when the weather service fails.
export default function WeatherCard() {
  const [w, setW] = useState<any>(null); const [err, setErr] = useState(""); const [loading, setLoading] = useState(true);
  const [location, setLocation] = useState("");
  const load = (place?: string) => {
    setLoading(true); setErr("");
    const query = place?.trim() ? `?location=${encodeURIComponent(place.trim())}` : "";
    api(`/api/weather${query}`).then((data) => { setW(data); if (!location && data.place) setLocation(data.place.replace(/, Nigeria$/, "")); }).catch((e) => setErr(e.message)).finally(() => setLoading(false));
  };
  useEffect(() => { load(); api("/api/me").then((me) => { const loc = me?.farms?.[0]?.location; if (loc) setLocation(loc); }).catch(() => {}); }, []);
  const condition = (code: number | null) => code == null ? "Conditions unavailable" : code === 0 ? "Clear" : code < 4 ? "Mostly clear" : code < 50 ? "Foggy" : code < 70 ? "Rain" : code < 80 ? "Rain or showers" : code < 99 ? "Snow or storm" : "Thunderstorm";
  return (
    <section className="panel" aria-live="polite">
      <h2 className="text-xl font-bold text-leaf">Weather on your farm</h2>
      <form className="mt-3 flex gap-2" onSubmit={(e) => { e.preventDefault(); if (location.trim()) load(location); }}>
        <label className="sr-only" htmlFor="weather-location">Farm location</label>
        <input id="weather-location" className="field min-w-0" value={location} onChange={(e) => setLocation(e.target.value)} placeholder="Town, LGA, state" />
        <button type="button" className="btn-ghost shrink-0 bg-white" onClick={() => location.trim() && load(location)}>Change</button>
      </form>
      {loading && <p className="mt-2 text-muted">Checking the weather...</p>}
      {err && <div role="alert" className="mt-2 rounded-lg bg-amber-50 p-3 text-base font-bold text-amber-900"><p>{err}</p><button type="button" className="mt-2 underline" onClick={() => load(location)}>Try again</button></div>}
      {w && (<>
        <p className="text-base text-muted">{w.place} · {w.source}, checked {new Date(w.fetchedAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}</p>
        {w.current && (
          <div className="mt-2">
            <p className="text-2xl font-bold">{w.current.tempC ?? "?"}°C <span className="text-base font-normal text-muted">{condition(w.current.weatherCode)}</span></p>
            <p className="text-base text-muted">Humidity {w.current.humidityPct ?? "?"}% · Rain now {w.current.rainMm ?? "?"} mm · Wind {w.current.windKmh ?? "?"} km/h</p>
          </div>
        )}
        <div className="mt-3 flex gap-2 overflow-x-auto pb-1">
          {w.days.slice(0, 5).map((d: any) => (
            <div key={d.date} className="min-w-[84px] rounded-xl bg-leaf-soft p-2 text-center text-base">
              <p className="font-bold">{new Date(d.date).toLocaleDateString(undefined, { weekday: "short" })}</p>
              <p>{d.maxC ?? "?"}°</p>
              <p className="text-muted">{d.rainMm ?? 0} mm</p>
            </div>
          ))}
        </div>
        {w.warnings.length > 0 && <ul className="mt-3 space-y-1 rounded-lg bg-amber-50 p-3 text-base text-amber-900">{w.warnings.map((x: string, i: number) => <li key={i}>⚠ {x}</li>)}</ul>}
        <p className="mt-2 text-sm text-muted">A forecast is a guide, not a guarantee.</p>
      </>)}
    </section>
  );
}
