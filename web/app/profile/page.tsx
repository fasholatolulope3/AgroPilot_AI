"use client";
import { useEffect, useState } from "react";
import Shell from "@/components/Shell";
import { api } from "@/lib/api";
import { ErrorNote } from "@/components/ui";
import ProfileFields, { emptyProfile, profilePayload } from "@/components/ProfileFields";
import { useLanguage } from "@/lib/i18n";

export default function Profile() {
  const { setLanguage } = useLanguage();
  const [f, setF] = useState(emptyProfile); const [email, setEmail] = useState("");
  const [loaded, setLoaded] = useState(false); const [err, setErr] = useState(""); const [saved, setSaved] = useState(false); const [busy, setBusy] = useState(false);
  useEffect(() => {
    api("/api/me").then((m) => {
      const farm = m.farms?.[0];
      setEmail(m.email);
      setF({ name: m.name, phone: m.phone ?? "", language: m.language ?? "English", experience: m.experience ?? "",
        farmName: farm?.name ?? "", location: farm?.location ?? "", crops: farm?.crops ?? "", farmType: farm?.farmType ?? "Smallholder", sizeHectares: farm?.sizeHectares ? String(farm.sizeHectares) : "" });
      if (m.language) setLanguage(m.language);
      setLoaded(true);
    }).catch((e) => setErr(e.message));
  }, []);
  async function save(e: React.FormEvent) {
    e.preventDefault(); setErr(""); setSaved(false);
    if (!f.crops.trim()) return setErr("Pick at least one crop.");
    setBusy(true);
    try { await api("/api/me", { method: "PUT", body: profilePayload(f) }); setSaved(true); }
    catch (e: any) { setErr(e.message); } finally { setBusy(false); }
  }
  return (
    <Shell>
      <h1 className="text-3xl font-bold text-leaf">Your profile</h1>
      <p className="text-muted">{email}</p>
      {loaded && (
        <form onSubmit={save} className="panel mt-4 max-w-xl space-y-4">
          <ProfileFields f={f} setF={setF} />
          {err && <ErrorNote>{err}</ErrorNote>}
          {saved && <p role="status" className="rounded-lg bg-green-50 p-3 font-bold text-green-900">Profile saved.</p>}
          <button className="btn w-full" disabled={busy}>{busy ? "Saving..." : "Save profile"}</button>
        </form>
      )}
      {!loaded && err && <ErrorNote>{err}</ErrorNote>}
    </Shell>
  );
}
