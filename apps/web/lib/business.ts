// Business identity shown to customers before they order (Consumer Protection Law s.14C, seller details).
// The owner fills these in before launch. null = not provided yet: screens then show a "missing" marker
// or hide the detail, never a made-up value (compliance audit 2026-12-02, finding 3).

export type BusinessDetails = {
  /** Registered business name. */
  legalName: string | null;
  /** Company number (ח.פ.) or licensed dealer number (עוסק מורשה). */
  registrationNumber: string | null;
  /** Full pickup address, shown on the order confirmation. */
  pickupAddress: string | null;
  /** Short pickup address for the home page footer. */
  pickupAddressShort: string | null;
  phone: string | null;
  email: string | null;
};

export const BUSINESS_DETAILS: BusinessDetails = {
  legalName: null,
  registrationNumber: null,
  pickupAddress: null,
  pickupAddressShort: null,
  phone: null,
  email: null,
};
