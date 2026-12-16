import { ABOUT, BUSINESS_DETAILS, businessDetail, realValue, type AboutContent, type BusinessDetails } from "./business";
import { whatsappHref } from "./format";

/** Anchors of the home page sections, used by the navigation links. */
export const ABOUT_ID = "about";
export const CONTACT_ID = "contact";

export type HomeSectionsData = {
  about: { text: string; photo: AboutContent["photo"] } | null;
  contact: { address: string | null; phone: string | null; email: string | null; whatsapp: string | null } | null;
  /** One link per section above that exists. */
  navLinks: { href: string; label: string }[];
};

type Sources = { about: AboutContent; details: BusinessDetails; whatsapp: string | null };

/**
 * Which optional home sections exist, and the navigation links that go with them.
 * The home page and the menu both read this, so a link never points to a hidden section.
 * Values come only from lib/business.ts and the WhatsApp number, never from the API settings (they hold demo data).
 */
export function homeSections({
  about = ABOUT,
  details = BUSINESS_DETAILS,
  whatsapp = whatsappHref(),
}: Partial<Sources> = {}): HomeSectionsData {
  const text = realValue(about.text);
  const contact = {
    address: businessDetail("pickupAddress", details),
    phone: businessDetail("phone", details),
    email: businessDetail("email", details),
    whatsapp: realValue(whatsapp),
  };
  const hasContact = Object.values(contact).some((value) => value !== null);

  return {
    about: text ? { text, photo: about.photo } : null,
    contact: hasContact ? contact : null,
    navLinks: [
      ...(text ? [{ href: `/#${ABOUT_ID}`, label: "על המאפייה" }] : []),
      ...(hasContact ? [{ href: `/#${CONTACT_ID}`, label: "איסוף וקשר" }] : []),
    ],
  };
}
