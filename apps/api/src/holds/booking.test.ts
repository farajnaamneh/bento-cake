// Availability API + slot hold transaction, against the real test database (bento_test).
// PRD stories 3, 7 (hold part) and 8; RFC decision ג, R2, R5.
import type { AddressInfo } from "node:net";
import type { Server } from "node:http";
import express from "express";
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it } from "vitest";
import {
  calendarResponseSchema,
  createHoldResponseSchema,
  pickupPolicyResponseSchema,
  slotsForDateResponseSchema,
  type CreateHoldRequest,
} from "@bento/shared";
import { createPrismaClient, fromDbTime, toDbDate, type PrismaClient } from "../db";
import { errorHandler } from "../http";
import { createAvailabilityRouter } from "../routes/availability";
import { createHoldsRouter } from "../routes/holds";
import { DEMO_SETTINGS, seedDemoData } from "../seed/demo-seed";
import { testDatabaseUrl } from "../test/test-db";

const url = testDatabaseUrl();

// Every test date is in March 2027 (winter time, UTC+2), far from the demo seed's dates.
const RANGE_FROM = toDbDate("2027-01-01");
// Monday 1 March 2027, 10:00 Israel time.
const START_CLOCK = new Date("2027-03-01T08:00:00Z");
const CHOCOLATE = "00000000-0000-4000-8000-000000000001"; // seed cake, 12000 agorot
const TEST_PHONE_PREFIX = "054-99";
const MIN = 60_000;

