// Database layer tests against the real test database (bento_test), rebuilt by src/test/global-setup.ts.
import { readdirSync } from "node:fs";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { createPrismaClient, Prisma, toDbDate, toDbTime, type PrismaClient } from "./db";
import {
  DEMO_CAKES,
  DEMO_CAPACITY_PER_SLOT,
  DEMO_SECTIONS,
  DEMO_SETTINGS,
  seedDemoData,
} from "./seed/demo-seed";
import { testDatabaseUrl } from "./test/test-db";

const url = testDatabaseUrl();

const V1_TABLES = [
  "business_settings",
  "cakes",
  "closed_dates",
  "customers",
  "menu_sections",
  "notifications",
  "orders",
  "payments",
  "pickup_times",
  "slot_holds",
  "webhook_events",
  "weekly_hours",
];

/** A copy of `row` without the given keys. */
function without<T extends object, K extends keyof T>(row: T, ...keys: K[]): Omit<T, K> {
  const copy: Partial<T> = { ...row };
  for (const key of keys) delete copy[key];
  return copy as Omit<T, K>;
}

/** Runs `action` and returns the Prisma error code it fails with. */
async function errorCode(action: () => Promise<unknown>): Promise<string> {
  try {
    await action();
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError) return error.code;
    throw error;
  }
  throw new Error("expected the database to reject this write");
}

