// Display helpers. Money is stored in agorot (integer), never as float.

const WEEKDAYS = ["ראשון", "שני", "שלישי", "רביעי", "חמישי", "שישי", "שבת"] as const;
const WEEKDAY_LETTERS = ["א'", "ב'", "ג'", "ד'", "ה'", "ו'", "ש'"] as const;

export { WEEKDAY_LETTERS };

/** 12000 -> "₪120", 12050 -> "₪120.50". */
export function formatPrice(agorot: number): string {
  if (!Number.isInteger(agorot)) throw new Error("price must be an integer in agorot");
  const shekels = Math.trunc(agorot / 100);
  const rest = Math.abs(agorot % 100);
  return rest === 0 ? `₪${shekels}` : `₪${shekels}.${String(rest).padStart(2, "0")}`;
}

function parseDate(date: string): { weekday: number; day: number; month: number } {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(date);
  if (!match) throw new Error(`expected YYYY-MM-DD, got ${date}`);
  const [, y, m, d] = match;
  // Noon UTC is the same calendar day in Asia/Jerusalem.
  const weekday = new Date(`${y}-${m}-${d}T12:00:00Z`).getUTCDay();
  return { weekday, day: Number(d), month: Number(m) };
}

/** "2026-11-27" -> "27". */
export function dayOfMonth(date: string): number {
  return parseDate(date).day;
}

/** "2026-11-27" -> "שישי, 27.11" (customer screens) or "שישי 27.11" (admin chips). */
export function formatDayLabel(date: string, separator: ", " | " " = ", "): string {
  const { weekday, day, month } = parseDate(date);
  return `${WEEKDAYS[weekday]}${separator}${day}.${month}`;
}

/** The order draft's pickup date for display; "—" while the draft has no date yet. */
export function pickupDateLabel(date: string): string {
  return date ? formatDayLabel(date) : "—";
}

/** WhatsApp chat link with the business (FR-12), or null when no number is set. */
export function whatsappHref(number: string | undefined = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER): string | null {
  const digits = number?.replace(/\D/g, "") ?? "";
  return digits ? `https://wa.me/${digits}` : null;
}
