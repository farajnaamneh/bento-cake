// Demo data copied from the Stitch prototype (docs/prototype.html).
// UI-only step (D-42): stages 3-6 replace this file with API calls.
// Cakes come from the API (cakes table); their photos are in public/images/products.
// Shapes follow the future tables in docs/db-schema.md. Money is in agorot (integer).

export type CalendarDay = {
  /** YYYY-MM-DD, Asia/Jerusalem. */
  date: string;
  past: boolean;
};

export type PickupSlot = {
  /** HH:MM, Asia/Jerusalem. */
  time: string;
  full: boolean;
};

export type OrderStatus = "preparing" | "ready" | "collected";
export type OrderSource = "site" | "whatsapp";

export type AdminOrder = {
  id: number;
  pickupDate: string;
  pickupTime: string;
  cakeName: string;
  greeting: string | null;
  note: string | null;
  customerName: string;
  phone: string;
  source: OrderSource;
  status: OrderStatus;
};

// Address and contact details live in lib/business.ts (real values only, null until the owner provides them).
export const BUSINESS = {
  capacityPerSlot: 2,
  cancellationHours: 24,
  greetingMaxLength: 25,
} as const;

/** Three weeks shown by the calendar, starting on a Sunday. */
export const CALENDAR_MONTH_LABEL = "נובמבר – דצמבר 2026";
export const CALENDAR_DAYS: readonly CalendarDay[] = [
  "2026-11-22", "2026-11-23", "2026-11-24", "2026-11-25", "2026-11-26", "2026-11-27", "2026-11-28",
  "2026-11-29", "2026-11-30", "2026-12-01", "2026-12-02", "2026-12-03", "2026-12-04", "2026-12-05",
  "2026-12-06", "2026-12-07", "2026-12-08", "2026-12-09", "2026-12-10", "2026-12-11", "2026-12-12",
].map((date) => ({ date, past: date < "2026-11-26" }));

export const CLOSED_DATES: readonly string[] = ["2026-11-28", "2026-12-04", "2026-12-05", "2026-12-12"];

export const PICKUP_SLOTS: readonly PickupSlot[] = [
  { time: "10:00", full: false },
  { time: "12:00", full: false },
  { time: "14:00", full: true },
  { time: "16:00", full: false },
  { time: "18:00", full: false },
];

/** Order number shown on the demo confirmation screen. */
export const DEMO_ORDER_NUMBER = 1044;

export const ADMIN_DAYS: readonly string[] = ["2026-11-27", "2026-11-29", "2026-11-30"];

export const ADMIN_ORDERS: readonly AdminOrder[] = [
  { id: 1040, pickupDate: "2026-11-27", pickupTime: "10:00", cakeName: "עוגת בנטו וניל", greeting: "יום הולדת שמח", note: null, customerName: "מיכל", phone: "050-4821001", source: "whatsapp", status: "preparing" },
  { id: 1041, pickupDate: "2026-11-27", pickupTime: "12:00", cakeName: "עוגת בנטו פירות יער", greeting: null, note: "קרם בהיר", customerName: "יוסי", phone: "052-8812002", source: "site", status: "ready" },
  { id: 1043, pickupDate: "2026-11-27", pickupTime: "16:00", cakeName: "עוגת בנטו שוקולד", greeting: "מזל טוב דנה", note: null, customerName: "נועה", phone: "050-4821930", source: "site", status: "preparing" },
  { id: 1039, pickupDate: "2026-11-29", pickupTime: "12:00", cakeName: "בנטו ללא גלוטן", greeting: "בהצלחה!", note: null, customerName: "טל", phone: "054-7120033", source: "site", status: "preparing" },
];
