"use client";
import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { api, setToken } from "@/lib/api";
import { AuthLayout, ErrorNote } from "@/components/ui";
import { useLanguage } from "@/lib/i18n";

export default function Login() {
  const router = useRouter();
  const { setLanguage } = useLanguage();
  const [f, setF] = useState({ email: "", password: "" });
  const [err, setErr] = useState(""); const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault(); setErr(""); setBusy(true);
    try {
      const { token } = await api("/api/auth/login", { body: f }); setToken(token);
      const me = await api("/api/me").catch(() => null);
      if (me?.language) setLanguage(me.language);
      router.push("/dashboard");
    }
    catch (e: any) { setErr(e.message); } finally { setBusy(false); }
  }
  return (
    <AuthLayout title="Welcome back" subtitle="Log in to see your farm and your cases.">
      <form onSubmit={submit} className="space-y-4">
        <div><label className="label" htmlFor="email">Email</label><input id="email" type="email" autoComplete="email" className="field" required value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} /></div>
        <div><label className="label" htmlFor="pw">Password</label><input id="pw" type="password" autoComplete="current-password" className="field" required value={f.password} onChange={(e) => setF({ ...f, password: e.target.value })} /></div>
        {err && <ErrorNote>{err}</ErrorNote>}
        <button className="btn w-full" disabled={busy}>{busy ? "Please wait..." : "Log in"}</button>
        <p className="text-base"><Link className="font-bold text-leaf underline" href="/forgot-password">Forgot your password?</Link></p>
        <p className="text-base text-muted">New here? <Link className="font-bold text-leaf underline" href="/register">Create an account</Link></p>
      </form>
    </AuthLayout>
  );
}
