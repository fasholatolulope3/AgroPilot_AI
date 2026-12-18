import "dotenv/config";
import { prisma } from "./db";
import { call, upload } from "./smokeLib";
import { A } from "./smokeMedia";

// LIVE test: calls the real Gemini API through a running server. Uses a few free-tier requests per scenario.
// Usage: npm run test:live   (server must be running with a valid GEMINI_API_KEY)
const tag = Date.now();
const creds = { email: `live.${tag}@agropilot.test`, password: "live-pass-123" };
const loc = { location: "Ilorin, Kwara", state: "Kwara", community: "Ilorin" };

async function scenario(name: string, token: string, files: string[], report: any, userId: string) {
  console.log(`\n=== ${name}`);
  const ids: string[] = [];
  for (const f of files) { const r = await upload(A(f), token); if (r.status !== 200) { console.log(`  upload ${f} FAILED`, r.data); return; } ids.push(r.data.id); }
  const t0 = Date.now();
  const clientRef = `live-${tag}-${Math.random().toString(36).slice(2, 8)}`;
  let r = await call("/api/agent/chat", { token, body: { report: { ...loc, ...report }, mediaIds: ids, clientRef, messages: [] } });
  // The agent may ask one round of follow-up questions first; answer once, like a farmer would.
  if (r.status === 200 && !r.data.caseId) {
    console.log("  agent asked:", String(r.data.reply).slice(0, 300).replace(/\n/g, " "));
    r = await call("/api/agent/chat", { token, body: { report: { ...loc, ...report }, mediaIds: ids, clientRef, messages: [{ role: "model", text: r.data.reply }, { role: "user", text: "About 10 plants out of 50 are affected. It started 2 weeks ago and is slowly spreading. It rained a few days ago. I have not sprayed anything." }] } });
  }
  console.log(`  HTTP ${r.status} in ${((Date.now() - t0) / 1000).toFixed(0)}s`);
  if (r.status !== 200) { console.log("  error:", r.data.error); return; }
  console.log("  evidence:", JSON.stringify(r.data.evidence), "| cropMatched:", r.data.cropMatched);
  console.log("  tools:", r.data.trace.map((t: any) => `${t.ok ? "ok" : "FAIL"}:${t.tool}${t.ok ? "" : "(" + t.note + ")"}`).join(", "));
  if (!r.data.caseId) { console.log("  no case saved. reply:", String(r.data.reply).slice(0, 400)); return; }
  const c = await call(`/api/cases/${r.data.caseId}`, { token });
  const row = await prisma.farmCase.findUnique({ where: { id: r.data.caseId } });
  console.log(`  case saved: crop="${row?.crop}" canonical=${row?.cropCanonical} severity=${row?.severity} status=${row?.status}; media attached=${c.data.media?.length}; reminders=${c.data.reminders?.length}; escalated=${!!c.data.escalation}`);
  console.log("  summary:", c.data.summary);
  console.log("  causes:", c.data.assessment.map((a: any) => `${a.cause} (${a.likelihood})`).join(" | "));
  console.log("  first steps:", c.data.recommendations.slice(0, 2).join(" | "));
  console.log("  sources:", c.data.sources.map((s: any) => s.title).join(" | ") || "none");
}

async function main() {
  const reg = await call("/api/auth/register", { body: { ...creds, name: "Live Tester", farmName: "Live Farm", location: "Ilorin, Kwara", crops: "Tomato" } });
  const token = reg.data.token as string;
  const user = await prisma.user.findUniqueOrThrow({ where: { email: creds.email } });
  try {
    await scenario("1. Two real photos + a video (tomato, KB has no tomato entries)", token, ["tomato-septoria-1.jpg", "tomato-septoria-2.jpg", "tomato-video.mp4"], { crop: "Tomato", growthStage: "Fruiting", description: "Brown spots on the leaves. The lower leaves are drying and falling." }, user.id);
    await scenario("2. VIDEO ONLY + custom crop name 'Garden egg'", token, ["tomato-video.webm"], { crop: "Garden egg", description: "Spots on the leaves and some leaves are drying." }, user.id);
    await scenario("3. Blurry photo only, cassava", token, ["blurry.jpg"], { crop: "cassava", description: "Something is wrong with my plant leaves." }, user.id);
    await scenario("4. Text only, no media (existing behaviour)", token, [], { crop: "Maize", description: "Small caterpillars in the funnel of young plants and ragged holes in the leaves." }, user.id);
  } finally {
    await prisma.user.deleteMany({ where: { email: creds.email } });
    await prisma.$disconnect();
  }
}
main().catch((e) => { console.error(e); process.exit(1); });
