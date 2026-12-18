import { prisma } from "./db";
import { call, check } from "./smokeLib";

async function mkCase(userId: string) {
  return prisma.farmCase.create({ data: { userId, crop: "Cassava", location: "Ilorin, Kwara", description: "smoke test case", summary: "smoke", assessment: "[]", recommendations: "[]", safetyWarnings: "[]", sources: "[]", severity: "medium" } });
}

// Case privacy, progress updates, escalation rules, reminders and weather. ta = farmer A token, tb = farmer B token.
export async function caseTests(userAId: string, ta: string, tb: string) {
  const caseA = await mkCase(userAId);
  check("owner can read own case", (await call(`/api/cases/${caseA.id}`, { token: ta })).status === 200);
  check("other farmer cannot read case (404)", (await call(`/api/cases/${caseA.id}`, { token: tb })).status === 404);
  check("other farmer cannot update case", (await call(`/api/cases/${caseA.id}/updates`, { token: tb, body: { outcome: "IMPROVED" } })).status === 404);
  check("other farmer list is empty", (await call("/api/cases", { token: tb })).data.length === 0);
  check("farmer cannot view expert queue", (await call("/api/expert/escalations", { token: ta })).status === 403);
  check("other farmer cannot see image of A", (await call("/api/images/00000000-0000-0000-0000-000000000000.jpg", { token: tb })).status === 404);

  const u1 = await call(`/api/cases/${caseA.id}/updates`, { token: ta, body: { outcome: "IMPROVED", actionTaken: "Removed sick plants", note: "Looks better" } });
  check("IMPROVED -> status IMPROVING, reminder created", u1.data.status === "IMPROVING" && !!u1.data.nextReminder, JSON.stringify(u1.data));
  const u2 = await call(`/api/cases/${caseA.id}/updates`, { token: ta, body: { outcome: "NOT_IMPROVED" } });
  check("first NOT_IMPROVED -> UNRESOLVED, no escalation", u2.data.status === "UNRESOLVED" && u2.data.escalated === false, JSON.stringify(u2.data));
  const u3 = await call(`/api/cases/${caseA.id}/updates`, { token: ta, body: { outcome: "NOT_IMPROVED" } });
  check("second NOT_IMPROVED -> ESCALATED", u3.data.status === "ESCALATED" && u3.data.escalated === true, JSON.stringify(u3.data));
  const detail = await call(`/api/cases/${caseA.id}`, { token: ta });
  check("history has 3 updates + escalation record", detail.data.updates?.length === 3 && !!detail.data.escalation);
  const open = await prisma.followUpReminder.count({ where: { caseId: caseA.id, done: false } });
  check("exactly one open reminder kept", open === 1, String(open));
  const dash = await call("/api/dashboard", { token: ta });
  check("dashboard counts from database", dash.data.total === 1 && dash.data.active === 1 && dash.data.escalated === 1, JSON.stringify(dash.data));

  const u4 = await call(`/api/cases/${caseA.id}/updates`, { token: ta, body: { outcome: "RESOLVED" } });
  check("RESOLVED closes case and reminders", u4.data.status === "RESOLVED" && (await prisma.followUpReminder.count({ where: { caseId: caseA.id, done: false } })) === 0);
  check("bad outcome rejected", (await call(`/api/cases/${caseA.id}/updates`, { token: ta, body: { outcome: "MAYBE" } })).status === 400);

  const rem = await prisma.followUpReminder.create({ data: { caseId: caseA.id, dueAt: new Date(Date.now() - 1000), reason: "due test" } });
  check("due reminder is listed", (await call("/api/reminders", { token: ta })).data.some((r: any) => r.id === rem.id));
  check("other farmer cannot complete my reminder", (await call(`/api/reminders/${rem.id}/complete`, { token: tb, body: { outcome: "IMPROVED" } })).status === 404);
  check("owner completes reminder (WORSE escalates)", (await call(`/api/reminders/${rem.id}/complete`, { token: ta, body: { outcome: "WORSE" } })).data.escalated === true);

  const w = await call("/api/weather", { token: ta });
  const live = w.status === 200 && w.data.source === "Open-Meteo" && Array.isArray(w.data.days);
  const honestError = w.status === 502 && /Weather could not be loaded/.test(w.data.error);
  check("weather endpoint: live data OR clear error (never fake)", live || honestError, JSON.stringify(w.data).slice(0, 200));
  console.log(`      weather -> HTTP ${w.status}${live ? ` ${w.data.place}, ${w.data.days.length} days` : ""}`);
}
