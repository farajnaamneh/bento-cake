import { describe, expect, it } from "vitest";
import { ABOUT, BUSINESS_DETAILS, type AboutContent, type BusinessDetails } from "./business";
import { homeSections } from "./home-sections";

// Invented values for the test only. The real ones go in lib/business.ts once the owner provides them.
const noDetails = Object.fromEntries(Object.keys(BUSINESS_DETAILS).map((key) => [key, null])) as BusinessDetails;
const noAbout: AboutContent = { text: null, photo: null };
const nothing = { about: noAbout, details: noDetails, whatsapp: null };
const emptyContact = { address: null, phone: null, email: null, whatsapp: null };
const contactLink = { href: "/#contact", label: "איסוף וקשר" };

describe("homeSections", () => {
  it("has no optional section and no link when nothing is filled in", () => {
    expect(homeSections(nothing)).toEqual({ about: null, contact: null, navLinks: [] });
  });

  it("shows the about section and its link only with text", () => {
    const photo = { src: "/images/products/tiramisu.webp", alt: "עוגה" };
    expect(homeSections({ ...nothing, about: { text: null, photo } }).about).toBeNull();
    const filled = homeSections({ ...nothing, about: { text: " טקסט לבדיקה ", photo } });
    expect(filled.about).toEqual({ text: "טקסט לבדיקה", photo });
    expect(filled.contact).toBeNull();
    expect(filled.navLinks).toEqual([{ href: "/#about", label: "על המאפייה" }]);
  });

  it.each([
    ["address", { pickupAddress: "רחוב לדוגמה 7" }, "רחוב לדוגמה 7"],
    ["phone", { phone: "03-1234567" }, "03-1234567"],
    ["email", { email: "orders@example.com" }, "orders@example.com"],
  ])("shows the contact section with only the %s", (key, filled, value) => {
    const sections = homeSections({ ...nothing, details: { ...noDetails, ...filled } });
    expect(sections.contact).toEqual({ ...emptyContact, [key]: value });
    expect(sections.navLinks).toEqual([contactLink]);
  });

  it("shows the contact section with only the WhatsApp button", () => {
    const sections = homeSections({ ...nothing, whatsapp: "https://wa.me/972501234567" });
    expect(sections.contact).toEqual({ ...emptyContact, whatsapp: "https://wa.me/972501234567" });
    expect(sections.navLinks).toEqual([contactLink]);
  });

  it.each(["", "   ", "[להשלמה]", "DEMO", "חסר", "דיזנגוף 112, תל אביב", "050-0000000"])(
    "hides everything when the values are %j",
    (value) => {
      const details = { ...noDetails, pickupAddress: value, phone: value, email: value };
      const whatsapp = "https://wa.me/972500000000";
      expect(homeSections({ about: { text: value, photo: null }, details, whatsapp })).toEqual({
        about: null,
        contact: null,
        navLinks: [],
      });
    },
  );

  it("takes its values from lib/business.ts by default", () => {
    const { about, contact } = homeSections({ whatsapp: null });
    expect(about === null).toBe(ABOUT.text === null);
    expect(contact?.phone ?? null).toBe(BUSINESS_DETAILS.phone);
  });
});
