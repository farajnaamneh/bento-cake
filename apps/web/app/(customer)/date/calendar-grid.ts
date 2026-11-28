// Pure helpers for the date picker grid. Dates are "YYYY-MM-DD" calendar dates (Asia/Jerusalem).
import type { CalendarDay, DayStatus } from "@bento/shared";

/** Days shown per page: four weeks. */
export const PAGE_DAYS = 28;

function toUtcNoon(date: string): Date {
  return new Date(`${date}T12:00:00Z`);
}

export function addDays(date: string, days: number): string {
  const d = toUtcNoon(date);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

/** Empty cells before the first day, so it lands under its weekday (the grid starts on Sunday). */
export function leadingBlanks(firstDate: string): number {
  return toUtcNoon(firstDate).getUTCDay();
}

const monthFormat = new Intl.DateTimeFormat("he-IL", { month: "long", timeZone: "UTC" });
const yearFormat = new Intl.DateTimeFormat("he-IL", { year: "numeric", timeZone: "UTC" });

/** "דצמבר 2026", or "נובמבר – דצמבר 2026" / "דצמבר 2026 – ינואר 2027" when the page spans months. */
export function monthLabel(days: readonly CalendarDay[]): string {
  const first = days[0]?.date;
  const last = days[days.length - 1]?.date;
  if (!first || !last) return "";
  const a = toUtcNoon(first);
  const b = toUtcNoon(last);
  const [ma, mb, ya, yb] = [monthFormat.format(a), monthFormat.format(b), yearFormat.format(a), yearFormat.format(b)];
  if (ya !== yb) return `${ma} ${ya} – ${mb} ${yb}`;
  if (ma !== mb) return `${ma} – ${mb} ${yb}`;
  return `${ma} ${ya}`;
}

/** Screen-reader suffix for a day that cannot be picked. */
export function unavailableReason(status: DayStatus): string | null {
  switch (status) {
    case "open":
      return null;
    case "full":
      return "מלא";
    case "too_soon":
      return "קרוב מדי לזמן ההכנה";
    case "past":
      return "עבר";
    case "closed":
      return "סגור";
  }
}
