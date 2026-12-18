// Demo data for local development and the admin screen.
// Cakes are the bakery's products (photos in apps/web/public/images/products); the orders are invented.
// Re-runnable: every row is upserted by a fixed id or a unique key.
// Rows the owner edits in Prisma Studio (settings, weekly hours, pickup times, closed dates, sections,
// cakes) are only created when missing, never updated: render.free.yaml runs this seed on every
// deploy, and it must not wipe the real menu. Only the demo orders are reset on each run.
// To rebuild everything from the demo values: pnpm --filter api db:reset
// All names and phone numbers below are invented demo values, not real customers.
import { toDbDate, toDbTime, type PrismaClient } from "../db";

/** Fixed ids so re-running the seed updates rows instead of adding new ones. */
const CAKE_IDS = {
  birthday22: "00000000-0000-4000-8000-000000000101",
  birthday20: "00000000-0000-4000-8000-000000000102",
  bakedCheesecake: "00000000-0000-4000-8000-000000000103",
  tiramisu: "00000000-0000-4000-8000-000000000104",
  redVelvet: "00000000-0000-4000-8000-000000000105",
  petitFours: "00000000-0000-4000-8000-000000000106",
  basbousa: "00000000-0000-4000-8000-000000000107",
  sanSebastian: "00000000-0000-4000-8000-000000000108",
  cheesecakeBar: "00000000-0000-4000-8000-000000000109",
} as const;

/** The 5 demo cakes of the first versions. The migration load_bakery_menu takes them off the menu. */
export const RETIRED_DEMO_CAKE_IDS = [
  "00000000-0000-4000-8000-000000000001",
  "00000000-0000-4000-8000-000000000002",
  "00000000-0000-4000-8000-000000000003",
  "00000000-0000-4000-8000-000000000004",
  "00000000-0000-4000-8000-000000000005",
] as const;

/** Menu sections (D-49), in menu order. Names chosen by the owner. */
export const DEMO_SECTIONS = [
  { id: "00000000-0000-4000-8000-0000000000d1", name: "ימי הולדת" },
  { id: "00000000-0000-4000-8000-0000000000d2", name: "לילדים" },
  { id: "00000000-0000-4000-8000-0000000000d3", name: "אהבה וזוגיות" },
  { id: "00000000-0000-4000-8000-0000000000d4", name: "חגים ואירועים" },
] as const;
// "לילדים" has no product yet, so the menu hides it (it is kept for later).
const [BIRTHDAYS, , LOVE, HOLIDAYS] = DEMO_SECTIONS;

