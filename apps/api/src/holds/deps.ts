import { getPrisma, type PrismaClient } from "../db";

/** What the availability and hold routes need from the outside. Tests pass a test DB and a fixed clock. */
export interface BookingDeps {
  prisma: () => PrismaClient;
  now: () => Date;
}

export const defaultBookingDeps: BookingDeps = {
  prisma: getPrisma,
  now: () => new Date(),
};
