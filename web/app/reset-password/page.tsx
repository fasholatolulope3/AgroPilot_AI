"use client";
import Link from "next/link";
import { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import { api } from "@/lib/api";
import { AuthLayout, ErrorNote } from "@/components/ui";

function Form() {
  const token = useSearchParams().get("token") ?? "";
  const [pw, setPw] = useState(""); const [ok, setOk] = useState(false);
  const [err, setErr] = useState(""); const [busy, setBusy] = useState(false);
  async function submit(e: React.FormEvent) {
    e.preventDefault(); setErr(""); setBusy(true);
    try { await api("/api/auth/reset-password", { body: { token, password: pw } }); setOk(true); }
    catch (e: any) { setErr(e.message); } finally { setBusy(false); }
  }
  if (ok) return <div className="space-y-3"><p className="font-bold">Your password has been changed.</p><Link href="/login" className="btn w-full">Log in</Link></div>;
  if (!token) return <ErrorNote>This link is missing its token. Request a new reset link.</ErrorNote>;
  return (
    <form onSubmit={submit} className="space-y-4">
      <div><label className="label" htmlFor="pw">New password (8+ characters)</label><input id="pw" type="password" minLength={8} autoComplete="new-password" className="field" required value={pw} onChange={(e) => setPw(e.target.value)} /></div>
      {err && <ErrorNote>{err}</ErrorNote>}
      <button className="btn w-full" disabled={busy}>{busy ? "Please wait..." : "Change password"}</button>
    </form>
  );
}
export default function Reset() {
  return <AuthLayout title="Choose a new password"><Suspense fallback={<p>Loading...</p>}><Form /></Suspense></AuthLayout>;
}
