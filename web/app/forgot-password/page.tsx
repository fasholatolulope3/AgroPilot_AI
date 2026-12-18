"use client";
import Link from "next/link";
import { useState } from "react";
import { api } from "@/lib/api";
import { AuthLayout, ErrorNote } from "@/components/ui";

export default function Forgot() {
  const [email, setEmail] = useState("");
  const [done, setDone] = useState<{ message: string; devResetLink?: string } | null>(null);
  const [err, setErr] = useState(""); const [busy, setBusy] = useState(false);
  async function submit(e: React.FormEvent) {
    e.preventDefault(); setErr(""); setBusy(true);
    try { setDone(await api("/api/auth/forgot-password", { body: { email } })); }
    catch (e: any) { setErr(e.message); } finally { setBusy(false); }
  }
  return (
    <AuthLayout title="Reset your password" subtitle="Enter your email and we will create a reset link that works for 30 minutes.">
      {done ? (
        <div className="space-y-3">
          <p className="font-bold">{done.message}</p>
          {done.devResetLink
            ? <p className="rounded-lg bg-amber-50 p-3 text-base">Demo mode (no email service is connected): <Link className="font-bold text-leaf underline break-all" href={done.devResetLink.replace(/^https?:\/\/[^/]+/, "")}>open the reset link</Link></p>
            : <p className="text-base text-muted">Email and SMS delivery are not connected yet. In this prototype the link is printed in the server console, so ask the administrator for it.</p>}
          <Link href="/login" className="btn-ghost w-full">Back to log in</Link>
        </div>
      ) : (
        <form onSubmit={submit} className="space-y-4">
          <div><label className="label" htmlFor="email">Email</label><input id="email" type="email" className="field" required value={email} onChange={(e) => setEmail(e.target.value)} /></div>
          {err && <ErrorNote>{err}</ErrorNote>}
          <button className="btn w-full" disabled={busy}>{busy ? "Please wait..." : "Create reset link"}</button>
        </form>
      )}
    </AuthLayout>
  );
}
