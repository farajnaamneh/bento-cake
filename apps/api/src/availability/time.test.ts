import { describe, expect, it } from "vitest";
import { addDays, localDateOf, localToUtc, weekdayOf } from "./time";

const TZ = "Asia/Jerusalem";
const iso = (d: Date) => d.toISOString();

describe("localToUtc", () => {
  it("uses UTC+2 in winter", () => {
    expect(iso(localToUtc("2026-12-04", "16:00", TZ))).toBe("2026-12-04T14:00:00.000Z");
  });

  it("uses UTC+3 in summer", () => {
    expect(iso(localToUtc("2026-07-10", "16:00", TZ))).toBe("2026-07-10T13:00:00.000Z");
  });

  it("handles local midnight across the UTC date line", () => {
    expect(iso(localToUtc("2026-12-04", "00:00", TZ))).toBe("2026-12-03T22:00:00.000Z");
    expect(iso(localToUtc("2026-07-10", "01:30", TZ))).toBe("2026-07-09T22:30:00.000Z");
  });

  describe("DST start 2026 (Fri 27 Mar, 02:00 -> 03:00)", () => {
    it("is UTC+2 before and UTC+3 after the jump", () => {
      expect(iso(localToUtc("2026-03-27", "01:59", TZ))).toBe("2026-03-26T23:59:00.000Z");
      expect(iso(localToUtc("2026-03-27", "03:00", TZ))).toBe("2026-03-27T00:00:00.000Z");
      expect(iso(localToUtc("2026-03-27", "16:00", TZ))).toBe("2026-03-27T13:00:00.000Z");
      expect(iso(localToUtc("2026-03-26", "16:00", TZ))).toBe("2026-03-26T14:00:00.000Z");
    });

    it("moves a non-existent time (02:30) forward by the gap", () => {
      expect(iso(localToUtc("2026-03-27", "02:30", TZ))).toBe("2026-03-27T00:30:00.000Z");
    });
  });

  describe("DST end 2026 (Sun 25 Oct, 02:00 -> 01:00)", () => {
    it("is UTC+3 before and UTC+2 after", () => {
      expect(iso(localToUtc("2026-10-24", "16:00", TZ))).toBe("2026-10-24T13:00:00.000Z");
      expect(iso(localToUtc("2026-10-25", "16:00", TZ))).toBe("2026-10-25T14:00:00.000Z");
      expect(iso(localToUtc("2026-10-25", "02:00", TZ))).toBe("2026-10-25T00:00:00.000Z");
    });

    it("picks the first occurrence of a repeated time (01:30)", () => {
      expect(iso(localToUtc("2026-10-25", "01:30", TZ))).toBe("2026-10-24T22:30:00.000Z");
    });
  });

  describe("DST 2027 (start Fri 26 Mar, end Sun 31 Oct)", () => {
    it("switches to UTC+3 on 26 Mar 2027", () => {
      expect(iso(localToUtc("2027-03-25", "16:00", TZ))).toBe("2027-03-25T14:00:00.000Z");
      expect(iso(localToUtc("2027-03-26", "16:00", TZ))).toBe("2027-03-26T13:00:00.000Z");
      expect(iso(localToUtc("2027-03-26", "02:30", TZ))).toBe("2027-03-26T00:30:00.000Z");
    });

    it("switches back to UTC+2 on 31 Oct 2027", () => {
      expect(iso(localToUtc("2027-10-30", "16:00", TZ))).toBe("2027-10-30T13:00:00.000Z");
      expect(iso(localToUtc("2027-10-31", "16:00", TZ))).toBe("2027-10-31T14:00:00.000Z");
      expect(iso(localToUtc("2027-10-31", "01:30", TZ))).toBe("2027-10-30T22:30:00.000Z");
    });
  });

  it("rejects malformed input", () => {
    expect(() => localToUtc("2026-13-01", "10:00", TZ)).toThrow();
    expect(() => localToUtc("2026-02-30", "10:00", TZ)).toThrow();
    expect(() => localToUtc("2026-12-04", "24:00", TZ)).toThrow();
    expect(() => localToUtc("2026-12-04", "9:00", TZ)).toThrow();
  });
});

describe("localDateOf", () => {
  it("returns the local calendar date, not the UTC one", () => {
    expect(localDateOf(new Date("2026-12-03T22:30:00Z"), TZ)).toBe("2026-12-04");
    expect(localDateOf(new Date("2026-12-03T21:59:00Z"), TZ)).toBe("2026-12-03");
    expect(localDateOf(new Date("2026-07-09T21:00:00Z"), TZ)).toBe("2026-07-10");
  });
});

describe("weekdayOf / addDays", () => {
  it("gives 0 for Sunday and 5 for Friday", () => {
    expect(weekdayOf("2026-12-06")).toBe(0);
    expect(weekdayOf("2026-12-04")).toBe(5);
    expect(weekdayOf("2026-12-05")).toBe(6);
  });

  it("adds days across month, year and DST boundaries", () => {
    expect(addDays("2026-12-31", 1)).toBe("2027-01-01");
    expect(addDays("2026-03-26", 2)).toBe("2026-03-28");
    expect(addDays("2026-10-24", 1)).toBe("2026-10-25");
    expect(addDays("2028-02-28", 1)).toBe("2028-02-29");
    expect(addDays("2026-12-04", 0)).toBe("2026-12-04");
  });
});
