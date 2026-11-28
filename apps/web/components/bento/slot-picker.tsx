"use client";

import type { PickupSlot } from "@/lib/mock-data";
import { Choice } from "./choice";

type SlotPickerProps = {
  slots: readonly PickupSlot[];
  selected: string;
  onSelect: (time: string) => void;
};

/** Pickup time grid. Full slots are struck through and cannot be picked. */
export function SlotPicker({ slots, selected, onSelect }: SlotPickerProps) {
  return (
    <div className="grid grid-cols-3 gap-gutter-sm">
      {slots.map((slot) =>
        slot.full ? (
          <Choice
            key={slot.time}
            shape="slot"
            state="disabled"
            className="border border-light-outline-variant px-gutter-sm font-label text-label-sm"
          >
            {slot.time} מלא
          </Choice>
        ) : (
          <Choice
            key={slot.time}
            shape="slot"
            state={slot.time === selected ? "selected" : "idle"}
            className={slot.time === selected ? "border border-light-primary" : undefined}
            onClick={() => onSelect(slot.time)}
          >
            {slot.time}
          </Choice>
        ),
      )}
    </div>
  );
}
