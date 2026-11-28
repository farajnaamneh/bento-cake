import type { CalendarResponse, DayStatus, IsoDate, SlotStatus, TimeOfDay } from "@bento/shared";
import { addDays, localDateOf, localToUtc, weekdayOf } from "./time";
import type { AvailabilityInput, OrderStatus, SlotHold } from "./types";

const MS_PER_HOUR = 3_600_000;

/**
 * Order statuses that hold a place in a pickup time. RFC 4.3: a place is freed only
 * when the order is "cancelled and refunded". A cancel request still holds it, and
 * collected / not-collected orders keep counting (they never free capacity retroactively).
 */
export const CAPACITY_ORDER_STATUSES: readonly OrderStatus[] = [
  "in_preparation",
  "ready",
  "collected",
  "not_collected",
  "cancel_requested",
];

export function countsTowardCapacity(status: OrderStatus): boolean {
  return CAPACITY_ORDER_STATUSES.includes(status);
}

/**
 * A hold takes a place while `expiresAt > now`. Nothing flips expired holds to
 * `expired`, so time decides, not that status. Two statuses are excluded anyway:
 * `converted` (its order is already counted, so counting the hold would double-count)
 * and `released` (explicitly let go).
 */
export function holdIsLive(hold: SlotHold, now: Date): boolean {
  if (hold.status === "converted" || hold.status === "released") return false;
  return hold.expiresAt.getTime() > now.getTime();
}

export interface SlotAvailability {
  pickupTimeId: string;
  startTime: TimeOfDay;
  status: SlotStatus;
  capacity: number;
  taken: number;
  remaining: number;
}

export interface SlotsForDate {
  date: IsoDate;
  dayStatus: DayStatus;
  slots: SlotAvailability[];
}

function isDateClosed(input: AvailabilityInput, date: IsoDate): boolean {
  const weekday = weekdayOf(date);
  const day = input.weeklyHours.find((w) => w.dayOfWeek === weekday);
  if (!day?.isOpen) return true;
  return input.closedDates.includes(date);
}

function summarizeDay(date: IsoDate, today: IsoDate, closed: boolean, slots: SlotAvailability[]): DayStatus {
  if (date < today) return "past";
  if (closed || slots.length === 0) return "closed";
  if (slots.some((s) => s.status === "available")) return "open";
  if (slots.some((s) => s.status === "full")) return "full";
  return "too_soon";
}

/**
 * Status of every active pickup time on `date` (PRD story 3).
 * Precedence: closed > too_soon > full > available.
 */
export function getSlotsForDate(input: AvailabilityInput, date: IsoDate): SlotsForDate {
  const { settings, now } = input;
  const closed = isDateClosed(input, date);
  const earliestPickup = now.getTime() + settings.minPrepHours * MS_PER_HOUR;

  const slots = input.pickupTimes
    .filter((p) => p.isActive)
    .sort((a, b) => a.startTime.localeCompare(b.startTime))
    .map((p): SlotAvailability => {
      const orders = input.orderCounts
        .filter((o) => o.pickupDate === date && o.pickupTimeId === p.id && countsTowardCapacity(o.status))
        .reduce((sum, o) => sum + o.count, 0);
      const holds = input.holds.filter(
        (h) => h.pickupDate === date && h.pickupTimeId === p.id && holdIsLive(h, now),
      ).length;
      const taken = orders + holds;

      let status: SlotStatus;
      if (closed) status = "closed";
      else if (localToUtc(date, p.startTime, settings.timezone).getTime() < earliestPickup) status = "too_soon";
      else if (taken >= p.capacity) status = "full";
      else status = "available";

      return {
        pickupTimeId: p.id,
        startTime: p.startTime,
        status,
        capacity: p.capacity,
        taken,
        remaining: Math.max(0, p.capacity - taken),
      };
    });

  const today = localDateOf(now, settings.timezone);
  return { date, dayStatus: summarizeDay(date, today, closed, slots), slots };
}

/** Day statuses for `days` consecutive dates starting at `from`, plus the first open date. */
export function getCalendar(input: AvailabilityInput, from: IsoDate, days: number): CalendarResponse {
  if (!Number.isInteger(days) || days < 1) throw new RangeError("days must be a positive integer");
  const result: CalendarResponse = { days: [], firstAvailableDate: null };
  for (let i = 0; i < days; i++) {
    const date = addDays(from, i);
    const { dayStatus } = getSlotsForDate(input, date);
    result.days.push({ date, status: dayStatus });
    if (dayStatus === "open" && result.firstAvailableDate === null) result.firstAvailableDate = date;
  }
  return result;
}