describe.skipIf(!url)("availability API and slot holds (bento_test)", () => {
  let prisma: PrismaClient;
  let server: Server;
  let baseUrl: string;
  let clock = START_CLOCK;
  const slot = new Map<string, string>(); // "HH:MM" -> pickup_time id

  beforeAll(async () => {
    prisma = createPrismaClient(url ?? "");
    await seedDemoData(prisma);
    for (const t of await prisma.pickupTime.findMany()) slot.set(fromDbTime(t.startTime), t.id);

    const deps = { prisma: () => prisma, now: () => clock };
    const app = express();
    app.use(express.json());
    app.use("/api/availability", createAvailabilityRouter(deps));
    app.use("/api/holds", createHoldsRouter(deps));
    app.use(errorHandler);
    server = app.listen(0);
    await new Promise<void>((resolve) => server.once("listening", resolve));
    baseUrl = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
  });

  async function cleanUp() {
    await prisma.order.deleteMany({ where: { pickupDate: { gte: RANGE_FROM } } });
    await prisma.slotHold.deleteMany({ where: { pickupDate: { gte: RANGE_FROM } } });
    await prisma.customer.deleteMany({ where: { phone: { startsWith: TEST_PHONE_PREFIX } } });
    await prisma.closedDate.deleteMany({ where: { date: { gte: RANGE_FROM } } });
    await prisma.businessSettings.update({ where: { id: 1 }, data: { ...DEMO_SETTINGS } });
  }

  beforeEach(async () => {
    clock = START_CLOCK;
    await cleanUp();
  });
  afterEach(cleanUp);

  afterAll(async () => {
    await new Promise<void>((resolve) => server.close(() => resolve()));
    await prisma.$disconnect();
  });

  // ---------- helpers ----------

  function id(time: string): string {
    const found = slot.get(time);
    if (!found) throw new Error(`no seed pickup time ${time}`);
    return found;
  }

  async function testCustomer(n = 0) {
    const phone = `${TEST_PHONE_PREFIX}${String(n).padStart(5, "0")}`;
    return prisma.customer.upsert({ where: { phone }, create: { phone, name: "לקוחת בדיקה" }, update: {} });
  }

  /** An order already on the slot (as the webhook will create later). */
  async function addOrder(date: string, time: string, status: "in_preparation" | "ready" = "in_preparation") {
    const customer = await testCustomer(9);
    await prisma.order.create({
      data: {
        customerId: customer.id,
        cakeId: CHOCOLATE,
        pickupDate: toDbDate(date),
        pickupTimeId: id(time),
        pickupTime: new Date(`1970-01-01T${time}:00Z`),
        priceAgorot: 12000,
        source: "app",
        status,
      },
    });
  }

  async function addHold(date: string, time: string, expiresAt: Date) {
    const customer = await testCustomer(8);
    await prisma.slotHold.create({
      data: {
        customerId: customer.id,
        cakeId: CHOCOLATE,
        pickupDate: toDbDate(date),
        pickupTimeId: id(time),
        priceAgorot: 12000,
        termsAcceptedAt: clock,
        expiresAt,
      },
    });
  }

  function holdBody(date: string, time: string, overrides: Partial<CreateHoldRequest> = {}): CreateHoldRequest {
    return {
      cakeId: CHOCOLATE,
      pickupDate: date,
      pickupTimeId: id(time),
      cakeMessage: "מזל טוב",
      customerName: "לקוחת בדיקה",
      phone: "054-9900001",
      termsAccepted: true,
      ...overrides,
    };
  }

  async function postHold(body: unknown) {
    const res = await fetch(`${baseUrl}/api/holds`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(body),
    });
    return { status: res.status, body: (await res.json()) as unknown };
  }

  async function getJson(path: string) {
    const res = await fetch(`${baseUrl}/api/availability${path}`);
    return { status: res.status, body: (await res.json()) as unknown, text: "" };
  }

  async function slotsFor(date: string) {
    const res = await getJson(`/slots?date=${date}`);
    expect(res.status).toBe(200);
    return slotsForDateResponseSchema.parse(res.body);
  }

  async function statusOf(date: string, time: string) {
    return (await slotsFor(date)).slots.find((s) => s.startTime === time)?.status;
  }

  // ---------- GET /api/availability: PRD story 3 ----------

  describe("GET /slots", () => {
    it("capacity 2 with one order on Friday 16:00 -> available", async () => {
      await addOrder("2027-03-05", "16:00");
      expect(await statusOf("2027-03-05", "16:00")).toBe("available");
    });

    it("orders + live holds filling the slot -> full", async () => {
      await addOrder("2027-03-05", "16:00");
      await addHold("2027-03-05", "16:00", new Date(clock.getTime() + 10 * MIN));
      expect(await statusOf("2027-03-05", "16:00")).toBe("full");
      expect(await statusOf("2027-03-05", "14:00")).toBe("available");
    });

    it("an expired hold is not counted (status still 'active')", async () => {
      await addOrder("2027-03-05", "16:00");
      await addHold("2027-03-05", "16:00", new Date(clock.getTime() - MIN));
      expect(await statusOf("2027-03-05", "16:00")).toBe("available");
    });

    it("closed weekday (Saturday) -> closed", async () => {
      const r = await slotsFor("2027-03-06");
      expect(r.dayStatus).toBe("closed");
      expect(r.slots.every((s) => s.status === "closed")).toBe(true);
    });

    it("date in closed_dates -> closed", async () => {
      await prisma.closedDate.create({ data: { date: toDbDate("2027-03-04") } });
      expect((await slotsFor("2027-03-04")).dayStatus).toBe("closed");
    });

    it("less than min_prep_hours away -> too_soon; exactly min_prep_hours -> available", async () => {
      expect((await slotsFor("2027-03-01")).dayStatus).toBe("too_soon");
      // Tue 10:00 is exactly 24h after the clock; the demo min_prep_hours is 24.
      expect(await statusOf("2027-03-02", "10:00")).toBe("available");
    });

    it("reads min_prep_hours from the database", async () => {
      await prisma.businessSettings.update({ where: { id: 1 }, data: { minPrepHours: 2 } });
      expect(await statusOf("2027-03-01", "12:00")).toBe("available");
      expect(await statusOf("2027-03-01", "10:00")).toBe("too_soon");
    });

    it("returns only id, time and status: no capacity numbers, no personal data", async () => {
      await addOrder("2027-03-05", "16:00");
      const res = await getJson("/slots?date=2027-03-05");
      const json = JSON.stringify(res.body);
      expect(json).not.toContain(TEST_PHONE_PREFIX);
      expect(json).not.toContain("לקוחת");
      const first = slotsForDateResponseSchema.parse(res.body).slots[0];
      expect(Object.keys(first ?? {}).sort()).toEqual(["pickupTimeId", "startTime", "status"]);
    });

    it("rejects a bad date with 400", async () => {
      expect((await getJson("/slots?date=2027-02-30")).status).toBe(400);
      expect((await getJson("/slots")).status).toBe(400);
    });
  });

  describe("GET /calendar", () => {
    it("gives per-day status and the first available date", async () => {
      await prisma.closedDate.create({ data: { date: toDbDate("2027-03-04") } });
      const res = await getJson("/calendar?from=2027-02-28&days=7");
      expect(res.status).toBe(200);
      const cal = calendarResponseSchema.parse(res.body);
      expect(cal.days).toEqual([
        { date: "2027-02-28", status: "past" },
        { date: "2027-03-01", status: "too_soon" },
        { date: "2027-03-02", status: "open" },
        { date: "2027-03-03", status: "open" },
        { date: "2027-03-04", status: "closed" },
        { date: "2027-03-05", status: "open" },
        { date: "2027-03-06", status: "closed" },
      ]);
      expect(cal.firstAvailableDate).toBe("2027-03-02");
    });

    it("marks a day full when every slot is taken", async () => {
      for (const t of ["10:00", "12:00", "14:00", "16:00", "18:00"]) {
        await addOrder("2027-03-03", t);
        await addOrder("2027-03-03", t, "ready");
      }
      const cal = calendarResponseSchema.parse((await getJson("/calendar?from=2027-03-03&days=1")).body);
      expect(cal.days).toEqual([{ date: "2027-03-03", status: "full" }]);
    });

    it("starts today (Israel time) and shows 28 days by default", async () => {
      const cal = calendarResponseSchema.parse((await getJson("/calendar")).body);
      expect(cal.days).toHaveLength(28);
      expect(cal.days[0]?.date).toBe("2027-03-01");
    });

    it("rejects a bad day count with 400", async () => {
      expect((await getJson("/calendar?days=0")).status).toBe(400);
      expect((await getJson("/calendar?days=abc")).status).toBe(400);
    });
  });

  describe("GET /policy", () => {
    it("returns the cancellation rule and hold length from the database", async () => {
      const res = await getJson(`/policy?date=2027-03-05&pickupTimeId=${id("16:00")}`);
      expect(res.status).toBe(200);
      expect(pickupPolicyResponseSchema.parse(res.body)).toEqual({
        cancellable: true,
        requiresConfirmation: false,
        cancelDeadline: "2027-03-04T14:00:00.000Z",
        cancellationHours: 24,
        holdMinutes: 15,
      });
    });

    it("says 'not cancellable' when pickup is within cancellation_hours", async () => {
      const res = await getJson(`/policy?date=2027-03-02&pickupTimeId=${id("10:00")}`);
      // Exactly 24h: still cancellable. One slot earlier would not be.
      expect(pickupPolicyResponseSchema.parse(res.body).cancellable).toBe(true);
      clock = new Date(clock.getTime() + MIN);
      const later = await getJson(`/policy?date=2027-03-02&pickupTimeId=${id("10:00")}`);
      expect(pickupPolicyResponseSchema.parse(later.body)).toMatchObject({ cancellable: false, requiresConfirmation: true });
    });

    it("404 for an unknown pickup time", async () => {
      const res = await getJson("/policy?date=2027-03-05&pickupTimeId=10000000-0000-4000-8000-000000000999");
      expect(res.status).toBe(404);
    });
  });

  // ---------- POST /api/holds: PRD stories 7 (hold part) and 8 ----------

  describe("POST /holds", () => {
    it("creates a hold only: 201, expires after hold_minutes, price copied, no order or payment", async () => {
      const ordersBefore = await prisma.order.count();
      const paymentsBefore = await prisma.payment.count();

      const res = await postHold(holdBody("2027-03-05", "16:00", { phone: "+972 54-990-0001", customerNote: "קרם ורוד" }));
      expect(res.status).toBe(201);
      const body = createHoldResponseSchema.parse(res.body);
      expect(body.payment).toBe("unavailable");
      expect(body.holdMinutes).toBe(15);
      expect(body.expiresAt).toBe(new Date(clock.getTime() + 15 * MIN).toISOString());
      expect(Object.keys(res.body as object).sort()).toEqual(["expiresAt", "holdId", "holdMinutes", "payment"]);

      const hold = await prisma.slotHold.findUniqueOrThrow({ where: { id: body.holdId }, include: { customer: true } });
      expect(hold).toMatchObject({
        status: "active",
        priceAgorot: 12000,
        cakeMessage: "מזל טוב",
        customerNote: "קרם ורוד",
        pickupTimeId: id("16:00"),
      });
      expect(hold.termsAcceptedAt.toISOString()).toBe(clock.toISOString());
      expect(hold.customer.phone).toBe("054-9900001"); // normalized

      expect(await prisma.order.count()).toBe(ordersBefore);
      expect(await prisma.payment.count()).toBe(paymentsBefore);
    });

    it("the new hold takes a place until it expires", async () => {
      await addOrder("2027-03-05", "16:00");
      expect((await postHold(holdBody("2027-03-05", "16:00"))).status).toBe(201);
      expect(await statusOf("2027-03-05", "16:00")).toBe("full");
      clock = new Date(clock.getTime() + 15 * MIN); // expiresAt === now: no longer counted
      expect(await statusOf("2027-03-05", "16:00")).toBe("available");
    });

    it("full slot -> 409 slot_full", async () => {
      await addOrder("2027-03-05", "16:00");
      await addHold("2027-03-05", "16:00", new Date(clock.getTime() + 5 * MIN));
      expect(await postHold(holdBody("2027-03-05", "16:00"))).toEqual({ status: 409, body: { error: "slot_full" } });
    });

    it("an expired hold frees the place for a new hold", async () => {
      await addOrder("2027-03-05", "16:00");
      await addHold("2027-03-05", "16:00", new Date(clock.getTime() - MIN));
      expect((await postHold(holdBody("2027-03-05", "16:00"))).status).toBe(201);
    });

    it("too soon, closed weekday and closed date -> 409 slot_unavailable", async () => {
      await prisma.closedDate.create({ data: { date: toDbDate("2027-03-04") } });
      for (const [date, time] of [
        ["2027-03-01", "18:00"], // 8h away
        ["2027-03-06", "12:00"], // Saturday
        ["2027-03-04", "12:00"], // closed date
      ] as const) {
        expect(await postHold(holdBody(date, time))).toEqual({ status: 409, body: { error: "slot_unavailable" } });
      }
    });

    it("a 26-character cake message -> 400; 25 is fine", async () => {
      expect((await postHold(holdBody("2027-03-05", "16:00", { cakeMessage: "א".repeat(26) }))).status).toBe(400);
      expect((await postHold(holdBody("2027-03-05", "16:00", { cakeMessage: "א".repeat(25) }))).status).toBe(201);
    });

    it("an invalid phone -> 400", async () => {
      for (const phone of ["03-1234567", "054-123456", "12345", "054-12345678", ""]) {
        expect((await postHold(holdBody("2027-03-05", "16:00", { phone }))).status).toBe(400);
      }
    });

    it("missing terms acceptance or name -> 400", async () => {
      const noTerms: Partial<CreateHoldRequest> = holdBody("2027-03-05", "16:00");
      delete noTerms.termsAccepted;
      expect((await postHold(noTerms)).status).toBe(400);
      expect((await postHold({ ...noTerms, termsAccepted: false })).status).toBe(400);
      expect((await postHold(holdBody("2027-03-05", "16:00", { customerName: " " }))).status).toBe(400);
    });

    it("within cancellation_hours: 400 without the 'not cancellable' confirmation, 201 with it", async () => {
      await prisma.businessSettings.update({ where: { id: 1 }, data: { minPrepHours: 2 } });
      // Mon 18:00 is 8h away: open (prep 2h) but under the 24h cancellation window.
      expect(await postHold(holdBody("2027-03-01", "18:00"))).toEqual({
        status: 400,
        body: { error: "non_cancellable_not_accepted" },
      });
      expect((await postHold(holdBody("2027-03-01", "18:00", { nonCancellableAccepted: true }))).status).toBe(201);
    });

    it("unknown cake or pickup time -> 404", async () => {
      const unknown = "10000000-0000-4000-8000-000000000999";
      expect((await postHold(holdBody("2027-03-05", "16:00", { cakeId: unknown }))).status).toBe(404);
      expect((await postHold(holdBody("2027-03-05", "16:00", { pickupTimeId: unknown }))).status).toBe(404);
    });

    it("the same phone twice is one customer", async () => {
      await postHold(holdBody("2027-03-05", "16:00", { phone: "0549900002" }));
      await postHold(holdBody("2027-03-05", "18:00", { phone: "054-990-0002", customerName: "שם חדש" }));
      const customers = await prisma.customer.findMany({ where: { phone: "054-9900002" } });
      expect(customers).toHaveLength(1);
      expect(customers[0]?.name).toBe("שם חדש");
    });

    it("the response never echoes the name or phone", async () => {
      const res = await postHold(holdBody("2027-03-05", "16:00"));
      const json = JSON.stringify(res.body);
      expect(json).not.toContain("9900001");
      expect(json).not.toContain("לקוחת");
    });
  });

  // ---------- Concurrency: PRD story 7, RFC decision ג / R2 ----------

  describe("concurrency on the last place", () => {
    it("two truly concurrent holds for the last place: exactly one 201 and one 409, five times", async () => {
      const rounds = [
        ["2027-03-02", "12:00"],
        ["2027-03-02", "14:00"],
        ["2027-03-03", "10:00"],
        ["2027-03-03", "16:00"],
        ["2027-03-05", "18:00"],
      ] as const;
      for (const [date, time] of rounds) {
        await addOrder(date, time); // capacity 2, one place left
        const results = await Promise.all([
          postHold(holdBody(date, time, { phone: "054-9900011" })),
          postHold(holdBody(date, time, { phone: "054-9900012" })),
        ]);
        expect(results.map((r) => r.status).sort()).toEqual([201, 409]);
        expect(results.find((r) => r.status === 409)?.body).toEqual({ error: "slot_full" });
        const live = await prisma.slotHold.count({
          where: { pickupDate: toDbDate(date), pickupTimeId: id(time), expiresAt: { gt: clock } },
        });
        expect(live).toBe(1);
      }
    });

    it("eight concurrent holds on an empty slot of capacity 2: exactly two succeed", async () => {
      const results = await Promise.all(
        Array.from({ length: 8 }, (_, i) => postHold(holdBody("2027-03-03", "12:00", { phone: `054-99000${20 + i}` }))),
      );
      const statuses = results.map((r) => r.status);
      expect(statuses.filter((s) => s === 201)).toHaveLength(2);
      expect(statuses.filter((s) => s === 409)).toHaveLength(6);
      expect(await statusOf("2027-03-03", "12:00")).toBe("full");
    });
  });
});
