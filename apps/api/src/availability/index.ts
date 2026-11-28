// Pure availability rules (PRD stories 3, 7, 8, 14). No DB, no HTTP.
export * from "./types";
export { addDays, localDateOf, localToUtc, weekdayOf } from "./time";
export { CAPACITY_ORDER_STATUSES, countsTowardCapacity, getCalendar, getSlotsForDate, holdIsLive } from "./slots";
export type { SlotAvailability, SlotsForDate } from "./slots";
export { findOrdersNotCollected, getCancellationPolicy } from "./orders";
export type { CancellationInput, NotCollectedOptions } from "./orders";
