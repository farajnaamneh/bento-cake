import { z } from "zod";
import { isoDateSchema } from "./availability";

// POST /api/holds: the customer pressed "לתשלום". Creates a slot hold only (D-42):
// no order and no payment are created here. Orders come only from the provider's webhook.

export const CAKE_MESSAGE_MAX = 25;
export const CUSTOMER_NOTE_MAX = 500;
export const CUSTOMER_NAME_MAX = 60;

/**
 * Israeli mobile number. Accepts "0501234567", "050-123-4567", "050 1234567", "+972501234567", "972-50-1234567".
 * Normalized to "050-1234567", the form used in the customers table, so one phone is one customer.
 */
export const israeliMobileSchema = z
  .string()
  .transform((raw) => raw.replace(/[\s\-()]/g, "").replace(/^\+?972/, "0"))
  .pipe(z.string().regex(/^05\d{8}$/, "Expected an Israeli mobile number"))
  .transform((digits) => `${digits.slice(0, 3)}-${digits.slice(3)}`);

const optionalText = (max: number) =>
  z
    .string()
    .trim()
    .max(max)
    .optional()
    .transform((v) => (v ? v : undefined));

export const createHoldRequestSchema = z.object({
  cakeId: z.uuid(),
  pickupDate: isoDateSchema,
  pickupTimeId: z.uuid(),
  cakeMessage: optionalText(CAKE_MESSAGE_MAX),
  customerNote: optionalText(CUSTOMER_NOTE_MAX),
  customerName: z.string().trim().min(2).max(CUSTOMER_NAME_MAX),
  phone: israeliMobileSchema,
  /** The cancellation rule was shown and accepted. Always required. */
  termsAccepted: z.literal(true),
  /**
   * Pickup is less than cancellation_hours away, and the customer confirmed "לא ניתנת לביטול".
   * Required in that case only (PRD story 8); the server checks.
   */
  nonCancellableAccepted: z.boolean().optional().default(false),
});
export type CreateHoldRequest = z.input<typeof createHoldRequestSchema>;
export type CreateHoldInput = z.output<typeof createHoldRequestSchema>;

/** 201 response. `payment` stays "unavailable" until a payment provider is chosen (D-42). */
export const createHoldResponseSchema = z.object({
  holdId: z.uuid(),
  expiresAt: z.iso.datetime(),
  holdMinutes: z.number().int().positive(),
  payment: z.literal("unavailable"),
});
export type CreateHoldResponse = z.infer<typeof createHoldResponseSchema>;

/** Error codes POST /api/holds returns in `{ error }`. */
export const HOLD_ERRORS = {
  invalidInput: "invalid_input", // 400
  nonCancellableNotAccepted: "non_cancellable_not_accepted", // 400
  cakeNotFound: "cake_not_found", // 404
  pickupTimeNotFound: "pickup_time_not_found", // 404
  slotUnavailable: "slot_unavailable", // 409: closed date or too soon
  slotFull: "slot_full", // 409
} as const;
