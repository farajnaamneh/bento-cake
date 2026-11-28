import { describe, expect, it } from "vitest";
import { addDays, adminDays, todayInIsrael } from "./admin-days";

describe("admin day chips", () => {
  it("uses the Israeli date, not UTC", () => {
    // 23:30 UTC on 28.11 is already 29.11 in Israel (UTC+2).
    expect(todayInIsrael(new Date("2026-11-28T23:30:00Z"))).toBe("2026-11-29");
    expect(todayInIsrael(new Date("2026-11-28T21:59:00Z"))).toBe("2026-11-28");
  });

  it("adds days across months", () => {
    expect(addDays("2026-11-30", 1)).toBe("2026-12-01");
    expect(addDays("2026-12-01", -1)).toBe("2026-11-30");
  });

  it("shows yesterday, today and the next two days", () => {
    expect(adminDays("2026-11-28")).toEqual(["2026-11-27", "2026-11-28", "2026-11-29", "2026-11-30"]);
  });
});
