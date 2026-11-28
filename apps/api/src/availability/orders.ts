import type { CancellationPolicy, IsoDate, TimeOfDay } from "@bento/shared";
import { localToUtc } from "./time";
import type { OrderForPickupCheck, OrderStatus } from "./types";

const MS_PER_HOUR = 3_600_000;
const MS_PER_MINUTE = 60_000;

export interface CancellationInput {
  pickupDate: IsoDate;
  pickupTime: TimeOfDay;
  cancellationHours: number;
  timezone: string;
  now: Date;
}

/**
 * PRD story 8 / CLAUDE.md: if pickup is less than `cancellationHours` from now, the
 * order is not cancellable; the UI shows "לא ניתנת לביטול" and the customer must
 * confirm before paying (then `terms_accepted_at` is stored). Exactly on the
 * deadline still counts as cancellable.
 */
export function getCancellationPolicy(input: CancellationInput): CancellationPolicy {
  const pickup = localToUtc(input.pickupDate, input.pickupTime, input.timezone);
  const deadline = new Date(pickup.getTime() - input.cancellationHours * MS_PER_HOUR);
  const cancellable = input.now.getTime() <= deadline.getTime();
  return { cancellable, requiresConfirmation: !cancellable, cancelDeadline: deadline.toISOString() };
}

/** Statuses that the "not collected" job may move to `not_collected`. */
const AWAITING_PICKUP: readonly OrderStatus[] = ["in_preparation", "ready"];

export interface NotCollectedOptions {
  now: Date;
  /**
   * Minutes after the pickup time before an order counts as not collected.
   * TODO: the owner has not decided this yet (no default on purpose). Needs a decision in docs/decisions.md.
   */
  graceMinutes: number;
  timezone: string;
}

/**
 * Ids of orders still awaiting pickup whose pickup time + grace has passed
 * (PRD story 14, RFC R8). Input for the future "not collected" cron.
 * Uses the order's own copy of the pickup time.
 */
export function findOrdersNotCollected(orders: OrderForPickupCheck[], opts: NotCollectedOptions): string[] {
  if (!Number.isFinite(opts.graceMinutes) || opts.graceMinutes < 0) {
    throw new RangeError("graceMinutes must be a non-negative number");
  }
  const cutoff = opts.now.getTime() - opts.graceMinutes * MS_PER_MINUTE;
  return orders
    .filter((o) => AWAITING_PICKUP.includes(o.status))
    .filter((o) => localToUtc(o.pickupDate, o.pickupTime, opts.timezone).getTime() <= cutoff)
    .map((o) => o.id);
}
