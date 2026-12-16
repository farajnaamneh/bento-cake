import { describe, expect, it } from "vitest";
import { ABOUT, BUSINESS_DETAILS, businessDetail, isPlaceholder, type BusinessDetails } from "./business";

const empty: BusinessDetails = {
  legalName: null,
  registrationNumber: null,
  businessAddress: null,
  pickupAddress: null,
  pickupAddressShort: null,
  phone: null,
  email: null,
};

describe("businessDetail (compliance audit 2026-12-02, finding 3)", () => {
  it("returns null for a detail the owner has not provided", () => {
    expect(businessDetail("phone", empty)).toBeNull();
  });

  it("treats a blank value as missing, so no empty detail is shown", () => {
    expect(businessDetail("email", { ...empty, email: "   " })).toBeNull();
  });

  it("returns the provided value, trimmed", () => {
    expect(businessDetail("legalName", { ...empty, legalName: "  בנטו בע\"מ " })).toBe('בנטו בע"מ');
  });

  it("treats a placeholder as missing", () => {
    expect(businessDetail("phone", { ...empty, phone: "050-0000000" })).toBeNull();
  });
});

describe("isPlaceholder", () => {
  it.each([
    "[כתובת האיסוף]",
    "DEMO",
    "demo@example.com",
    "חסר טלפון",
    "להשלמה",
    "דיזנגוף 112, תל אביב",
    "050-0000000",
    "0500000000",
    "+972 50 000 0000",
    "https://wa.me/972500000000",
  ])("rejects %s", (value) => {
    expect(isPlaceholder(value)).toBe(true);
  });

  it.each(["רחוב לדוגמה 7, עיר", "03-1234567", "050-1000000", "orders@example.com"])("accepts %s", (value) => {
    expect(isPlaceholder(value)).toBe(false);
  });

  it("finds no placeholder in the values that ship with the site", () => {
    const shipped = [...Object.values(BUSINESS_DETAILS), ABOUT.text, ABOUT.photo?.src, ABOUT.photo?.alt];
    expect(shipped.filter((value) => value && isPlaceholder(value))).toEqual([]);
  });
});
