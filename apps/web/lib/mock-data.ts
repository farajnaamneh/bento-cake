// Demo data copied from the Stitch prototype (docs/prototype.html).
// UI-only step (D-42): stages 3-6 replace this file with API calls.
// Shapes follow the future tables in docs/db-schema.md. Money is in agorot (integer).

export type Cake = {
  id: string;
  name: string;
  fullName: string;
  shortDesc: string;
  fullDesc: string;
  allergens: string;
  priceAgorot: number;
  imageUrl: string;
  /** Diet badge shown on the menu card. Filtering by it is v2. */
  badge: string | null;
};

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

export const BUSINESS = {
  address: "דיזנגוף 112, תל אביב",
  addressShort: 'דיזנגוף 112, ת"א',
  cakeDiameter: '10 ס"מ',
  capacityPerSlot: 2,
  cancellationHours: 24,
  greetingMaxLength: 25,
} as const;

export const HERO_IMAGE =
  "https://lh3.googleusercontent.com/aida/ALJJyrD826DtRUhaPO8gmAnWdkr4pdR3ISge_40KN4Oil0gs6ydXwffwIIWL8TFZnQbMMGsxmqFK0CxrsEGNZXfJSnD6yaFxPhixt1GZIMj0-BJ9kPMDqAu1fzZ3DnqB0myOkp2knIFXBgABt8MxvpiX0J4qc1yYUL2aOYjd_6FdL7FDbp1YbNYDxwciTj15NkT4BRDCds8xvOEQfD2yQnKFdftaL2bMSlPXb_tbdJWiAX2grEF7hRk";

export const CAKES: readonly Cake[] = [
  {
    id: "chocolate",
    name: "בנטו שוקולד",
    fullName: "עוגת בנטו שוקולד",
    shortDesc: "שוקולד מריר וקרם גנאש",
    fullDesc: "שוקולד מריר עשיר עם שכבות קרם גנאש קטיפתי, נאפית במיוחד למועד האיסוף שלך.",
    allergens: "גלוטן, חלב, ביצים",
    priceAgorot: 12000,
    imageUrl:
      "https://lh3.googleusercontent.com/aida/ALJJyrAvdz7rKPigGlSaFgh_vM0ub7HpalNK9o8lMWplJUUuXnsa6kDxOf55DHmdK-_TEjJv6HFUeAO9ZVjZm7G7rKa52CR6EoxXkPqKzhmwoSVkOCi4Wn3aVmfeam5t9qKgs5Ve2jYha5MeiP88cXCdq9_IIL5mqKB3U_s76kCqlC7QV2Bh9sC76lTzXTNkGGwFl54ud6tjEnLuSDDtxGz5j3SLS0LGLOEybnbSbQRpK0qx2TLVHxy4sk8VbA",
    badge: null,
  },
  {
    id: "berry",
    name: "פירות יער",
    fullName: "עוגת בנטו פירות יער",
    shortDesc: "מסקרפונה ופירות יער טריים",
    fullDesc: "עוגת וניל אוורירית עם קרם מסקרפונה עדין ותותי יער טריים.",
    allergens: "גלוטן, חלב, ביצים",
    priceAgorot: 13000,
    imageUrl: HERO_IMAGE,
    badge: null,
  },
  {
    id: "vanilla",
    name: "בנטו וניל",
    fullName: "עוגת בנטו וניל",
    shortDesc: "ספוג וניל וקרם חמאה קלאסי",
    fullDesc: "עוגת ספוג וניל מדגסקר קלאסית בציפוי קרם חמאה שוויצרי חלק.",
    allergens: "גלוטן, חלב, ביצים",
    priceAgorot: 11000,
    imageUrl:
      "https://lh3.googleusercontent.com/aida/ALJJyrDsiYwAKqw-1ATZMJ547dYPWsxBSaDB3mnSbrsW55uguj6aMycTT1jFcGjexIuESbtHQ6qr0UAou1tnXdUrJlEeEYzWyQcuC5fhcPlj_x1cUmY2mNTyAzhSuIo0_1W6vuKJD0-0EDQ1y-hvv9Y_8d2kX2rDeUMhcW0YgiJi3rzLT5RYJl9avzcNtH4hXHjspHUqFmDu9-IXYujn9rAOygk-M3B7tnXahqcw_k0CpBLZa7LpNrjThA",
    badge: null,
  },
  {
    id: "gluten-free",
    name: "בנטו ללא גלוטן",
    fullName: "עוגת בנטו ללא גלוטן",
    shortDesc: "שקדים ושוקולד לבן",
    fullDesc: "עוגת שקדים נימוחה עם גנאש שוקולד לבן, נאפית בסביבה נקייה מגלוטן.",
    allergens: "שקדים, חלב, ביצים",
    priceAgorot: 14000,
    imageUrl:
      "https://lh3.googleusercontent.com/aida/ALJJyrDUirSZ4lrTIc226r7F2csE3yyu8F6AA-XwZ8XxCpD4dReKCp2vA0H7WDzULQXqigAcwP7ulDqHMfVwJ9TWH0AUi_lVzDTa-G76Oa-Zc6iViFHECuwb_EIxmz5-1ZHrmwqDJGvA__MUgcL0ED_GQxdd9Hn32iYKcUYs03uMCx91DbCX9E8x2bYeGLJTkGiNI1HG8u8KDcnZF1ZiAaU2xQ04aoORS_tbu2XM3gzYgFyLqLrwKTSw432fsaA",
    badge: "ללא גלוטן",
  },
  {
    id: "vegan",
    name: "בנטו טבעונית",
    fullName: "עוגת בנטו טבעונית",
    shortDesc: "שוקולד וקרם קוקוס",
    fullDesc: "עוגת שוקולד עשירה על בסיס קרם קוקוס ושוקולד מריר איכותי, ללא מוצרי חלב וביצים.",
    allergens: "גלוטן, קוקוס",
    priceAgorot: 14000,
    imageUrl:
      "https://lh3.googleusercontent.com/aida/ALJJyrB1MLGW6Hut9Ds7eIvWS0NsMkdYV_Hkxam6NFjZQAOlfoOP9sPQZEiIcVbH3p8wcWAKaVaS6F8gBhpGu6-7lV03TThObxNUbJDQdRAhMbtI_0BlFj8JkEChHKLK_lbxwgSTmqrXI1PYz0nq1lW0rRqzC878bXuvGEBfJiwpmF_jbOUFJg_XXXcbiBH2wD02rco5opA1iQ43A52-lsd7a1ODHvq4i_-lJm1NMSKc24Vk7yp1uw",
    badge: "טבעוני",
  },
];