describe.skipIf(!url)("database (bento_test)", () => {
  let prisma: PrismaClient;

  beforeAll(async () => {
    prisma = createPrismaClient(url ?? "");
    // Twice, to prove the seed is re-runnable.
    await seedDemoData(prisma);
    await seedDemoData(prisma);
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  describe("migrations", () => {
    it("apply cleanly: every migration folder ran and finished", async () => {
      const folders = readdirSync("prisma/migrations", { withFileTypes: true }).filter((e) => e.isDirectory());
      const rows = await prisma.$queryRaw<{ migration_name: string; finished: boolean; rolled_back: boolean }[]>`
        SELECT migration_name, finished_at IS NOT NULL AS finished, rolled_back_at IS NOT NULL AS rolled_back
        FROM _prisma_migrations`;
      expect(rows.map((r) => r.migration_name).sort()).toEqual(folders.map((f) => f.name).sort());
      expect(rows.every((r) => r.finished && !r.rolled_back)).toBe(true);
    });

    it("create exactly the 12 v1.0 tables (D-49 added menu_sections)", async () => {
      const rows = await prisma.$queryRaw<{ table_name: string }[]>`
        SELECT table_name FROM information_schema.tables
        WHERE table_schema = 'public' AND table_name <> '_prisma_migrations'`;
      expect(rows.map((r) => r.table_name).sort()).toEqual(V1_TABLES);
    });

    it("use the v1.0 enums (no cancel_requested, two notification types)", async () => {
      const rows = await prisma.$queryRaw<{ typname: string; labels: string[] }[]>`
        SELECT t.typname::text AS typname, array_agg(e.enumlabel::text ORDER BY e.enumsortorder) AS labels
        FROM pg_type t JOIN pg_enum e ON e.enumtypid = t.oid
        WHERE t.typname IN ('order_status', 'notification_type')
        GROUP BY t.typname`;
      const byName = Object.fromEntries(rows.map((r) => [r.typname, r.labels]));
      expect(byName.order_status).not.toContain("cancel_requested");
      expect(byName.notification_type).toEqual(["order_confirmation", "order_ready"]);
    });
  });

  describe("seed", () => {
    it("gives the bakery's 9 products, priced in agorot", async () => {
      const cakes = await prisma.cake.findMany({ where: { isActive: true }, orderBy: { sortOrder: "asc" } });
      expect(cakes).toHaveLength(9);
      expect(cakes.map((c) => c.priceAgorot)).toEqual([35000, 30000, 25000, 15000, 15000, 21000, 10000, 20000, 7000]);
      expect(await prisma.cake.count()).toBe(9);
    });

    it("gives one settings row, a closed Saturday and five pickup times", async () => {
      const settings = await prisma.businessSettings.findMany();
      expect(settings).toHaveLength(1);
      expect(settings[0]).toMatchObject({ id: 1, cancellationHours: 24, timezone: "Asia/Jerusalem" });

      const week = await prisma.weeklyHours.findMany({ orderBy: { dayOfWeek: "asc" } });
      expect(week.map((d) => d.isOpen)).toEqual([true, true, true, true, true, true, false]);

      const times = await prisma.pickupTime.findMany({ orderBy: { startTime: "asc" } });
      expect(times.map((t) => t.startTime.toISOString().slice(11, 16))).toEqual(["10:00", "12:00", "14:00", "16:00", "18:00"]);
      expect(times.every((t) => t.capacity === 2)).toBe(true);
    });

    it("gives demo orders with a status and source mix, and the next order number is 1044", async () => {
      const orders = await prisma.order.findMany();
      expect(orders).toHaveLength(6);
      expect(new Set(orders.map((o) => o.status))).toEqual(new Set(["in_preparation", "ready", "collected", "not_collected"]));
      expect(new Set(orders.map((o) => o.source))).toEqual(new Set(["app", "whatsapp", "phone"]));

      const [seq] = await prisma.$queryRaw<{ last_value: bigint }[]>`SELECT last_value FROM orders_order_number_seq`;
      expect(seq?.last_value).toBe(1043n);
    });
  });

  describe("constraints", () => {
    async function anyOrder() {
      return prisma.order.findFirstOrThrow({ where: { holdId: { not: null } } });
    }

    it("webhook_events.provider_event_id is unique, so an event is handled once", async () => {
      const event = { provider: "demo", providerEventId: "evt_dup_1", eventType: "payment.succeeded", payload: {} };
      await prisma.webhookEvent.create({ data: event });
      expect(await errorCode(() => prisma.webhookEvent.create({ data: event }))).toBe("P2002");
    });

    it("orders.hold_id is unique, so a hold becomes at most one order", async () => {
      const order = await anyOrder();
      const copy = without(order, "id", "orderNumber");
      expect(await errorCode(() => prisma.order.create({ data: copy }))).toBe("P2002");
    });

    it("orders.order_number is unique", async () => {
      const order = await anyOrder();
      const copy = without(order, "id", "holdId");
      expect(await errorCode(() => prisma.order.create({ data: copy }))).toBe("P2002");
    });

    it("payments.provider_payment_id is unique", async () => {
      const payment = await prisma.payment.findFirstOrThrow();
      const copy = without(payment, "id", "orderId");
      expect(await errorCode(() => prisma.payment.create({ data: copy }))).toBe("P2002");
    });

    it("notifications are unique per (order_id, type)", async () => {
      const order = await anyOrder();
      const sms = { type: "order_confirmation" as const, phone: "050-0000000", orderId: order.id, body: "demo", scheduledFor: new Date() };
      await prisma.notification.create({ data: sms });
      expect(await errorCode(() => prisma.notification.create({ data: sms }))).toBe("P2002");
      // A different type for the same order is fine.
      await prisma.notification.create({ data: { ...sms, type: "order_ready" } });
    });

    it("customers.phone and pickup_times.start_time are unique", async () => {
      const customer = await prisma.customer.findFirstOrThrow();
      expect(await errorCode(() => prisma.customer.create({ data: { phone: customer.phone, name: "x" } }))).toBe("P2002");
      expect(await errorCode(() => prisma.pickupTime.create({ data: { startTime: toDbTime("10:00"), capacity: 1 } }))).toBe("P2002");
    });

    it("business_settings holds a single row (CHECK id = 1)", async () => {
      await expect(
        prisma.$executeRaw`
          INSERT INTO business_settings (id, business_name, pickup_address, owner_phone, min_prep_hours, cancellation_hours, hold_minutes, timezone, updated_at)
          VALUES (2, 'x', 'x', 'x', 1, 1, 1, 'Asia/Jerusalem', now())`,
      ).rejects.toThrow(/business_settings_single_row/);
      expect(await prisma.businessSettings.count()).toBe(1);
    });

    it("cake_message is at most 25 characters", async () => {
      const order = await anyOrder();
      await expect(
        prisma.order.update({ where: { id: order.id }, data: { cakeMessage: "א".repeat(26) } }),
      ).rejects.toThrow();
      await prisma.order.update({ where: { id: order.id }, data: { cakeMessage: "א".repeat(25) } });
    });

    it("stores pickup dates as plain dates", async () => {
      const closed = await prisma.closedDate.findUniqueOrThrow({ where: { date: toDbDate("2026-12-04") } });
      expect(closed.date.toISOString().slice(0, 10)).toBe("2026-12-04");
    });
  });

  describe("seed on deploy", () => {
    // render.free.yaml runs the seed on every API build: it must keep what the owner edited in Prisma Studio.
    it("keeps the owner's edits to cakes, sections, settings and pickup times", async () => {
      const cake = DEMO_CAKES[0];
      const section = DEMO_SECTIONS[0];
      const pickupTime = toDbTime("10:00");
      await prisma.cake.update({ where: { id: cake.id }, data: { name: "עוגה אמיתית", priceAgorot: 15500 } });
      await prisma.menuSection.update({ where: { id: section.id }, data: { name: "ימי הולדת לגדולים" } });
      await prisma.businessSettings.update({ where: { id: 1 }, data: { minPrepHours: 48 } });
      await prisma.pickupTime.update({ where: { startTime: pickupTime }, data: { capacity: 5 } });
      try {
        await seedDemoData(prisma);

        expect(await prisma.cake.findUniqueOrThrow({ where: { id: cake.id } })).toMatchObject({
          name: "עוגה אמיתית",
          priceAgorot: 15500,
        });
        expect((await prisma.menuSection.findUniqueOrThrow({ where: { id: section.id } })).name).toBe("ימי הולדת לגדולים");
        expect((await prisma.businessSettings.findUniqueOrThrow({ where: { id: 1 } })).minPrepHours).toBe(48);
        expect((await prisma.pickupTime.findUniqueOrThrow({ where: { startTime: pickupTime } })).capacity).toBe(5);
      } finally {
        await prisma.cake.update({ where: { id: cake.id }, data: { name: cake.name, priceAgorot: cake.priceAgorot } });
        await prisma.menuSection.update({ where: { id: section.id }, data: { name: section.name } });
        await prisma.businessSettings.update({ where: { id: 1 }, data: { minPrepHours: DEMO_SETTINGS.minPrepHours } });
        await prisma.pickupTime.update({ where: { startTime: pickupTime }, data: { capacity: DEMO_CAPACITY_PER_SLOT } });
      }
    });
  });
});
