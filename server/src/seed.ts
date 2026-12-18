import "dotenv/config";
import bcrypt from "bcryptjs";
import { prisma } from "./db";

// Creates labelled DEMO accounts. They contain no fake cases, weather or prices.
async function main() {
  const passwordHash = await bcrypt.hash("demo-password-1", 10);
  await prisma.user.upsert({ where: { email: "demo.farmer@agropilot.test" }, update: {}, create: { name: "Demo Farmer", email: "demo.farmer@agropilot.test", passwordHash,
    farms: { create: { name: "Demo Cassava Farm", location: "Ilorin, Kwara", crops: "Cassava, Maize" } } } });
  await prisma.user.upsert({ where: { email: "demo.officer@agropilot.test" }, update: {}, create: { name: "Demo Extension Officer", email: "demo.officer@agropilot.test", passwordHash, role: "EXTENSION_OFFICER" } });
  console.log("Seeded: demo.farmer@agropilot.test and demo.officer@agropilot.test (password: demo-password-1)");
}
main().finally(() => prisma.$disconnect());
