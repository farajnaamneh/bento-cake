// Vitest global setup: rebuild the test database from the migrations, once per run.
import { execSync } from "node:child_process";
import pg from "pg";
import { assertIsTestDatabase, testDatabaseUrl } from "./test-db";

export default async function setup(): Promise<void> {
  const url = testDatabaseUrl();
  if (!url) {
    if (process.env.CI) {
      throw new Error("CI must run the DB tests: set TEST_DATABASE_URL or DATABASE_URL");
    }
    console.warn("DB tests skipped: set TEST_DATABASE_URL or DATABASE_URL (see apps/api/.env.example)");
    return;
  }
  assertIsTestDatabase(url);
  process.env.TEST_DATABASE_URL = url;

  await createDatabaseIfMissing(url);

  const client = new pg.Client({ connectionString: url });
  await client.connect();
  try {
    await client.query("DROP SCHEMA IF EXISTS public CASCADE");
    await client.query("CREATE SCHEMA public");
  } finally {
    await client.end();
  }

  // Apply every migration from scratch, exactly as a deploy would.
  execSync("prisma migrate deploy", {
    env: { ...process.env, DATABASE_URL: url },
    stdio: "pipe",
  });
}

async function createDatabaseIfMissing(url: string): Promise<void> {
  const target = new URL(url);
  const name = decodeURIComponent(target.pathname.slice(1));
  const admin = new URL(url);
  admin.pathname = "/postgres";
  const client = new pg.Client({ connectionString: admin.toString() });
  await client.connect();
  try {
    const found = await client.query("SELECT 1 FROM pg_database WHERE datname = $1", [name]);
    if (found.rowCount === 0) {
      await client.query(`CREATE DATABASE ${pg.escapeIdentifier(name)}`);
    }
  } finally {
    await client.end();
  }
}
