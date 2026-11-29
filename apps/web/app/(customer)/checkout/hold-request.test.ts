import { describe, expect, it } from "vitest";
import { buildHoldRequest, holdErrorMessage, shouldPickAnotherTime, validateContact, type HoldDraft } from "./hold-request";

const draft: HoldDraft = {
  cakeId: "00000000-0000-4000-8000-000000000001",
  pickupDate: "2026-12-03",
  pickupTimeId: "10000000-0000-4000-8000-000000000010",
  greeting: "מזל טוב",
  note: "",
  customerName: "לקוחה",
  phone: "054-1234567",
};

describe("validateContact", () => {
  it("accepts a name and an Israeli mobile", () => {
    expect(validateContact(draft)).toEqual({});
  });
  it("flags an empty name and a landline", () => {
    expect(validateContact({ customerName: " ", phone: "03-1234567" })).toEqual({
      customerName: expect.any(String),
      phone: expect.any(String),
    });
  });
});

describe("buildHoldRequest", () => {
  it("builds the body, with terms accepted and an empty note left out", () => {
    expect(buildHoldRequest(draft, false)).toMatchObject({
      cakeMessage: "מזל טוב",
      customerNote: undefined,
      termsAccepted: true,
      nonCancellableAccepted: false,
    });
  });
  it("returns null when the cake or the time is missing", () => {
    expect(buildHoldRequest({ ...draft, cakeId: "" }, false)).toBeNull();
    expect(buildHoldRequest({ ...draft, pickupTimeId: "" }, false)).toBeNull();
    expect(buildHoldRequest({ ...draft, greeting: "א".repeat(26) }, false)).toBeNull();
  });
});

describe("holdErrorMessage", () => {
  it('says "השעה התמלאה הרגע" for a full slot', () => {
    expect(holdErrorMessage(409, "slot_full")).toContain("השעה התמלאה הרגע");
    expect(shouldPickAnotherTime("slot_full")).toBe(true);
  });
  it("has a generic message for unknown errors", () => {
    expect(holdErrorMessage(500, "internal_error")).toContain("נסי שוב");
    expect(shouldPickAnotherTime("internal_error")).toBe(false);
  });
});
