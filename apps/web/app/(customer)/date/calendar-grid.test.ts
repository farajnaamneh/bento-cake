import { describe, expect, it } from "vitest";
import { addDays, leadingBlanks, monthLabel, unavailableReason } from "./calendar-grid";

const day = (date: string) => ({ date, status: "open" as const });

describe("calendar grid helpers", () => {
  it("adds days across months and years", () => {
    expect(addDays("2026-11-28", 28)).toBe("2026-12-26");
    expect(addDays("2026-12-31", 1)).toBe("2027-01-01");
  });

  it("puts the first day under its weekday (Sunday = 0 blanks)", () => {
    expect(leadingBlanks("2026-11-29")).toBe(0); // Sunday
    expect(leadingBlanks("2026-11-28")).toBe(6); // Saturday
    expect(leadingBlanks("2026-12-04")).toBe(5); // Friday
  });

  it("labels one month, two months and a year change", () => {
    expect(monthLabel([day("2026-12-01"), day("2026-12-28")])).toBe("דצמבר 2026");
    expect(monthLabel([day("2026-11-28"), day("2026-12-25")])).toBe("נובמבר – דצמבר 2026");
    expect(monthLabel([day("2026-12-20"), day("2027-01-16")])).toBe("דצמבר 2026 – ינואר 2027");
    expect(monthLabel([])).toBe("");
  });

  it("explains why a day cannot be picked", () => {
    expect(unavailableReason("open")).toBeNull();
    expect(unavailableReason("full")).toBe("מלא");
    expect(unavailableReason("closed")).toBe("סגור");
  });
});
