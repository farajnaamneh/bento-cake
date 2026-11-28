import { describe, expect, it } from "vitest";
import { calendarResponseSchema, slotsForDateResponseSchema } from "@bento/shared";
import { countsTowardCapacity, getCalendar, getSlotsForDate } from "./slots";
import type { AvailabilityInput, OrderStatus, SlotHold, SlotOrderCount } from "./types";

const P10 = "10000000-0000-4000-8000-000000000010";
const P16 = "10000000-0000-4000-8000-000000000016";
const P18 = "10000000-0000-4000-8000-000000000018";

const FRIDAY = "2026-12-04"; // winter, UTC+2
// Wednesday 2 Dec 2026, 10:00 Israel time.
const NOW = new Date("2026-12-02T08:00:00Z");

function input(overrides: Partial<AvailabilityInput> = {}): AvailabilityInput {
  return {
    settings: { minPrepHours: 24, cancellationHours: 24, timezone: "Asia/Jerusalem" },
    // Sunday..Friday open, Saturday closed.
    weeklyHours: [0, 1, 2, 3, 4, 5, 6].map((dayOfWeek) => ({ dayOfWeek, isOpen: dayOfWeek !== 6 })),
    closedDates: [],
    pickupTimes: [
      { id: P16, startTime: "16:00", capacity: 2, isActive: true },
      { id: P10, startTime: "10:00", capacity: 2, isActive: true },
      { id: P18, startTime: "18:00", capacity: 5, isActive: false },
    ],
    orderCounts: [],
    holds: [],
    now: NOW,
    ...overrides,
  };
}

const orders = (pickupTimeId: string, count: number, status: OrderStatus = "in_preparation", pickupDate = FRIDAY): SlotOrderCount => ({
  pickupDate,
  pickupTimeId,
  status,
  count,
});

const hold = (pickupTimeId: string, expiresAt: string, status: SlotHold["status"] = "active", pickupDate = FRIDAY): SlotHold => ({
  pickupDate,
  pickupTimeId,
  status,
  expiresAt: new Date(expiresAt),
});

function statusOf(result: ReturnType<typeof getSlotsForDate>, id: string) {
  return result.slots.find((s) => s.pickupTimeId === id)?.status;
}

