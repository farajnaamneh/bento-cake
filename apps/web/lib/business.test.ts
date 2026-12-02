import { describe, expect, it } from "vitest";
import { businessDetail, type BusinessDetails } from "./business";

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
});
