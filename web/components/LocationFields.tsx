"use client";
import { useState } from "react";
import { LGAS, STATES } from "@/lib/ng";

export type Loc = { state: string; lga: string; community: string; latitude?: number; longitude?: number };

// State, LGA and community. GPS is optional: nothing is requested until the farmer taps the button.
export default function LocationFields({ v, onChange }: { v: Loc; onChange: (v: Loc) => void }) {
  const [gps, setGps] = useState<"idle" | "busy" | "ok" | "denied" | "unavailable">("idle");
  const lgas = LGAS[v.state];
  const set = (k: keyof Loc) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => onChange({ ...v, [k]: e.target.value, ...(k === "state" ? { lga: "" } : {}) });

  function useGps() {
    if (!("geolocation" in navigator)) return setGps("unavailable");
    setGps("busy");
    navigator.geolocation.getCurrentPosition(
      (p) => { onChange({ ...v, latitude: Number(p.coords.latitude.toFixed(4)), longitude: Number(p.coords.longitude.toFixed(4)) }); setGps("ok"); },
      (e) => setGps(e.code === e.PERMISSION_DENIED ? "denied" : "unavailable"),
      { enableHighAccuracy: false, timeout: 12000, maximumAge: 600000 },
    );
  }
  const hasGps = v.latitude != null && v.longitude != null;

  return (
    <div className="space-y-4">
      <div><label className="label" htmlFor="state">State</label>
        <select id="state" className="field" value={v.state} onChange={set("state")} required>
          <option value="">Choose your state</option>{STATES.map((s) => <option key={s}>{s}</option>)}
        </select></div>
      <div><label className="label" htmlFor="lga">Local Government Area (LGA)</label>
        {lgas ? (
          <select id="lga" className="field" value={v.lga} onChange={set("lga")}><option value="">Choose your LGA (optional)</option>{lgas.map((l) => <option key={l}>{l}</option>)}</select>
        ) : (
          <input id="lga" className="field" value={v.lga} onChange={set("lga")} placeholder="Type your LGA (optional)" maxLength={60} />
        )}</div>
      <div><label className="label" htmlFor="community">Community or town</label>
        <input id="community" className="field" value={v.community} onChange={set("community")} placeholder="Example: Ilorin, Offa, Share" maxLength={80} autoComplete="address-level2" required /></div>

      <div className="rounded-xl bg-leaf-soft p-3">
        {hasGps ? (
          <p className="font-bold text-leaf">✓ Exact location added. <button type="button" className="min-h-[44px] underline" onClick={() => { onChange({ ...v, latitude: undefined, longitude: undefined }); setGps("idle"); }}>Remove</button></p>
        ) : (<>
          <button type="button" className="btn-ghost w-full bg-white" onClick={useGps} disabled={gps === "busy"}>{gps === "busy" ? "Finding your location…" : "📍 Use my current location (optional)"}</button>
          <p className="mt-1 text-base text-muted">Only used to get the weather for your farm. You do not have to share it.</p>
        </>)}
        {gps === "denied" && <p role="status" className="mt-1 text-base font-bold text-amber-900">Location permission was not given. That is fine: type your community above.</p>}
        {gps === "unavailable" && <p role="status" className="mt-1 text-base font-bold text-amber-900">Your location could not be found. Please type your community above.</p>}
      </div>
    </div>
  );
}
