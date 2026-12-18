"use client";
import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { api, setToken } from "@/lib/api";
import { AuthLayout, ErrorNote } from "@/components/ui";
import ProfileFields, { emptyProfile, profilePayload, ProfileForm } from "@/components/ProfileFields";
import { useLanguage } from "@/lib/i18n";

export default function Register() {
  const router = useRouter();
  const { language } = useLanguage();
  const [f, setF] = useState<ProfileForm>({ ...emptyProfile, language });
  const [email, setEmail] = useState(""); const [password, setPassword] = useState("");
  const [err, setErr] = useState(""); const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault(); setErr("");
    if (!f.crops.trim()) return setErr("Pick at least one crop.");
    setBusy(true);
    try { const { token } = await api("/api/auth/register", { body: { ...profilePayload(f), email, password } }); setToken(token); router.push("/dashboard"); }
    catch (e: any) { setErr(e.message); } finally { setBusy(false); }
  }
  return (
    <AuthLayout title="Create your farmer account" subtitle="We only ask for what we need to give you useful advice.">
      <form onSubmit={submit} className="space-y-4">
        <ProfileFields f={f} setF={setF} />
        <div><label className="label" htmlFor="email">Email</label><input id="email" type="email" autoComplete="email" className="field" required value={email} onChange={(e) => setEmail(e.target.value)} /></div>
        <div><label className="label" htmlFor="pw">Password (8+ characters)</label><input id="pw" type="password" minLength={8} autoComplete="new-password" className="field" required value={password} onChange={(e) => setPassword(e.target.value)} /></div>
        {err && <ErrorNote>{err}</ErrorNote>}
        <button className="btn w-full" disabled={busy}>{busy ? "Please wait..." : "Create account"}</button>
        <p className="text-base text-muted">Already registered? <Link className="font-bold text-leaf underline" href="/login">Log in</Link></p>
      </form>
    </AuthLayout>
  );
}
