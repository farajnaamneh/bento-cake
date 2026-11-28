// Calendar dates for the admin day chips, in the business timezone.
const TIME_ZONE = "Asia/Jerusalem";

/** Today's date in Israel, `YYYY-MM-DD`. */
export function todayInIsrael(now: Date = new Date()): string {
  // en-CA formats dates as YYYY-MM-DD.
  return new Intl.DateTimeFormat("en-CA", { timeZone: TIME_ZONE }).format(now);
}

export function addDays(date: string, days: number): string {
  const d = new Date(`${date}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

/** The chips: yesterday (for late corrections), today and the next two days. */
export function adminDays(today: string): string[] {
  return [-1, 0, 1, 2].map((offset) => addDays(today, offset));
}
