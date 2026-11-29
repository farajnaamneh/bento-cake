import type { SlotsForDateResponse } from "@bento/shared";

/**
 * Pickup times the picker shows (PRD story 3): available ones can be picked, full ones are shown
 * struck through. Times inside the minimum prep time, and every time on a closed day, are not shown.
 */
export function pickerSlots(response: SlotsForDateResponse): { time: string; full: boolean }[] {
  return response.slots
    .filter((s) => s.status === "available" || s.status === "full")
    .map((s) => ({ time: s.startTime, full: s.status === "full" }));
}
