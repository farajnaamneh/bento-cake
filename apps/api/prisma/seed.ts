// `prisma db seed` (also `pnpm --filter api db:seed`): loads the demo data into DATABASE_URL.
import { existsSync } from "node:fs";
import { getPrisma } from "../src/db";
import { seedDemoData } from "../src/seed/demo-seed";

if (existsSync(".env")) {
  process.loadEnvFile(".env");
}

const prisma = getPrisma();
try {
  await seedDemoData(prisma);
  console.log("Seed done: demo cakes, settings, pickup times and orders.");
} finally {
  await prisma.$disconnect();
}
