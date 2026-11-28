import { isoDateSchema, timeOfDaySchema } from "@bento/shared";
import type { IsoDate, TimeOfDay } from "@bento/shared";

// Timezone math with Intl only (CLAUDE.md, RFC R5). Calendar dates are plain
// `YYYY-MM-DD` strings; instants are `Date` (UTC).

const MS_PER_MINUTE = 60_000;
const MS_PER_DAY = 86_400_000;

const formatters = new Map<string, Intl.DateTimeFormat>();

function formatterFor(timeZone: string): Intl.DateTimeFormat {
  let f = formatters.get(timeZone);
  if (!f) {
    f = new Intl.DateTimeFormat("en-US", {
      timeZone,
      hourCycle: "h23",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    });
    formatters.set(timeZone, f);
  }
  return f;
}

/** Wall-clock fields of `instant` in `timeZone`. */
function wallClock(instant: Date, timeZone: string) {
  const parts: Record<string, number> = {};
  for (const p of formatterFor(timeZone).formatToParts(instant)) {
    if (p.type !== "literal") parts[p.type] = Number(p.value);
  }
  return {
    year: parts.year ?? 0,
    month: parts.month ?? 0,
    day: parts.day ?? 0,
    hour: parts.hour ?? 0,
    minute: parts.minute ?? 0,
    second: parts.second ?? 0,
  };
}

/** Offset of `timeZone` from UTC at `instant`, in minutes (Israel: +120 or +180). */
function offsetMinutes(instant: Date, timeZone: string): number {
  const w = wallClock(instant, timeZone);
  const asUtc = Date.UTC(w.year, w.month - 1, w.day, w.hour, w.minute, w.second);
  const wholeSeconds = Math.floor(instant.getTime() / 1000) * 1000;
  return Math.round((asUtc - wholeSeconds) / MS_PER_MINUTE);
}

function parseDate(date: IsoDate): [number, number, number] {
  isoDateSchema.parse(date);
  const [y, m, d] = date.split("-").map(Number);
  return [y ?? 0, m ?? 0, d ?? 0];
}

/**
 * Convert a local date + time in `timeZone` to a UTC instant.
 * - A time skipped by the spring-forward jump (02:30 in Israel) moves forward by the gap (03:30).
 * - A time repeated by the fall-back change (01:30 in Israel) resolves to the first, earlier occurrence.
 * Pickup times are in the afternoon, so these edges matter only for correctness, not for customers.
 */
export function localToUtc(date: IsoDate, time: TimeOfDay, timeZone: string): Date {
  const [y, m, d] = parseDate(date);
  timeOfDaySchema.parse(time);
  const [hh, mm] = time.split(":").map(Number);
  const wallAsUtc = Date.UTC(y, m - 1, d, hh ?? 0, mm ?? 0);

  // Try the offsets in effect a day before and a day after; one of them is right.
  const before = offsetMinutes(new Date(wallAsUtc - MS_PER_DAY), timeZone);
  const after = offsetMinutes(new Date(wallAsUtc + MS_PER_DAY), timeZone);
  const candidates = [before, after]
    .map((off) => wallAsUtc - off * MS_PER_MINUTE)
    .filter((t) => offsetMinutes(new Date(t), timeZone) * MS_PER_MINUTE === wallAsUtc - t)
    .sort((a, b) => a - b);

  const first = candidates[0];
  if (first !== undefined) return new Date(first);
  // Non-existent local time (inside the gap): use the offset from before the jump,
  // which lands the same distance after the jump.
  return new Date(wallAsUtc - before * MS_PER_MINUTE);
}

/** The calendar date of `instant` in `timeZone`. */
export function localDateOf(instant: Date, timeZone: string): IsoDate {
  const w = wallClock(instant, timeZone);
  return `${String(w.year).padStart(4, "0")}-${String(w.month).padStart(2, "0")}-${String(w.day).padStart(2, "0")}`;
}

/** Day of week of a calendar date: 0 = Sunday .. 6 = Saturday. Timezone-independent. */
export function weekdayOf(date: IsoDate): number {
  const [y, m, d] = parseDate(date);
  return new Date(Date.UTC(y, m - 1, d)).getUTCDay();
}

/** `date` plus `days` calendar days. */
export function addDays(date: IsoDate, days: number): IsoDate {
  const [y, m, d] = parseDate(date);
  return new Date(Date.UTC(y, m - 1, d + days)).toISOString().slice(0, 10);
}
