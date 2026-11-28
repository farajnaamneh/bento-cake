import { describe, expect, it } from "vitest";
import { calendarQuerySchema, isoDateSchema, slotsForDateQuerySchema, timeOfDaySchema } from "@bento/shared";

// The shared schemas the availability routes will validate input with.
describe("shared availability schemas", () => {
  it("accepts only real YYYY-MM-DD dates", () => {
    expect(isoDateSchema.safeParse("2028-02-29").success).toBe(true);
    for (const bad of ["2026-02-29", "2026-13-01", "2026-1-01", "26-01-01", "2026-12-04T00:00"]) {
      expect(isoDateSchema.safeParse(bad).success).toBe(false);
    }
  });

  it("accepts only HH:MM 24-hour times", () => {
    expect(timeOfDaySchema.safeParse("00:00").success).toBe(true);
    expect(timeOfDaySchema.safeParse("23:59").success).toBe(true);
    for (const bad of ["24:00", "9:00", "12:60", "12:00:00"]) {
      expect(timeOfDaySchema.safeParse(bad).success).toBe(false);
    }
  });

  it("slots query requires a date", () => {
    expect(slotsForDateQuerySchema.safeParse({}).success).toBe(false);
    expect(slotsForDateQuerySchema.parse({ date: "2026-12-04" })).toEqual({ date: "2026-12-04" });
  });

  it("calendar query coerces days from a query string and defaults to 28", () => {
    expect(calendarQuerySchema.parse({ from: "2026-12-04" })).toEqual({ from: "2026-12-04", days: 28 });
    expect(calendarQuerySchema.parse({ from: "2026-12-04", days: "7" }).days).toBe(7);
    expect(calendarQuerySchema.safeParse({ from: "2026-12-04", days: "0" }).success).toBe(false);
    expect(calendarQuerySchema.safeParse({ from: "2026-12-04", days: "61" }).success).toBe(false);
  });
});
