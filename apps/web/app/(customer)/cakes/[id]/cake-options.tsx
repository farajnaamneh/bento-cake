"use client";

import { useEffect } from "react";
import { Field, FieldHint, inputClasses } from "@/components/bento/field";
import { useOrderDraft } from "@/components/bento/order-draft";
import { SlotPicker } from "@/components/bento/slot-picker";
import { formatDayLabel } from "@/lib/format";
import { BUSINESS, PICKUP_SLOTS } from "@/lib/mock-data";
import { cn } from "@/lib/utils";

// Interactive part of the cake page: greeting, note and pickup time, kept in the in-memory order draft.
// The cake itself is loaded by the server page (page.tsx). Slots are still demo data until the
// availability API is wired here.
export function CakeOptions({ cakeId }: { cakeId: string }) {
  const { draft, update } = useOrderDraft();

  // Opening a cake page directly (not from a card) still selects that cake.
  useEffect(() => {
    if (draft.cakeId !== cakeId) update({ cakeId });
  }, [cakeId, draft.cakeId, update]);

  return (
    <>
      <section className="flex flex-col gap-gutter-md">
        <Field label="ברכה על העוגה (אופציונלי)">
          <input
            type="text"
            maxLength={BUSINESS.greetingMaxLength}
            value={draft.greeting}
            placeholder="למשל: מזל טוב דנה"
            onChange={(e) => update({ greeting: e.target.value })}
            className={inputClasses}
          />
          <div className="flex items-center justify-between">
            <FieldHint>עד {BUSINESS.greetingMaxLength} תווים</FieldHint>
            <span className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
              {draft.greeting.length}/{BUSINESS.greetingMaxLength}
            </span>
          </div>
        </Field>
        <Field label="הערה לאופה (אופציונלי)">
          <textarea
            rows={2}
            value={draft.note}
            placeholder="צבע קרם מועדף או בקשה מיוחדת"
            onChange={(e) => update({ note: e.target.value })}
            className={cn(inputClasses, "text-body-md")}
          />
          <FieldHint className="text-light-error">לא לכתוב כאן מידע רפואי. על אלרגיות שאלו אותנו</FieldHint>
        </Field>
      </section>
      <section className="flex flex-col gap-gutter-sm">
        <div className="flex items-center justify-between">
          <h3 className="font-label text-label-lg text-light-on-surface">
            שעת איסוף · {formatDayLabel(draft.pickupDate)}
          </h3>
          <span className="font-label text-label-sm text-light-on-surface-variant">
            עד {BUSINESS.capacityPerSlot} בשעה
          </span>
        </div>
        <SlotPicker slots={PICKUP_SLOTS} selected={draft.pickupTime} onSelect={(t) => update({ pickupTime: t })} />
      </section>
    </>
  );
}
