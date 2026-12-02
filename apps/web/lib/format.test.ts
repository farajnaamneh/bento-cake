import { describe, expect, it } from "vitest";
import { dayOfMonth, formatDayLabel, formatPrice, pickupDateLabel, whatsappHref } from "./format";

describe("formatPrice", () => {
  it("shows whole shekels without decimals", () => {
    expect(formatPrice(12000)).toBe("₪120");
  });
  it("shows agorot with two digits", () => {
    expect(formatPrice(12005)).toBe("₪120.05");
  });
  it("rejects non-integer amounts", () => {
    expect(() => formatPrice(120.5)).toThrow();
  });
});

describe("formatDayLabel", () => {
  it("formats customer and admin labels", () => {
    expect(formatDayLabel("2026-11-27")).toBe("שישי, 27.11");
    expect(formatDayLabel("2026-12-01", " ")).toBe("שלישי 1.12");
    expect(dayOfMonth("2026-12-01")).toBe(1);
  });
});

describe("pickupDateLabel", () => {
  it("shows a dash until there is a pickup date", () => {
    expect(pickupDateLabel("")).toBe("—");
  });
  it("formats a picked date like the other customer screens", () => {
    expect(pickupDateLabel("2026-12-06")).toBe("ראשון, 6.12");
  });
});

describe("whatsappHref", () => {
  it("returns null without a number", () => {
    expect(whatsappHref("")).toBeNull();
    expect(whatsappHref("---")).toBeNull();
  });
  it("keeps digits only", () => {
    expect(whatsappHref("+972-50-000-0000")).toBe("https://wa.me/972500000000");
  });
});
