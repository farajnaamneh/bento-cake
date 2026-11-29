// Loads the plain-data input of the pure availability rules (src/availability) from the database.
// Works with the shared client or inside a transaction. Reads no personal data.
import type { IsoDate } from "@bento/shared";
import type { AvailabilityInput, BusinessSettings } from "../availability";
import { fromDbDate, fromDbTime, toDbDate, type Prisma, type PrismaClient } from "../db";
import { HttpError } from "../http";

export type Db = PrismaClient | Prisma.TransactionClient;

export interface FullSettings extends BusinessSettings {
  holdMinutes: number;
}

export async function loadSettings(db: Db): Promise<FullSettings> {
  const row = await db.businessSettings.findUnique({ where: { id: 1 } });
  if (!row) throw new HttpError(500, "settings_missing");
  return {
    minPrepHours: row.minPrepHours,
    cancellationHours: row.cancellationHours,
    holdMinutes: row.holdMinutes,
    timezone: row.timezone,
  };
}

/** Everything the rules need for pickup dates `from`..`to` (inclusive), as seen at `now`. */
export async function loadAvailabilityInput(
  db: Db,
  range: { from: IsoDate; to: IsoDate },
  now: Date,
  settings?: FullSettings,
): Promise<AvailabilityInput> {
  const dates = { gte: toDbDate(range.from), lte: toDbDate(range.to) };
  const [loadedSettings, weeklyHours, closedDates, pickupTimes, orderGroups, holds] = await Promise.all([
    settings ?? loadSettings(db),
    db.weeklyHours.findMany(),
    db.closedDate.findMany({ where: { date: dates }, select: { date: true } }),
    db.pickupTime.findMany(),
    db.order.groupBy({
      by: ["pickupDate", "pickupTimeId", "status"],
      where: { pickupDate: dates },
      _count: { _all: true },
    }),
    // Only holds that are still live by time; the rules also drop converted / released ones.
    db.slotHold.findMany({
      where: { pickupDate: dates, expiresAt: { gt: now } },
      select: { pickupDate: true, pickupTimeId: true, status: true, expiresAt: true },
    }),
  ]);

  return {
    settings: loadedSettings,
    weeklyHours: weeklyHours.map((w) => ({ dayOfWeek: w.dayOfWeek, isOpen: w.isOpen })),
    closedDates: closedDates.map((c) => fromDbDate(c.date)),
    pickupTimes: pickupTimes.map((p) => ({
      id: p.id,
      startTime: fromDbTime(p.startTime),
      capacity: p.capacity,
      isActive: p.isActive,
    })),
    orderCounts: orderGroups.map((g) => ({
      pickupDate: fromDbDate(g.pickupDate),
      pickupTimeId: g.pickupTimeId,
      status: g.status,
      count: g._count._all,
    })),
    holds: holds.map((h) => ({
      pickupDate: fromDbDate(h.pickupDate),
      pickupTimeId: h.pickupTimeId,
      status: h.status,
      expiresAt: h.expiresAt,
    })),
    now,
  };
}