export function findCake(id: string): Cake | undefined {
  return CAKES.find((c) => c.id === id);
}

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

/** Demo draft values from the prototype, so each screen looks like the design. */
export const DEMO_DRAFT = {
  pickupDate: "2026-11-27",
  cakeId: "chocolate",
  pickupTime: "16:00",
  greeting: "מזל טוב דנה",
  note: "",
  customerName: "נועה לוי",
  phone: "050-4821930",
} as const;

/** Order number shown on the demo confirmation screen. */
export const DEMO_ORDER_NUMBER = 1044;

export const ADMIN_DAYS: readonly string[] = ["2026-11-27", "2026-11-29", "2026-11-30"];

export const ADMIN_ORDERS: readonly AdminOrder[] = [
  { id: 1040, pickupDate: "2026-11-27", pickupTime: "10:00", cakeName: "עוגת בנטו וניל", greeting: "יום הולדת שמח", note: null, customerName: "מיכל", phone: "050-4821001", source: "whatsapp", status: "preparing" },
  { id: 1041, pickupDate: "2026-11-27", pickupTime: "12:00", cakeName: "עוגת בנטו פירות יער", greeting: null, note: "קרם בהיר", customerName: "יוסי", phone: "052-8812002", source: "site", status: "ready" },
  { id: 1043, pickupDate: "2026-11-27", pickupTime: "16:00", cakeName: "עוגת בנטו שוקולד", greeting: "מזל טוב דנה", note: null, customerName: "נועה", phone: "050-4821930", source: "site", status: "preparing" },
  { id: 1039, pickupDate: "2026-11-29", pickupTime: "12:00", cakeName: "בנטו ללא גלוטן", greeting: "בהצלחה!", note: null, customerName: "טל", phone: "054-7120033", source: "site", status: "preparing" },
];
