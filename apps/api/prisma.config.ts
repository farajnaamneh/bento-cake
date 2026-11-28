// Prisma CLI configuration (Prisma 7). The CLI does not read .env by itself.
import { existsSync } from "node:fs";
import { defineConfig } from "prisma/config";

// Local development reads apps/api/.env. In CI and on Render the variables come from the environment.
if (existsSync(".env")) {
  process.loadEnvFile(".env");
}

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
    seed: "tsx prisma/seed.ts",
  },
  datasource: {
    // `prisma generate` needs no database, so an empty URL is fine there.
    url: process.env.DATABASE_URL ?? "",
  },
});
