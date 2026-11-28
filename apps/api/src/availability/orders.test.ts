import { describe, expect, it } from "vitest";
import { cancellationPolicySchema } from "@bento/shared";
import { findOrdersNotCollected, getCancellationPolicy } from "./orders";
import type { OrderForPickupCheck } from "./types";

const TZ = "Asia/Jerusalem";

describe("getCancellationPolicy: PRD story 8", () => {
  // Friday 4 Dec 2026, 16:00 local = 14:00Z.
  const pickup = { pickupDate: "2026-12-04", pickupTime: "16:00" };

  it("more than cancellation_hours before pickup -> cancellable, no confirmation", () => {
    const p = getCancellationPolicy({ ...pickup, cancellationHours: 24, timezone: TZ, now: new Date("2026-12-03T13:00:00Z") });
    expect(p).toEqual({ cancellable: true, requiresConfirmation: false, cancelDeadline: "2026-12-03T14:00:00.000Z" });
  });

  it("exactly cancellation_hours before pickup -> still cancellable", () => {
    const p = getCancellationPolicy({ ...pickup, cancellationHours: 24, timezone: TZ, now: new Date("2026-12-03T14:00:00Z") });
    expect(p.cancellable).toBe(true);
  });

  it("less than cancellation_hours before pickup -> 'לא ניתנת לביטול', must confirm", () => {
    const p = getCancellationPolicy({ ...pickup, cancellationHours: 24, timezone: TZ, now: new Date("2026-12-03T14:01:00Z") });
    expect(p).toEqual({ cancellable: false, requiresConfirmation: true, cancelDeadline: "2026-12-03T14:00:00.000Z" });
    expect(() => cancellationPolicySchema.parse(p)).not.toThrow();
  });

  it("uses real elapsed hours across the DST change (Sun 25 Oct 2026)", () => {
    // Pickup Sun 25 Oct 16:00 local (UTC+2) = 14:00Z. Deadline = Sat 24 Oct 14:00Z = 17:00 local (UTC+3).
    const p = getCancellationPolicy({
      pickupDate: "2026-10-25",
      pickupTime: "16:00",
      cancellationHours: 24,
      timezone: TZ,
      now: new Date("2026-10-24T13:30:00Z"),
    });
    expect(p.cancelDeadline).toBe("2026-10-24T14:00:00.000Z");
    expect(p.cancellable).toBe(true);
  });
});

describe("findOrdersNotCollected", () => {
  const base: OrderForPickupCheck[] = [
    { id: "a", status: "ready", pickupDate: "2026-12-04", pickupTime: "16:00" },
    { id: "b", status: "in_preparation", pickupDate: "2026-12-04", pickupTime: "10:00" },
    { id: "c", status: "collected", pickupDate: "2026-12-04", pickupTime: "10:00" },
    { id: "d", status: "cancelled_refunded", pickupDate: "2026-12-04", pickupTime: "10:00" },
    { id: "e", status: "not_collected", pickupDate: "2026-12-03", pickupTime: "10:00" },
    { id: "f", status: "cancel_requested", pickupDate: "2026-12-03", pickupTime: "10:00" },
    { id: "g", status: "ready", pickupDate: "2026-12-05", pickupTime: "10:00" },
  ];

  it("returns only in_preparation/ready orders whose pickup + grace has passed", () => {
    // Fri 4 Dec 17:00 local = 15:00Z.
    const ids = findOrdersNotCollected(base, { now: new Date("2026-12-04T15:00:00Z"), graceMinutes: 60, timezone: TZ });
    expect(ids).toEqual(["a", "b"]);
  });

  it("respects the grace period boundary (pickup + grace must be <= now)", () => {
    const opts = { graceMinutes: 60, timezone: TZ };
    expect(findOrdersNotCollected(base, { ...opts, now: new Date("2026-12-04T14:59:59Z") })).toEqual(["b"]);
    expect(findOrdersNotCollected(base, { ...opts, now: new Date("2026-12-04T15:00:00Z") })).toContain("a");
  });

  it("grace 0 flags an order right at pickup time", () => {
    const ids = findOrdersNotCollected(base, { now: new Date("2026-12-04T14:00:00Z"), graceMinutes: 0, timezone: TZ });
    expect(ids).toEqual(["a", "b"]);
  });

  it("rejects a negative grace period", () => {
    expect(() => findOrdersNotCollected(base, { now: new Date(), graceMinutes: -1, timezone: TZ })).toThrow();
  });
});