// The bakery's products, approved by the owner. Allergens are not known yet (null: the site shows "ask us").
// Keep in step with prisma/migrations/20261218130000_load_bakery_menu, which loads the same rows (a test checks it).
export const DEMO_CAKES = [
  { id: CAKE_IDS.birthday22, name: "עוגת יום הולדת", description: "עוגה בציפוי קרם לבן עם לבבות ורודים וסרט ורוד.", sizeLabel: 'קוטר 22 ס"מ', priceAgorot: 35000, imageUrl: "/images/products/birthday-22cm.webp", extrasNote: "תוספות אחרות בתוספת תשלום", sectionId: BIRTHDAYS.id },
  { id: CAKE_IDS.birthday20, name: "עוגת יום הולדת", description: "עוגה בציפוי קרם לבן, מעוטרת בוורדים מקרם.", sizeLabel: 'קוטר 20 ס"מ', priceAgorot: 30000, imageUrl: "/images/products/birthday-20cm.webp", extrasNote: null, sectionId: BIRTHDAYS.id },
  { id: CAKE_IDS.bakedCheesecake, name: "עוגת גבינה אפויה", description: "עוגת גבינה אפויה עם זר קרם ופירות יער מעל.", sizeLabel: null, priceAgorot: 25000, imageUrl: "/images/products/baked-cheesecake.webp", extrasNote: null, sectionId: BIRTHDAYS.id },
  { id: CAKE_IDS.tiramisu, name: "טירמיסו", description: "טירמיסו במגש, באבקת קקאו.", sizeLabel: null, priceAgorot: 15000, imageUrl: "/images/products/tiramisu.webp", extrasNote: null, sectionId: LOVE.id },
  { id: CAKE_IDS.redVelvet, name: "רד וולווט", description: "רד וולווט במגש, עם פירורי עוגה אדומים מעל.", sizeLabel: null, priceAgorot: 15000, imageUrl: "/images/products/red-velvet.webp", extrasNote: null, sectionId: LOVE.id },
  { id: CAKE_IDS.petitFours, name: "מגש פטיפורים", description: "מגש פטיפורים במגוון סוגים.", sizeLabel: "30 יחידות", priceAgorot: 21000, imageUrl: "/images/products/petit-four-tray.webp", extrasNote: null, sectionId: HOLIDAYS.id },
  { id: CAKE_IDS.basbousa, name: "בסבוסה", description: "בסבוסה אפויה במגש.", sizeLabel: null, priceAgorot: 10000, imageUrl: "/images/products/basbousa.webp", extrasNote: null, sectionId: HOLIDAYS.id },
  { id: CAKE_IDS.sanSebastian, name: "עוגת סן סבסטיאן", description: "עוגת גבינה בסגנון סן סבסטיאן, עם תותים ואוכמניות מעל.", sizeLabel: null, priceAgorot: 20000, imageUrl: "/images/products/san-sebastian.webp", extrasNote: null, sectionId: HOLIDAYS.id },
  { id: CAKE_IDS.cheesecakeBar, name: "פס עוגת גבינה אפויה עם תחתית בתי בר", description: "פס עוגת גבינה עם תותים ואוכמניות.", sizeLabel: null, priceAgorot: 7000, imageUrl: "/images/products/cheesecake-bar.webp", extrasNote: null, sectionId: HOLIDAYS.id },
] as const;

export const DEMO_SETTINGS = {
  businessName: "Bento.cake",
  // DEMO: owner must confirm (README open questions) — the prototype's address.
  pickupAddress: "דיזנגוף 112, תל אביב",
  // DEMO: owner must confirm (README open questions) — placeholder, not a real number.
  ownerPhone: "050-0000000",
  // DEMO: owner must confirm (README open questions) — minimum preparation time.
  minPrepHours: 24,
  // D-03: full refund up to 24 hours before pickup.
  cancellationHours: 24,
  // DEMO: owner must confirm (README open questions) — how long a slot is held during payment.
  holdMinutes: 15,
  timezone: "Asia/Jerusalem",
} as const;

// DEMO: owner must confirm (README open questions) — pickup times and capacity, from the prototype.
export const DEMO_PICKUP_TIMES = ["10:00", "12:00", "14:00", "16:00", "18:00"] as const;
export const DEMO_CAPACITY_PER_SLOT = 2;

/** 0 = Sunday ... 6 = Saturday. Sunday to Friday open, Saturday closed. */
export const DEMO_WEEKLY_HOURS = [0, 1, 2, 3, 4, 5, 6].map((day) => ({ dayOfWeek: day, isOpen: day !== 6 }));

// DEMO: a closed Friday from the prototype calendar (Saturdays are closed by weekly_hours).
export const DEMO_CLOSED_DATES = [{ date: "2026-12-04", reason: "DEMO: יום סגור לדוגמה" }] as const;

type DemoOrder = {
  orderNumber: number;
  pickupDate: string;
  pickupTime: (typeof DEMO_PICKUP_TIMES)[number];
  cakeId: string;
  cakeMessage: string | null;
  customerNote: string | null;
  customer: { name: string; phone: string };
  source: "app" | "whatsapp" | "phone";
  status: "in_preparation" | "ready" | "collected" | "not_collected";
};

