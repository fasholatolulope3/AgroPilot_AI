import "dotenv/config";
import { prisma } from "./db";
import { warningsFor } from "./weather";
import { shouldEscalate } from "./cases";
import { call, check, failed, markFailed } from "./smokeLib";
import { caseTests } from "./smokeCases";
import { mediaTests } from "./smokeMedia";

// Smoke test against a RUNNING server (npm run dev / start). It never calls Gemini.
// Usage: npm run test:smoke   (set API=... for a non-default URL; run the server with EXPOSE_RESET_LINK=true to cover the reset flow)
async function main() {
  check("weather warnings: heavy rain flagged", warningsFor([{ date: "2026-01-01", rainMm: 45, rainChancePct: 90, maxC: 30, minC: 22 }]).some((w) => /Heavy rain/.test(w)));
  check("weather warnings: calm day gives none", warningsFor([{ date: "2026-01-01", rainMm: 2, rainChancePct: 40, maxC: 30, minC: 22 }]).length === 0);
  check("escalation: WORSE escalates", !!shouldEscalate("WORSE", undefined));
  check("escalation: first NOT_IMPROVED does not", shouldEscalate("NOT_IMPROVED", undefined) === null);
  check("escalation: second NOT_IMPROVED does", !!shouldEscalate("NOT_IMPROVED", "NOT_IMPROVED"));

  const tag = Date.now();
  const A = { email: `smoke.a.${tag}@agropilot.test`, password: "smoke-pass-1" };
  const B = { email: `smoke.b.${tag}@agropilot.test`, password: "smoke-pass-2" };
  const reg = (u: { email: string; password: string }, n: string) => call("/api/auth/register", { body: { ...u, name: n, farmName: "Test Farm", location: "Ilorin, Kwara", crops: "Cassava, Maize", farmType: "Smallholder", sizeHectares: 2.5, phone: "08000000000", language: "Yoruba", experience: "2 to 5 years" } });

  try {
    const ra = await reg(A, "Smoke Alpha"); check("register A", ra.status === 200 && !!ra.data.token, JSON.stringify(ra.data));
    const rb = await reg(B, "Smoke Beta"); check("register B", rb.status === 200 && !!rb.data.token);
    check("duplicate email rejected", (await reg(A, "Dup")).status === 409);
    check("weak password rejected", (await call("/api/auth/register", { body: { email: `x${tag}@a.test`, password: "short", name: "Xx", farmName: "Farm", location: "Ilorin", crops: "Maize" } })).status === 400);
    const ta = ra.data.token as string, tb = rb.data.token as string;

    check("login wrong password -> 401", (await call("/api/auth/login", { body: { email: A.email, password: "nope-nope" } })).status === 401);
    check("no token -> 401", (await call("/api/cases")).status === 401);

    const me = await call("/api/me", { token: ta });
    check("profile has farm + new fields", me.data.farms?.[0]?.farmType === "Smallholder" && me.data.farms[0].sizeHectares === 2.5 && me.data.language === "Yoruba", JSON.stringify(me.data));
    const upd = await call("/api/me", { method: "PUT", token: ta, body: { name: "Smoke Alpha 2", farmName: "New Farm", location: "Offa, Kwara", crops: "Rice", language: "English" } });
    const me2 = await call("/api/me", { token: ta });
    check("profile update saved", upd.status === 200 && me2.data.name === "Smoke Alpha 2" && me2.data.farms[0].location === "Offa, Kwara");

    const f = await call("/api/auth/forgot-password", { body: { email: A.email } });
    const unknown = await call("/api/auth/forgot-password", { body: { email: `nobody${tag}@a.test` } });
    check("forgot-password does not reveal unknown emails", f.status === 200 && unknown.status === 200 && f.data.message === unknown.data.message);
    const stored = await prisma.passwordReset.findFirst({ where: { user: { email: A.email } } });
    check("reset token stored hashed only", !!stored && stored.tokenHash.length === 64);
    check("bad reset token rejected", (await call("/api/auth/reset-password", { body: { token: "x".repeat(40), password: "whatever-123" } })).status === 400);
    if (f.data.devResetLink) {
      const token = new URL(f.data.devResetLink).searchParams.get("token")!;
      check("reset password works", (await call("/api/auth/reset-password", { body: { token, password: "new-smoke-pass" } })).status === 200);
      check("reset token is single-use", (await call("/api/auth/reset-password", { body: { token, password: "another-pass-1" } })).status === 400);
      check("login with new password", (await call("/api/auth/login", { body: { email: A.email, password: "new-smoke-pass" } })).status === 200);
    } else console.log("SKIP  reset flow (start the server with EXPOSE_RESET_LINK=true to test it)");

    const uA = await prisma.user.findUniqueOrThrow({ where: { email: A.email } });
    await caseTests(uA.id, ta, tb);
    await mediaTests(uA.id, ta, tb);
  } finally {
    await prisma.user.deleteMany({ where: { email: { in: [A.email, B.email] } } }); // cascades to farms, cases, reminders, resets
  }
  console.log(failed ? `\n${failed} check(s) FAILED` : "\nAll checks passed");
}
main().catch((e) => { console.error(e); markFailed(); }).finally(async () => { await prisma.$disconnect(); process.exit(failed ? 1 : 0); });
