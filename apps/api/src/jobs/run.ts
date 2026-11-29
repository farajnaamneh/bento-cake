// Scheduled jobs runner. Render runs it as a Cron Job every 5 minutes (render.yaml):
//   pnpm --filter api job:run
// Each run executes every job once, then closes the DB connection and exits (0 = all ok, 1 = a job failed).
// Logs only job names, counts and error types. Never log rows, names, phones, SMS text or the DB URL.
import { existsSync } from "node:fs";
import { getPrisma, type PrismaClient } from "../db";

// Local development reads apps/api/.env. On Render the variables come from the environment.
if (existsSync(".env")) {
  process.loadEnvFile(".env");
}

export type Job = {
  name: string;
  /** Does the work and returns how many rows it handled. */
  run: (prisma: PrismaClient) => Promise<number>;
};

// Stage 7 adds: "mark not collected" (orders past pickup -> not_collected)
// and "send scheduled SMS" (pending notifications whose time has come).
const jobs: Job[] = [];

async function main(): Promise<number> {
  const prisma = getPrisma();
  let failed = 0;
  try {
    // Fail fast if the database is unreachable, even while the job list is empty.
    await prisma.$queryRaw`SELECT 1`;
    for (const job of jobs) {
      const started = Date.now();
      try {
        const count = await job.run(prisma);
        console.log(`job ${job.name}: ${count} handled in ${Date.now() - started}ms`);
      } catch (error) {
        failed += 1;
        const kind = error instanceof Error ? error.name : "unknown";
        console.error(`job ${job.name}: failed (${kind})`);
      }
    }
    console.log(`jobs done: ${jobs.length - failed}/${jobs.length} ok`);
  } finally {
    await prisma.$disconnect();
  }
  return failed === 0 ? 0 : 1;
}

main().then(
  (code) => process.exit(code),
  (error: unknown) => {
    const kind = error instanceof Error ? error.name : "unknown";
    console.error(`jobs runner failed (${kind})`);
    process.exit(1);
  },
);