describe("getSlotsForDate: PRD story 3", () => {
  it("capacity 2 with one order on Friday 16:00 -> available", () => {
    const r = getSlotsForDate(input({ orderCounts: [orders(P16, 1)] }), FRIDAY);
    expect(statusOf(r, P16)).toBe("available");
    expect(r.dayStatus).toBe("open");
  });

  it("full with orders + live holds -> full", () => {
    const r = getSlotsForDate(
      input({ orderCounts: [orders(P16, 1)], holds: [hold(P16, "2026-12-02T08:10:00Z")] }),
      FRIDAY,
    );
    expect(statusOf(r, P16)).toBe("full");
    expect(statusOf(r, P10)).toBe("available");
  });

  it("full with orders only -> full", () => {
    const r = getSlotsForDate(input({ orderCounts: [orders(P16, 1), orders(P16, 1, "ready")] }), FRIDAY);
    expect(statusOf(r, P16)).toBe("full");
  });

  it("full with live holds only -> full", () => {
    const r = getSlotsForDate(
      input({ holds: [hold(P16, "2026-12-02T08:05:00Z"), hold(P16, "2026-12-02T08:06:00Z")] }),
      FRIDAY,
    );
    expect(statusOf(r, P16)).toBe("full");
  });

  it("an expired hold is not counted, even while its status is still 'active'", () => {
    const r = getSlotsForDate(
      input({ orderCounts: [orders(P16, 1)], holds: [hold(P16, "2026-12-02T07:59:00Z", "active")] }),
      FRIDAY,
    );
    expect(statusOf(r, P16)).toBe("available");
  });

  it("a hold expiring exactly now is not counted (expiresAt > now)", () => {
    const r = getSlotsForDate(
      input({ orderCounts: [orders(P16, 1)], holds: [hold(P16, NOW.toISOString())] }),
      FRIDAY,
    );
    expect(statusOf(r, P16)).toBe("available");
  });

  it("closed weekday (Saturday) -> every slot closed", () => {
    const r = getSlotsForDate(input(), "2026-12-05");
    expect(r.dayStatus).toBe("closed");
    expect(r.slots.map((s) => s.status)).toEqual(["closed", "closed"]);
  });

  it("weekday missing from weekly_hours counts as closed", () => {
    const r = getSlotsForDate(input({ weeklyHours: [{ dayOfWeek: 0, isOpen: true }] }), FRIDAY);
    expect(r.dayStatus).toBe("closed");
  });

  it("date in closed_dates -> every slot closed", () => {
    const r = getSlotsForDate(input({ closedDates: [FRIDAY] }), FRIDAY);
    expect(r.dayStatus).toBe("closed");
    expect(r.slots.every((s) => s.status === "closed")).toBe(true);
  });

  it("less than min_prep_hours away -> too_soon", () => {
    // Thursday 3 Dec 10:00 local is exactly 24h after NOW; 16:00 is 30h after.
    const now = new Date("2026-12-02T14:30:00Z"); // Wed 16:30 local
    const r = getSlotsForDate(input({ now }), "2026-12-03");
    expect(statusOf(r, P10)).toBe("too_soon"); // 17.5h away
    expect(statusOf(r, P16)).toBe("too_soon"); // 23.5h away
    const later = getSlotsForDate(input({ now }), FRIDAY);
    expect(statusOf(later, P10)).toBe("available"); // 41.5h away
  });

  it("exactly min_prep_hours away is still open", () => {
    const now = new Date("2026-12-03T14:00:00Z"); // Thu 16:00 local
    const r = getSlotsForDate(input({ now }), FRIDAY);
    expect(statusOf(r, P16)).toBe("available"); // exactly 24h
    expect(statusOf(r, P10)).toBe("too_soon"); // 18h
  });

  it("a slot that is both too soon and full reports too_soon", () => {
    const now = new Date("2026-12-04T09:00:00Z");
    const r = getSlotsForDate(input({ now, orderCounts: [orders(P16, 2)] }), FRIDAY);
    expect(statusOf(r, P16)).toBe("too_soon");
    expect(r.dayStatus).toBe("too_soon");
  });

  it("a closed date reports closed even when it is also too soon", () => {
    const now = new Date("2026-12-04T05:00:00Z");
    const r = getSlotsForDate(input({ now, closedDates: [FRIDAY] }), FRIDAY);
    expect(r.slots.every((s) => s.status === "closed")).toBe(true);
  });

  it("uses min_prep_hours from settings", () => {
    const now = new Date("2026-12-04T06:00:00Z"); // Fri 08:00 local
    const settings = { minPrepHours: 2, cancellationHours: 24, timezone: "Asia/Jerusalem" };
    const r = getSlotsForDate(input({ now, settings }), FRIDAY);
    expect(statusOf(r, P10)).toBe("available"); // exactly 2h
  });

  it("respects min_prep_hours across the DST jump (Fri 27 Mar 2026)", () => {
    // Thu 26 Mar 16:30 local (UTC+2) = 14:30Z. Fri 16:00 local (UTC+3) = 13:00Z -> 22.5h, not 23.5h.
    const now = new Date("2026-03-26T14:30:00Z");
    const settings = { minPrepHours: 23, cancellationHours: 24, timezone: "Asia/Jerusalem" };
    const r = getSlotsForDate(input({ now, settings }), "2026-03-27");
    expect(statusOf(r, P16)).toBe("too_soon");
  });

  it("ignores inactive pickup times and sorts slots by start time", () => {
    const r = getSlotsForDate(input(), FRIDAY);
    expect(r.slots.map((s) => s.startTime)).toEqual(["10:00", "16:00"]);
  });

  it("no active pickup times -> day closed", () => {
    const r = getSlotsForDate(input({ pickupTimes: [] }), FRIDAY);
    expect(r).toEqual({ date: FRIDAY, dayStatus: "closed", slots: [] });
  });

  it("only counts orders and holds for the same date and pickup time", () => {
    const r = getSlotsForDate(
      input({
        orderCounts: [orders(P16, 5, "in_preparation", "2026-12-03"), orders(P10, 2)],
        holds: [hold(P16, "2026-12-02T09:00:00Z", "active", "2026-12-03")],
      }),
      FRIDAY,
    );
    expect(statusOf(r, P16)).toBe("available");
    expect(statusOf(r, P10)).toBe("full");
  });

  it("does not double-count a converted hold (its order is already counted)", () => {
    const r = getSlotsForDate(
      input({ orderCounts: [orders(P16, 1)], holds: [hold(P16, "2026-12-02T08:10:00Z", "converted")] }),
      FRIDAY,
    );
    expect(statusOf(r, P16)).toBe("available");
  });

  it("does not count a released hold", () => {
    const r = getSlotsForDate(
      input({ orderCounts: [orders(P16, 1)], holds: [hold(P16, "2026-12-02T08:10:00Z", "released")] }),
      FRIDAY,
    );
    expect(statusOf(r, P16)).toBe("available");
  });

  it("a cancelled-and-refunded order frees its place", () => {
    const r = getSlotsForDate(input({ orderCounts: [orders(P16, 1), orders(P16, 3, "cancelled_refunded")] }), FRIDAY);
    expect(statusOf(r, P16)).toBe("available");
  });

  it("a cancel request does not free the place until the refund is done", () => {
    const r = getSlotsForDate(input({ orderCounts: [orders(P16, 1), orders(P16, 1, "cancel_requested")] }), FRIDAY);
    expect(statusOf(r, P16)).toBe("full");
  });

  it("exposes taken and remaining per slot", () => {
    const r = getSlotsForDate(input({ orderCounts: [orders(P16, 1)] }), FRIDAY);
    expect(r.slots.find((s) => s.pickupTimeId === P16)).toMatchObject({ capacity: 2, taken: 1, remaining: 1 });
  });

  it("remaining never goes below zero when over capacity", () => {
    const r = getSlotsForDate(input({ orderCounts: [orders(P16, 3)] }), FRIDAY);
    expect(r.slots.find((s) => s.pickupTimeId === P16)).toMatchObject({ taken: 3, remaining: 0, status: "full" });
  });

  it("result fits the shared response schema", () => {
    const r = getSlotsForDate(input({ orderCounts: [orders(P16, 1)] }), FRIDAY);
    expect(() => slotsForDateResponseSchema.parse(r)).not.toThrow();
  });
});

