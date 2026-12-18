import "dotenv/config";
import { prisma } from "./db";

// Prints what the browser test (e2e.* users) actually saved. Read-only helper for verifying test runs.
async function main() {
  const cases = await prisma.farmCase.findMany({
    where: { user: { email: { startsWith: "e2e." } } },
    select: { crop: true, cropCanonical: true, cropVariety: true, growthStage: true, state: true, lga: true, community: true, latitude: true, longitude: true, status: true, clientRef: true, media: { select: { kind: true } } },
  });
  console.log(JSON.stringify(cases, null, 1));
}
// `--clean` deletes the e2e.* / live.* / smoke.* test users, their database rows and their uploaded files.
async function clean() {
  const fs = await import("fs"); const { UPLOADS } = await import("./media"); const path = await import("path");
  const users = await prisma.user.findMany({ where: { OR: [{ email: { startsWith: "e2e." } }, { email: { startsWith: "live." } }, { email: { startsWith: "smoke." } }] }, select: { id: true } });
  for (const u of users) fs.rmSync(path.join(UPLOADS, u.id), { recursive: true, force: true });
  await prisma.user.deleteMany({ where: { id: { in: users.map((u) => u.id) } } });
  console.log(`removed ${users.length} test users and their files`);
}
(process.argv.includes("--clean") ? clean() : main()).finally(() => prisma.$disconnect());
