import type { IsoDate, TimeOfDay } from "@bento/shared";

// Plain-data inputs for the availability rules. Names follow docs/db-schema.md
// (camelCase). No Prisma types: the DB layer maps its rows into these.

/** `order_status` enum, docs/db-schema.md. */
export type OrderStatus =
  | "in_preparation"
  | "ready"
  | "collected"
  | "not_collected"
  | "cancel_requested"
  | "cancelled_refunded";

/** `hold_status` enum, docs/db-schema.md. */
export type HoldStatus = "active" | "converted" | "expired" | "released";

/** Subset of `business_settings` the rules need. */
export interface BusinessSettings {
  minPrepHours: number;
  cancellationHours: number;
  timezone: string;
}

/** A `weekly_hours` row. A weekday with no row counts as closed. */
export interface WeeklyHours {
  dayOfWeek: number; // 0 = Sunday .. 6 = Saturday
  isOpen: boolean;
}

/** A `pickup_times` row. */
export interface PickupTime {
  id: string;
  startTime: TimeOfDay;
  capacity: number;
  isActive: boolean;
}

/** Number of orders with one status on one (date, pickup time). A GROUP BY of `orders`. */
export interface SlotOrderCount {
  pickupDate: IsoDate;
  pickupTimeId: string;
  status: OrderStatus;
  count: number;
}

/** A `slot_holds` row (only the columns the rules need). */
export interface SlotHold {
  pickupDate: IsoDate;
  pickupTimeId: string;
  status: HoldStatus;
  expiresAt: Date;
}

export interface AvailabilityInput {
  settings: BusinessSettings;
  weeklyHours: WeeklyHours[];
  /** `closed_dates.date` values. */
  closedDates: IsoDate[];
  pickupTimes: PickupTime[];
  orderCounts: SlotOrderCount[];
  holds: SlotHold[];
  /** The current UTC instant. */
  now: Date;
}

/** An order as the "not collected" check needs it. `pickupTime` is the order's own copy. */
export interface OrderForPickupCheck {
  id: string;
  status: OrderStatus;
  pickupDate: IsoDate;
  pickupTime: TimeOfDay;
}