// Invented demo orders, one per status and source (the first four were ADMIN_ORDERS in mock-data.ts).
export const DEMO_ORDERS: readonly DemoOrder[] = [
  { orderNumber: 1038, pickupDate: "2026-11-25", pickupTime: "18:00", cakeId: CAKE_IDS.sanSebastian, cakeMessage: null, customerNote: null, customer: { name: "רון", phone: "053-6610038" }, source: "phone", status: "not_collected" },
  { orderNumber: 1039, pickupDate: "2026-11-29", pickupTime: "12:00", cakeId: CAKE_IDS.petitFours, cakeMessage: "בהצלחה!", customerNote: null, customer: { name: "טל", phone: "054-7120033" }, source: "app", status: "in_preparation" },
  { orderNumber: 1040, pickupDate: "2026-11-27", pickupTime: "10:00", cakeId: CAKE_IDS.birthday20, cakeMessage: "יום הולדת שמח", customerNote: null, customer: { name: "מיכל", phone: "050-4821001" }, source: "whatsapp", status: "in_preparation" },
  { orderNumber: 1041, pickupDate: "2026-11-27", pickupTime: "12:00", cakeId: CAKE_IDS.tiramisu, cakeMessage: null, customerNote: "קרם בהיר", customer: { name: "יוסי", phone: "052-8812002" }, source: "app", status: "ready" },
  { orderNumber: 1042, pickupDate: "2026-11-26", pickupTime: "14:00", cakeId: CAKE_IDS.birthday22, cakeMessage: "מזל טוב", customerNote: null, customer: { name: "שירה", phone: "058-3390042" }, source: "whatsapp", status: "collected" },
  { orderNumber: 1043, pickupDate: "2026-11-27", pickupTime: "16:00", cakeId: CAKE_IDS.birthday22, cakeMessage: "מזל טוב דנה", customerNote: null, customer: { name: "נועה", phone: "050-4821930" }, source: "app", status: "in_preparation" },
];

/** Deterministic uuid for the demo hold of an order number, e.g. 1043 -> ...-000000001043. */
function demoHoldId(orderNumber: number): string {
  return `00000000-0000-4000-9000-${String(orderNumber).padStart(12, "0")}`;
}

/** Pickup instant in UTC for a local Asia/Jerusalem date and time (demo timestamps only). */
function israelInstant(date: string, time: string): Date {
  // Israel is UTC+2 in winter, when every demo order falls.
  return new Date(`${date}T${time}:00+02:00`);
}

const HOUR_MS = 60 * 60 * 1000;

export async function seedDemoData(prisma: PrismaClient): Promise<void> {
  await prisma.businessSettings.upsert({
    where: { id: 1 },
    create: { id: 1, ...DEMO_SETTINGS },
    update: {},
  });

  for (const row of DEMO_WEEKLY_HOURS) {
    await prisma.weeklyHours.upsert({ where: { dayOfWeek: row.dayOfWeek }, create: row, update: {} });
  }

  const pickupTimeIds = new Map<string, string>();
  for (const time of DEMO_PICKUP_TIMES) {
    const data = { startTime: toDbTime(time), capacity: DEMO_CAPACITY_PER_SLOT, isActive: true };
    const row = await prisma.pickupTime.upsert({ where: { startTime: data.startTime }, create: data, update: {} });
    pickupTimeIds.set(time, row.id);
  }

  for (const closed of DEMO_CLOSED_DATES) {
    const date = toDbDate(closed.date);
    await prisma.closedDate.upsert({ where: { date }, create: { date, reason: closed.reason }, update: {} });
  }

  for (const [index, section] of DEMO_SECTIONS.entries()) {
    const data = { ...section, isActive: true, sortOrder: index + 1 };
    await prisma.menuSection.upsert({ where: { id: section.id }, create: data, update: {} });
  }

  const cakePrices = new Map<string, number>();
  for (const [index, cake] of DEMO_CAKES.entries()) {
    const data = { ...cake, allergens: null, isActive: true, sortOrder: index + 1 };
    await prisma.cake.upsert({ where: { id: cake.id }, create: data, update: {} });
    cakePrices.set(cake.id, cake.priceAgorot);
  }

  for (const order of DEMO_ORDERS) {
    await seedOrder(prisma, order, pickupTimeIds, cakePrices);
  }

  // Seeded order numbers are explicit, so move the sequence past them (next: #1044, as in mock-data.ts).
  await prisma.$executeRaw`SELECT setval('orders_order_number_seq', GREATEST((SELECT MAX(order_number) FROM orders), 1039))`;
}

