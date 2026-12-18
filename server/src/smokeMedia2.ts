import fs from "fs";
import os from "os";
import path from "path";
import { prisma } from "./db";
import { call, check } from "./smokeLib";
import { cleanupOrphans } from "./mediaStore";
import { mediaPath } from "./media";
import { prepareVisuals } from "./visuals";

const frameDirs = () => fs.readdirSync(os.tmpdir()).filter((d) => d.startsWith("agropilot-frames-") || d.startsWith("agropilot-img-")).length;
type U = { id: string; file: string };

// Part 2: agent input rules, duplicate-submit protection, video frame extraction, temp cleanup, orphan sweep.
export async function mediaTests2(userId: string, ta: string, tb: string, m: { p1: U; p2: U; p3: U; mp4: U; webm: U; extra: string[] }) {
  const stranger = await call("/api/agent/chat", { token: tb, body: { report: { crop: "Maize", location: "Ilorin, Kwara", description: "leaves are yellow" }, mediaIds: [m.p1.id], messages: [] } });
  check("agent refuses another farmer's media", stranger.status === 400 && /no longer available/.test(stranger.data.error), JSON.stringify(stranger.data));
  const noCrop = await call("/api/agent/chat", { token: ta, body: { report: { crop: " ", location: "Ilorin", description: "leaves are yellow" }, messages: [] } });
  check("validation: empty crop gives a clear message", noCrop.status === 400 && /name of your crop/.test(noCrop.data.error), JSON.stringify(noCrop.data));
  check("validation: too-short description", (await call("/api/agent/chat", { token: ta, body: { report: { crop: "Ugu", location: "Ilorin", description: "bad" }, messages: [] } })).status === 400);

  const ref = `dup-${Date.now()}-ref`;
  const existing = await prisma.farmCase.create({ data: { userId, clientRef: ref, crop: "Watermelon", location: "Offa, Kwara", description: "dup test", summary: "s", assessment: "[]", recommendations: "[]", safetyWarnings: "[]", sources: "[]", severity: "low" } });
  const dup = await call("/api/agent/chat", { token: ta, body: { report: { crop: "Watermelon", location: "Offa, Kwara", description: "same report twice" }, clientRef: ref, messages: [] } });
  check("double submit returns the saved case, no second case", dup.status === 200 && dup.data.duplicate === true && dup.data.caseId === existing.id);
  check("only one case exists for that report", (await prisma.farmCase.count({ where: { userId, clientRef: ref } })) === 1);

  const rows = await prisma.media.findMany({ where: { id: { in: [m.p1.id, m.mp4.id, m.webm.id] } } });
  const before = frameDirs();
  const prep = await prepareVisuals(rows);
  const photos = prep.visuals.filter((v) => /^Photo/.test(v.label)).length;
  const frames = prep.visuals.filter((v) => /^Video/.test(v.label)).length;
  check("visuals: photo + frames from both videos prepared", photos === 1 && frames >= 6 && prep.visuals.every((v) => v.data.length > 1000), `photos=${photos} frames=${frames}`);
  check("visuals: frames are valid JPEGs", prep.visuals.filter((v) => /^Video/.test(v.label)).every((v) => Buffer.from(v.data, "base64")[0] === 0xff));
  check("visuals: trace reports extraction", prep.trace.filter((t) => t.ok).length === 2);
  prep.cleanup();
  check("temp video frames are deleted after processing", frameDirs() === before, `${before} -> ${frameDirs()}`);

  const bad = await prisma.media.create({ data: { userId, kind: "VIDEO", file: "00000000-0000-0000-0000-00000000dead.mp4", mime: "video/mp4", sizeBytes: 5, durationSec: 5 } });
  fs.writeFileSync(mediaPath(userId, bad.file), "not a video at all");
  const prepBad = await prepareVisuals([bad]);
  check("unreadable video: reported honestly, nothing crashes", prepBad.visuals.length === 0 && prepBad.notes.some((n) => /NOT analysed/.test(n)) && prepBad.trace.some((t) => !t.ok));
  prepBad.cleanup(); fs.rmSync(mediaPath(userId, bad.file), { force: true }); await prisma.media.delete({ where: { id: bad.id } });

  const del = await call(`/api/media/${m.p3.id}`, { method: "DELETE", token: ta });
  check("owner can remove an unsent photo (file deleted)", del.status === 200 && !fs.existsSync(mediaPath(userId, m.p3.file)));
  await prisma.media.update({ where: { id: m.extra[0] }, data: { createdAt: new Date(Date.now() - 3 * 86400000) } });
  const swept = await cleanupOrphans();
  check("orphan cleanup removes old unattached uploads", swept.orphans >= 1 && !(await prisma.media.findUnique({ where: { id: m.extra[0] } })));
  check("orphan cleanup keeps recent uploads", !!(await prisma.media.findUnique({ where: { id: m.p1.id } })));
  await prisma.media.update({ where: { id: m.p2.id }, data: { caseId: existing.id } });
  check("attached media cannot be deleted by the farmer", (await call(`/api/media/${m.p2.id}`, { method: "DELETE", token: ta })).status === 409);
  const detail = await call(`/api/cases/${existing.id}`, { token: ta });
  check("case detail lists its media", detail.data.media?.length === 1 && detail.data.media[0].file === m.p2.file);
  check("other farmer cannot open that case", (await call(`/api/cases/${existing.id}`, { token: tb })).status === 404);
  void path;
}