describe("countsTowardCapacity", () => {
  it("counts every status except cancelled_refunded", () => {
    expect(countsTowardCapacity("in_preparation")).toBe(true);
    expect(countsTowardCapacity("ready")).toBe(true);
    expect(countsTowardCapacity("collected")).toBe(true);
    expect(countsTowardCapacity("not_collected")).toBe(true);
    expect(countsTowardCapacity("cancel_requested")).toBe(true);
    expect(countsTowardCapacity("cancelled_refunded")).toBe(false);
  });
});

describe("getCalendar", () => {
  it("marks each day open / closed / full / too_soon / past", () => {
    const now = new Date("2026-12-02T14:30:00Z"); // Wed 2 Dec, 16:30 local
    const r = getCalendar(
      input({
        now,
        closedDates: ["2026-12-07"],
        orderCounts: [orders(P10, 2, "in_preparation", "2026-12-06"), orders(P16, 2, "ready", "2026-12-06")],
      }),
      "2026-12-01",
      8,
    );
    expect(r.days).toEqual([
      { date: "2026-12-01", status: "past" },
      { date: "2026-12-02", status: "too_soon" }, // today, all within 24h
      { date: "2026-12-03", status: "too_soon" }, // 10:00 and 16:00 both < 24h
      { date: "2026-12-04", status: "open" },
      { date: "2026-12-05", status: "closed" }, // Saturday
      { date: "2026-12-06", status: "full" },
      { date: "2026-12-07", status: "closed" }, // closed_dates
      { date: "2026-12-08", status: "open" },
    ]);
    expect(r.firstAvailableDate).toBe("2026-12-04");
  });

  it("a day with some slots too soon and the rest full is full", () => {
    const now = new Date("2026-12-03T06:00:00Z"); // Thu 08:00 local -> Fri 10:00 is 26h, 16:00 is 32h
    const settings = { minPrepHours: 27, cancellationHours: 24, timezone: "Asia/Jerusalem" };
    const r = getCalendar(input({ now, settings, orderCounts: [orders(P16, 2)] }), FRIDAY, 1);
    expect(r.days).toEqual([{ date: FRIDAY, status: "full" }]);
    expect(r.firstAvailableDate).toBeNull();
  });

  it("firstAvailableDate is null when nothing in range is open", () => {
    const r = getCalendar(input({ weeklyHours: [] }), FRIDAY, 28);
    expect(r.days).toHaveLength(28);
    expect(r.days.every((d) => d.status === "closed")).toBe(true);
    expect(r.firstAvailableDate).toBeNull();
  });

  it("covers 28 days across a month boundary and fits the shared schema", () => {
    const r = getCalendar(input(), "2026-12-20", 28);
    expect(r.days[0]?.date).toBe("2026-12-20");
    expect(r.days[27]?.date).toBe("2027-01-16");
    expect(() => calendarResponseSchema.parse(r)).not.toThrow();
  });

  it("rejects a non-positive day count", () => {
    expect(() => getCalendar(input(), FRIDAY, 0)).toThrow();
  });
});
