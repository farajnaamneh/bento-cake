// Prisma client for the API (Prisma 7 with the node-postgres driver adapter).
// The connection string comes from DATABASE_URL. Never log it: it contains the password.
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "./generated/prisma/client";

export { Prisma, PrismaClient } from "./generated/prisma/client";
export type * from "./generated/prisma/client";

export function createPrismaClient(connectionString: string): PrismaClient {
  return new PrismaClient({ adapter: new PrismaPg({ connectionString }) });
}

let client: PrismaClient | undefined;

/** The shared client. Created on first use, so importing this file needs no database. */
export function getPrisma(): PrismaClient {
  if (!client) {
    const url = process.env.DATABASE_URL;
    if (!url) {
      throw new Error("DATABASE_URL is not set (see apps/api/.env.example)");
    }
    client = createPrismaClient(url);
  }
  return client;
}

/** Postgres `date` columns: "YYYY-MM-DD" <-> Date at UTC midnight. */
export function toDbDate(isoDate: string): Date {
  return new Date(`${isoDate}T00:00:00.000Z`);
}

/** Postgres `time` columns: "HH:MM" <-> Date on 1970-01-01 UTC. */
export function toDbTime(hhmm: string): Date {
  return new Date(`1970-01-01T${hhmm}:00.000Z`);
}

export function fromDbDate(value: Date): string {
  return value.toISOString().slice(0, 10);
}

export function fromDbTime(value: Date): string {
  return value.toISOString().slice(11, 16);
}
