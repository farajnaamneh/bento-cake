// Business identity shown to customers before they order (Consumer Protection Law s.14C, seller details).
// The owner fills these in before launch. null = not provided yet: screens then show a "missing" marker
// or hide the detail, never a made-up value (compliance audit 2026-12-02, findings 3 and 4).
// Legal pages read these through <BusinessDetail> (components/bento/legal.tsx), so filling a value here
// updates every page at once.

export type BusinessDetails = {
  /** Registered business name. */
  legalName: string | null;
  /** Company number (ח.פ.) or licensed dealer number (עוסק מורשה). */
  registrationNumber: string | null;
  /** Registered business address (may equal the pickup address). */
  businessAddress: string | null;
  /** Full pickup address, shown on the order confirmation and in the terms. */
  pickupAddress: string | null;
  /** Short pickup address for the home page footer. */
  pickupAddressShort: string | null;
  phone: string | null;
  /** Contact email, also used for cancellation, privacy and accessibility requests. */
  email: string | null;
};

export type BusinessField = keyof BusinessDetails;

export const BUSINESS_DETAILS: BusinessDetails = {
  legalName: null,
  registrationNumber: null,
  businessAddress: null,
  pickupAddress: null,
  pickupAddressShort: null,
  phone: null,
  email: null,
};

export type AboutContent = {
  /** The bakery's own words for "על המאפייה" on the home page. The section stays hidden while this is null. */
  text: string | null;
  /** Optional photo beside the text, from public/. */
  photo: { src: string; alt: string } | null;
};

export const ABOUT: AboutContent = { text: null, photo: null };

// Leftovers that must never reach a customer: "[...]" markers, unfinished wording, the demo address and
// phone numbers such as 050-0000000. This cannot recognise every invented value, so the owner still confirms.
const PLACEHOLDER_PATTERNS = [/[[\]]/, /\bdemo\b/i, /חסר/, /להשלמה/, /דיזנגוף 112/, /0(?:[-\s]?0){6}(?!\d)/];

export function isPlaceholder(value: string): boolean {
  return PLACEHOLDER_PATTERNS.some((pattern) => pattern.test(value));
}

/** The trimmed value, or null when it is missing, blank or a placeholder. */
export function realValue(value: string | null): string | null {
  const trimmed = value?.trim();
  return trimmed && !isPlaceholder(trimmed) ? trimmed : null;
}

/** The detail to show, or null when the owner has not provided it (blank and placeholder values count as missing). */
export function businessDetail(field: BusinessField, details: BusinessDetails = BUSINESS_DETAILS): string | null {
  return realValue(details[field]);
}