async function seedOrder(
  prisma: PrismaClient,
  order: DemoOrder,
  pickupTimeIds: ReadonlyMap<string, string>,
  cakePrices: ReadonlyMap<string, number>,
): Promise<void> {
  const pickupTimeId = pickupTimeIds.get(order.pickupTime);
  const priceAgorot = cakePrices.get(order.cakeId);
  if (!pickupTimeId || priceAgorot === undefined) {
    throw new Error(`demo order ${order.orderNumber} points to an unknown cake or pickup time`);
  }

  const customer = await prisma.customer.upsert({
    where: { phone: order.customer.phone },
    create: order.customer,
    update: { name: order.customer.name },
  });

  const pickupAt = israelInstant(order.pickupDate, order.pickupTime);
  const createdAt = new Date(pickupAt.getTime() - 48 * HOUR_MS);
  const pickupDate = toDbDate(order.pickupDate);

  // Orders from the site come from a paid hold. WhatsApp and phone orders are entered by hand (no hold).
  let holdId: string | null = null;
  if (order.source === "app") {
    holdId = demoHoldId(order.orderNumber);
    const hold = {
      customerId: customer.id,
      cakeId: order.cakeId,
      pickupDate,
      pickupTimeId,
      cakeMessage: order.cakeMessage,
      customerNote: order.customerNote,
      priceAgorot,
      termsAcceptedAt: createdAt,
      status: "converted" as const,
      expiresAt: new Date(createdAt.getTime() + DEMO_SETTINGS.holdMinutes * 60 * 1000),
      createdAt,
    };
    await prisma.slotHold.upsert({ where: { id: holdId }, create: { id: holdId, ...hold }, update: hold });
  }

  const data = {
    customerId: customer.id,
    cakeId: order.cakeId,
    holdId,
    pickupDate,
    pickupTimeId,
    pickupTime: toDbTime(order.pickupTime),
    cakeMessage: order.cakeMessage,
    customerNote: order.customerNote,
    priceAgorot,
    source: order.source,
    status: order.status,
    termsAcceptedAt: holdId ? createdAt : null,
    createdAt,
    readyAt: order.status === "ready" || order.status === "collected" ? new Date(pickupAt.getTime() - HOUR_MS) : null,
    collectedAt: order.status === "collected" ? pickupAt : null,
    notCollectedAt: order.status === "not_collected" ? new Date(pickupAt.getTime() + 24 * HOUR_MS) : null,
  };
  const saved = await prisma.order.upsert({
    where: { orderNumber: order.orderNumber },
    create: { orderNumber: order.orderNumber, ...data },
    update: data,
  });

  if (holdId) {
    // DEMO: no payment provider chosen yet (README open questions), so provider is "demo".
    const providerPaymentId = `demo_payment_${order.orderNumber}`;
    const payment = {
      holdId,
      orderId: saved.id,
      provider: "demo",
      amountAgorot: priceAgorot,
      currency: "ILS",
      status: "succeeded" as const,
      createdAt,
    };
    await prisma.payment.upsert({ where: { providerPaymentId }, create: { providerPaymentId, ...payment }, update: payment });
  }
}
