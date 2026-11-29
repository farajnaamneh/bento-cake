// /api/admin against the real test database (bento_test, rebuilt by src/test/global-setup.ts).
import type { AddressInfo } from "node:net";
import type { Server } from "node:http";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { adminOrdersResponseSchema, adminStatusUpdateResponseSchema, type OrderStatus } from "@bento/shared";
import { createApp } from "../app";
import { getPrisma, toDbDate, toDbTime } from "../db";
import { seedDemoData } from "../seed/demo-seed";
import { testDatabaseUrl } from "../test/test-db";
import {
  ADMIN_COOKIE,
  LOGIN_GLOBAL_MAX_FAILURES,
  LOGIN_MAX_FAILURES,
  SESSION_TTL_MS,
  createSessionToken,
  resetLoginRateLimit,
} from "./session";

const url = testDatabaseUrl();

// Test-only values, never the real ones.
const PASSWORD = "test-admin-password";
const SECRET = "test-session-secret-0123456789abcdef0123";
// A date with no demo orders, so these tests own every order on it.
const DAY = "2031-03-02";
const PHONE = "050-9990001";

describe.skipIf(!url)("/api/admin", () => {
  let server: Server;
  let base: string;
  let cookie: string;
  const orderIds: Record<"late" | "early" | "noon", string> = { late: "", early: "", noon: "" };

  async function call(path: string, init: RequestInit & { auth?: string | null } = {}) {
    const { auth = cookie, headers, ...rest } = init;
    return fetch(`${base}/api/admin${path}`, {
      ...rest,
      headers: {
        "content-type": "application/json",
        ...(auth ? { cookie: `${ADMIN_COOKIE}=${auth}` } : {}),
        ...(headers as Record<string, string> | undefined),
      },
    });
  }

  async function setStatus(id: string, status: OrderStatus) {
    return call(`/orders/${id}/status`, { method: "PATCH", body: JSON.stringify({ status }) });
  }

  beforeAll(async () => {
    process.env.DATABASE_URL = url;
    process.env.ADMIN_PASSWORD = PASSWORD;
    process.env.ADMIN_SESSION_SECRET = SECRET;
    const prisma = getPrisma();
    await seedDemoData(prisma);

    // Fresh orders on DAY, created out of time order to prove the sort.
    const onDay = { pickupDate: toDbDate(DAY) };
    await prisma.notification.deleteMany({ where: { order: onDay } });
    await prisma.order.deleteMany({ where: onDay });
    const customer = await prisma.customer.upsert({
      where: { phone: PHONE },
      create: { phone: PHONE, name: "לקוחת בדיקה" },
      update: {},
    });
    const cake = await prisma.cake.findFirstOrThrow({ orderBy: { sortOrder: "asc" } });
    async function makeOrder(time: string, cakeMessage: string | null, customerNote: string | null) {
      const pickupTime = await prisma.pickupTime.findUniqueOrThrow({ where: { startTime: toDbTime(time) } });
      const order = await prisma.order.create({
        data: {
          customerId: customer.id,
          cakeId: cake.id,
          pickupDate: toDbDate(DAY),
          pickupTimeId: pickupTime.id,
          pickupTime: pickupTime.startTime,
          cakeMessage,
          customerNote,
          priceAgorot: cake.priceAgorot,
          source: "whatsapp",
        },
      });
      return order.id;
    }
    orderIds.late = await makeOrder("16:00", "מזל טוב", null);
    orderIds.early = await makeOrder("10:00", null, "בלי אגוזים");
    orderIds.noon = await makeOrder("12:00", "יום הולדת", "קרם ורוד");

    server = createApp().listen(0);
    await new Promise<void>((resolve) => server.once("listening", resolve));
    base = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
  });

  afterAll(async () => {
    await new Promise<void>((resolve) => server.close(() => resolve()));
    // Leave the shared test database as the seed made it (db.test.ts counts the demo orders).
    const prisma = getPrisma();
    const onDay = { pickupDate: toDbDate(DAY) };
    await prisma.notification.deleteMany({ where: { order: onDay } });
    await prisma.order.deleteMany({ where: onDay });
    await prisma.customer.deleteMany({ where: { phone: PHONE } });
    await prisma.$disconnect();
  });

  beforeEach(() => {
    resetLoginRateLimit();
  });

  describe("login", () => {
    it("rejects a wrong password with 401 and a generic error, and sets no cookie", async () => {
      const res = await call("/login", { method: "POST", auth: null, body: JSON.stringify({ password: "wrong" }) });
      expect(res.status).toBe(401);
      expect(await res.json()).toEqual({ error: "invalid_credentials" });
      expect(res.headers.get("set-cookie")).toBeNull();
    });

    it("rejects a missing password with 400", async () => {
      const res = await call("/login", { method: "POST", auth: null, body: JSON.stringify({}) });
      expect(res.status).toBe(400);
    });

    it("sets an httpOnly, SameSite=Lax session cookie on the right password", async () => {
      const res = await call("/login", { method: "POST", auth: null, body: JSON.stringify({ password: PASSWORD }) });
      expect(res.status).toBe(200);
      const setCookie = res.headers.get("set-cookie") ?? "";
      expect(setCookie).toMatch(new RegExp(`^${ADMIN_COOKIE}=`));
      expect(setCookie).toMatch(/HttpOnly/i);
      expect(setCookie).toMatch(/SameSite=Lax/i);
      expect(setCookie).toMatch(/Path=\//);
      expect(setCookie).not.toContain(PASSWORD);
      cookie = decodeURIComponent(setCookie.split(";")[0]?.split("=")[1] ?? "");
      expect(cookie).not.toBe("");
    });

    it("marks the cookie Secure in production", async () => {
      const previous = process.env.NODE_ENV;
      process.env.NODE_ENV = "production";
      try {
        const res = await call("/login", { method: "POST", auth: null, body: JSON.stringify({ password: PASSWORD }) });
        expect(res.headers.get("set-cookie")).toMatch(/Secure/i);
      } finally {
        process.env.NODE_ENV = previous;
      }
    });

    it(`blocks an IP after ${LOGIN_MAX_FAILURES} failed attempts, even with the right password`, async () => {
      for (let i = 0; i < LOGIN_MAX_FAILURES; i++) {
        const res = await call("/login", { method: "POST", auth: null, body: JSON.stringify({ password: "nope" }) });
        expect(res.status).toBe(401);
      }
      const res = await call("/login", { method: "POST", auth: null, body: JSON.stringify({ password: PASSWORD }) });
      expect(res.status).toBe(429);
    });

    async function loginFrom(forwardedFor: string, password: string) {
      return call("/login", {
        method: "POST",
        auth: null,
        headers: { "x-forwarded-for": forwardedFor },
        body: JSON.stringify({ password }),
      });
    }

    it("keeps a separate count per client behind the proxy, so one attacker does not lock out the owner", async () => {
      for (let i = 0; i < LOGIN_MAX_FAILURES; i++) {
        expect((await loginFrom("203.0.113.66", "nope")).status).toBe(401);
      }
      expect((await loginFrom("203.0.113.66", PASSWORD)).status).toBe(429);
      expect((await loginFrom("198.51.100.20", PASSWORD)).status).toBe(200);
    });

    it("does not let a client escape its count with made-up X-Forwarded-For entries", async () => {
      for (let i = 0; i < LOGIN_MAX_FAILURES; i++) {
        expect((await loginFrom(`10.9.9.${i}, 203.0.113.77`, "nope")).status).toBe(401);
      }
      expect((await loginFrom("1.1.1.1, 203.0.113.77", PASSWORD)).status).toBe(429);
    });

    it(`blocks everyone after ${LOGIN_GLOBAL_MAX_FAILURES} failures in the window, from any mix of clients`, async () => {
      const clients = LOGIN_GLOBAL_MAX_FAILURES / LOGIN_MAX_FAILURES;
      for (let c = 0; c < clients; c++) {
        for (let i = 0; i < LOGIN_MAX_FAILURES; i++) {
          expect((await loginFrom(`192.0.2.${c}`, "nope")).status).toBe(401);
        }
      }
      expect((await loginFrom("198.51.100.99", PASSWORD)).status).toBe(429);
    });

    it("logout clears the cookie", async () => {
      const res = await call("/logout", { method: "POST" });
      expect(res.status).toBe(200);
      expect(res.headers.get("set-cookie")).toMatch(new RegExp(`^${ADMIN_COOKIE}=;.*Expires=Thu, 01 Jan 1970`, "i"));
    });
  });

  describe("requireAdmin", () => {
    it("rejects every admin route without a cookie", async () => {
      const responses = await Promise.all([
        call("/session", { auth: null }),
        call(`/orders?date=${DAY}`, { auth: null }),
        call(`/orders/${orderIds.early}/status`, { method: "PATCH", auth: null, body: JSON.stringify({ status: "ready" }) }),
      ]);
      expect(responses.map((r) => r.status)).toEqual([401, 401, 401]);
    });

    it("rejects a tampered token", async () => {
      const [version, expires, signature] = cookie.split(".") as [string, string, string];
      const longer = `${version}.${Number(expires) + SESSION_TTL_MS}.${signature}`;
      const flipped = `${version}.${expires}.${signature.slice(0, -1)}${signature.endsWith("A") ? "B" : "A"}`;
      for (const token of [longer, flipped, "garbage", `${cookie}.extra`]) {
        expect((await call("/session", { auth: token })).status).toBe(401);
      }
    });

    it("rejects an expired token and one signed with another secret", async () => {
      const expired = createSessionToken(Date.now() - SESSION_TTL_MS - 1000);
      expect((await call("/session", { auth: expired })).status).toBe(401);

      process.env.ADMIN_SESSION_SECRET = "another-secret-0123456789abcdef01234567";
      const foreign = createSessionToken();
      process.env.ADMIN_SESSION_SECRET = SECRET;
      expect((await call("/session", { auth: foreign })).status).toBe(401);
    });

    it("accepts the login cookie", async () => {
      expect((await call("/session")).status).toBe(200);
    });
  });

  describe("GET /orders", () => {
    it("lists the day's orders by pickup time with every story-13 field", async () => {
      const res = await call(`/orders?date=${DAY}`);
      expect(res.status).toBe(200);
      expect(res.headers.get("cache-control")).toBe("no-store");
      const body = adminOrdersResponseSchema.parse(await res.json());
      expect(body.date).toBe(DAY);
      expect(body.orders.map((o) => o.pickupTime)).toEqual(["10:00", "12:00", "16:00"]);
      expect(body.orders[1]).toMatchObject({
        id: orderIds.noon,
        pickupDate: DAY,
        pickupTime: "12:00",
        cakeName: "עוגת בנטו שוקולד",
        cakeMessage: "יום הולדת",
        customerNote: "קרם ורוד",
        customerName: "לקוחת בדיקה",
        customerPhone: PHONE,
        status: "in_preparation",
        source: "whatsapp",
      });
      expect(body.orders[1]?.orderNumber).toBeGreaterThan(1043);
    });

    it("rejects a bad date with 400", async () => {
      for (const date of ["2031-02-30", "tomorrow", ""]) {
        expect((await call(`/orders?date=${date}`)).status).toBe(400);
      }
    });
  });

  describe("PATCH /orders/:id/status", () => {
    const readySms = async (orderId: string) =>
      getPrisma().notification.findMany({ where: { orderId, type: "order_ready" } });

    it("in_preparation -> ready sets ready_at and schedules exactly one SMS, even if repeated", async () => {
      const res = await setStatus(orderIds.early, "ready");
      expect(res.status).toBe(200);
      expect(adminStatusUpdateResponseSchema.parse(await res.json()).order.status).toBe("ready");

      const again = await setStatus(orderIds.early, "ready");
      expect(again.status).toBe(200);

      const sms = await readySms(orderIds.early);
      expect(sms).toHaveLength(1);
      expect(sms[0]).toMatchObject({ status: "scheduled", phone: PHONE });
      const order = await getPrisma().order.findUniqueOrThrow({ where: { id: orderIds.early } });
      expect(sms[0]?.body).toBe(`העוגה שלך מוכנה לאיסוף. הזמנה #${order.orderNumber}`);
      expect(order.readyAt).not.toBeNull();
    });

    it("ready -> collected -> not_collected -> collected keeps the marks right", async () => {
      const prisma = getPrisma();
      expect((await setStatus(orderIds.early, "collected")).status).toBe(200);
      let order = await prisma.order.findUniqueOrThrow({ where: { id: orderIds.early } });
      expect(order.collectedAt).not.toBeNull();

      expect((await setStatus(orderIds.early, "not_collected")).status).toBe(200);
      order = await prisma.order.findUniqueOrThrow({ where: { id: orderIds.early } });
      expect(order).toMatchObject({ status: "not_collected", collectedAt: null });
      expect(order.notCollectedAt).not.toBeNull();

      expect((await setStatus(orderIds.early, "collected")).status).toBe(200);
      order = await prisma.order.findUniqueOrThrow({ where: { id: orderIds.early } });
      expect(order).toMatchObject({ status: "collected", notCollectedAt: null });
      expect(await readySms(orderIds.early)).toHaveLength(1);
    });

    it("in_preparation and ready -> cancelled_refunded set cancelled_at", async () => {
      expect((await setStatus(orderIds.noon, "cancelled_refunded")).status).toBe(200);
      expect((await setStatus(orderIds.late, "ready")).status).toBe(200);
      expect((await setStatus(orderIds.late, "cancelled_refunded")).status).toBe(200);
      const rows = await getPrisma().order.findMany({ where: { id: { in: [orderIds.noon, orderIds.late] } } });
      expect(rows.every((o) => o.status === "cancelled_refunded" && o.cancelledAt !== null)).toBe(true);
    });

    it("rejects other transitions with 409 and changes nothing", async () => {
      const res = await setStatus(orderIds.noon, "ready");
      expect(res.status).toBe(409);
      expect(await res.json()).toEqual({ error: "invalid_status_change" });
      expect((await setStatus(orderIds.early, "in_preparation")).status).toBe(409);
      const order = await getPrisma().order.findUniqueOrThrow({ where: { id: orderIds.noon } });
      expect(order.status).toBe("cancelled_refunded");
      expect(await readySms(orderIds.noon)).toHaveLength(0);
    });

    it("rejects a bad id, an unknown order and an unknown status", async () => {
      expect((await setStatus("not-a-uuid", "ready")).status).toBe(400);
      expect((await setStatus("00000000-0000-4000-8000-00000000dead", "ready")).status).toBe(404);
      const res = await call(`/orders/${orderIds.early}/status`, {
        method: "PATCH",
        body: JSON.stringify({ status: "cancel_requested" }),
      });
      expect(res.status).toBe(400);
    });
  });
});
