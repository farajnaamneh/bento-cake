// Pure helpers for "לתשלום": build the hold request from the draft and turn API errors into Hebrew.
import { createHoldRequestSchema, HOLD_ERRORS, israeliMobileSchema, type CreateHoldRequest } from "@bento/shared";

export type HoldDraft = {
  cakeId: string;
  pickupDate: string;
  pickupTimeId: string;
  greeting: string;
  note: string;
  customerName: string;
  phone: string;
};

export type FieldErrors = { customerName?: string; phone?: string };

export function validateContact(draft: Pick<HoldDraft, "customerName" | "phone">): FieldErrors {
  const errors: FieldErrors = {};
  if (draft.customerName.trim().length < 2) errors.customerName = "צריך למלא שם";
  if (!israeliMobileSchema.safeParse(draft.phone).success) errors.phone = "צריך מספר נייד ישראלי, למשל 050-1234567";
  return errors;
}

/** The POST /api/holds body, or null when the draft is not complete. */
export function buildHoldRequest(draft: HoldDraft, nonCancellableAccepted: boolean): CreateHoldRequest | null {
  const body: CreateHoldRequest = {
    cakeId: draft.cakeId,
    pickupDate: draft.pickupDate,
    pickupTimeId: draft.pickupTimeId,
    cakeMessage: draft.greeting || undefined,
    customerNote: draft.note || undefined,
    customerName: draft.customerName,
    phone: draft.phone,
    // Pressing "לתשלום" under the shown cancellation rule accepts it (terms_accepted_at).
    termsAccepted: true,
    nonCancellableAccepted,
  };
  return createHoldRequestSchema.safeParse(body).success ? body : null;
}

/** What the customer sees when POST /api/holds fails. */
export function holdErrorMessage(status: number, code: string): string {
  if (code === HOLD_ERRORS.slotFull) return "השעה התמלאה הרגע. אפשר לבחור שעה אחרת.";
  if (code === HOLD_ERRORS.slotUnavailable) return "השעה הזו כבר לא זמינה להזמנה. אפשר לבחור שעה אחרת.";
  if (code === HOLD_ERRORS.nonCancellableNotAccepted) return 'צריך לאשר ש"ההזמנה לא ניתנת לביטול".';
  if (code === HOLD_ERRORS.cakeNotFound) return "העוגה הזו כבר לא בתפריט.";
  if (code === HOLD_ERRORS.pickupTimeNotFound) return "שעת האיסוף הזו כבר לא קיימת. אפשר לבחור שעה אחרת.";
  if (status === 400) return "חלק מהפרטים לא תקינים. בדקי את השם, הטלפון והברכה.";
  return "משהו השתבש. נסי שוב בעוד רגע.";
}

/** True when the customer should go back and pick another time. */
export function shouldPickAnotherTime(code: string): boolean {
  return code === HOLD_ERRORS.slotFull || code === HOLD_ERRORS.slotUnavailable || code === HOLD_ERRORS.pickupTimeNotFound;
}
