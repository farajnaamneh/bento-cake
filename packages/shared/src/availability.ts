import { z } from "zod";

// Shared shapes for pickup availability (PRD story 3, RFC 4.3/4.4).
// Dates are calendar dates in the business timezone (Asia/Jerusalem), not instants.

const DATE_RE = /^(\d{4})-(\d{2})-(\d{2})$/;

function isRealCalendarDate(value: string): boolean {
  const m = DATE_RE.exec(value);
  if (!m) return false;
  const [y, mo, d] = [Number(m[1]), Number(m[2]), Number(m[3])];
  const probe = new Date(Date.UTC(y, mo - 1, d));
  return probe.getUTCFullYear() === y && probe.getUTCMonth() === mo - 1 && probe.getUTCDate() === d;
}

/** A calendar date, `YYYY-MM-DD`, that actually exists (no 2026-02-30). */
export const isoDateSchema = z
  .string()
  .regex(DATE_RE, "Expected YYYY-MM-DD")
  .refine(isRealCalendarDate, "Not a real calendar date");
export type IsoDate = z.infer<typeof isoDateSchema>;

/** A local wall-clock time, `HH:MM`, 24-hour. */
export const timeOfDaySchema = z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, "Expected HH:MM");
export type TimeOfDay = z.infer<typeof timeOfDaySchema>;

/**
 * Status of one pickup time on one date.
 * - available: can be chosen
 * - full: active orders + live holds >= capacity
 * - too_soon: less than min_prep_hours from now (or already passed)
 * - closed: the date is closed (weekly_hours or closed_dates)
 */
export const slotStatusSchema = z.enum(["available", "full", "too_soon", "closed"]);
export type SlotStatus = z.infer<typeof slotStatusSchema>;

/**
 * Status of one calendar day.
 * - open: at least one slot is available
 * - closed: closed weekday, closed date, or no active pickup times
 * - full: no slot is available and at least one is full
 * - too_soon: every slot is inside the minimum prep time
 * - past: the date is before today (business timezone)
 */
export const dayStatusSchema = z.enum(["open", "closed", "full", "too_soon", "past"]);
export type DayStatus = z.infer<typeof dayStatusSchema>;

// GET slots for a date
export const slotsForDateQuerySchema = z.object({ date: isoDateSchema });
export type SlotsForDateQuery = z.infer<typeof slotsForDateQuerySchema>;

export const slotSchema = z.object({
  pickupTimeId: z.uuid(),
  startTime: timeOfDaySchema,
  status: slotStatusSchema,
});
export type Slot = z.infer<typeof slotSchema>;

export const slotsForDateResponseSchema = z.object({
  date: isoDateSchema,
  dayStatus: dayStatusSchema,
  slots: z.array(slotSchema),
});
export type SlotsForDateResponse = z.infer<typeof slotsForDateResponseSchema>;

// GET calendar for a range
export const CALENDAR_DEFAULT_DAYS = 28;
export const CALENDAR_MAX_DAYS = 60;

export const calendarQuerySchema = z.object({
  /** First date to show. Omitted: today in the business timezone. */
  from: isoDateSchema.optional(),
  days: z.coerce.number().int().min(1).max(CALENDAR_MAX_DAYS).default(CALENDAR_DEFAULT_DAYS),
});
export type CalendarQuery = z.infer<typeof calendarQuerySchema>;

export const calendarDaySchema = z.object({
  date: isoDateSchema,
  status: dayStatusSchema,
});
export type CalendarDay = z.infer<typeof calendarDaySchema>;

export const calendarResponseSchema = z.object({
  days: z.array(calendarDaySchema),
  firstAvailableDate: isoDateSchema.nullable(),
});
export type CalendarResponse = z.infer<typeof calendarResponseSchema>;

// Cancellation rule shown before payment (PRD story 8).
export const cancellationPolicySchema = z.object({
  cancellable: z.boolean(),
  /** True when the UI must show "לא ניתנת לביטול" and require the customer to confirm. */
  requiresConfirmation: z.boolean(),
  /** Last instant (UTC, ISO 8601) at which a cancellation still gets a full refund. */
  cancelDeadline: z.iso.datetime(),
});
export type CancellationPolicy = z.infer<typeof cancellationPolicySchema>;

// GET cancellation rule and hold length for one slot, shown on the checkout screen.
export const pickupPolicyQuerySchema = z.object({
  date: isoDateSchema,
  pickupTimeId: z.uuid(),
});
export type PickupPolicyQuery = z.infer<typeof pickupPolicyQuerySchema>;

export const pickupPolicyResponseSchema = cancellationPolicySchema.extend({
  /** business_settings.cancellation_hours, for the rule text. */
  cancellationHours: z.number().int().nonnegative(),
  /** business_settings.hold_minutes: how long "לתשלום" keeps the slot. */
  holdMinutes: z.number().int().positive(),
});
export type PickupPolicyResponse = z.infer<typeof pickupPolicyResponseSchema>;
