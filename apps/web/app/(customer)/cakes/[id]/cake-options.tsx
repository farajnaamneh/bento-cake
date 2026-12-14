"use client";

import { useEffect, useState } from "react";
import { CAKE_MESSAGE_MAX, slotsForDateResponseSchema, type SlotsForDateResponse } from "@bento/shared";
import { ButtonLink } from "@/components/bento/button";
import { Field, FieldHint, inputClasses } from "@/components/bento/field";
import { InfoNote } from "@/components/bento/info-note";
import { useOrderDraft } from "@/components/bento/order-draft";
import { SlotPicker } from "@/components/bento/slot-picker";
import { apiFetch } from "@/lib/api";
import { pickupDateLabel } from "@/lib/format";
import { cn } from "@/lib/utils";
import { pickerSlots } from "./slots";

type Loaded = { date: string; slots: SlotsForDateResponse } | { date: string; error: true };

// Interactive part of the cake page: greeting, note and pickup time, kept in the in-memory order draft.
// The cake itself is loaded by the server page (page.tsx); pickup times come from the availability API.
export function CakeOptions({ cakeId }: { cakeId: string }) {
  const { draft, update } = useOrderDraft();
  const [loaded, setLoaded] = useState<Loaded | null>(null);
  const date = draft.pickupDate;

  // Opening a cake page directly (not from a card) still selects that cake.
  useEffect(() => {
    if (draft.cakeId !== cakeId) update({ cakeId });
  }, [cakeId, draft.cakeId, update]);

  useEffect(() => {
    if (!date) return;
    let cancelled = false;
    apiFetch(`/availability/slots?date=${date}`, slotsForDateResponseSchema)
      .then((slots) => !cancelled && setLoaded({ date, slots }))
      .catch(() => !cancelled && setLoaded({ date, error: true }));
    return () => {
      cancelled = true;
    };
  }, [date]);

  const current = loaded?.date === date ? loaded : null;
  const slots = current && "slots" in current ? current.slots : null;
  const shown = slots ? pickerSlots(slots) : [];

  // Drop a picked time that is no longer available on this date.
  useEffect(() => {
    if (!slots || !draft.pickupTimeId) return;
    const picked = slots.slots.find((s) => s.pickupTimeId === draft.pickupTimeId);
    if (picked?.status !== "available") update({ pickupTime: "", pickupTimeId: "" });
  }, [slots, draft.pickupTimeId, update]);

  function select(time: string) {
    const slot = slots?.slots.find((s) => s.startTime === time && s.status === "available");
    if (slot) update({ pickupTime: slot.startTime, pickupTimeId: slot.pickupTimeId });
  }

  return (
    <>
      <section className="flex flex-col gap-gutter-md">
        <Field label="ברכה על העוגה (אופציונלי)">
          <input
            type="text"
            maxLength={CAKE_MESSAGE_MAX}
            value={draft.greeting}
            placeholder="למשל: מזל טוב דנה"
            onChange={(e) => update({ greeting: e.target.value.slice(0, CAKE_MESSAGE_MAX) })}
            className={inputClasses}
          />
          <div className="flex items-center justify-between">
            <FieldHint>עד {CAKE_MESSAGE_MAX} תווים</FieldHint>
            <span className="font-label text-label-sm text-light-on-surface-variant tabular-nums">
              {draft.greeting.length}/{CAKE_MESSAGE_MAX}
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
        <div className="flex items-center justify-between gap-gutter-sm">
          <h3 className="font-label text-label-lg text-light-on-surface">שעת איסוף · {pickupDateLabel(date)}</h3>
          <ButtonLink href="/date" variant="outline" size="xs">
            שינוי תאריך
          </ButtonLink>
        </div>
        {!date ? (
          <InfoNote icon="info">בחרי תאריך איסוף כדי לראות שעות פנויות.</InfoNote>
        ) : !current ? (
          <p className="font-body text-body-md text-light-on-surface-variant">טוענים שעות…</p>
        ) : "error" in current ? (
          <InfoNote icon="error" iconClassName="text-light-error" className="border-light-error">
            לא הצלחנו לטעון את שעות האיסוף. נסי לרענן את הדף.
          </InfoNote>
        ) : shown.length === 0 ? (
          <InfoNote icon="event_busy">אין שעות פנויות בתאריך הזה. אפשר לבחור תאריך אחר.</InfoNote>
        ) : (
          <SlotPicker slots={shown} selected={draft.pickupTime} onSelect={select} />
        )}
      </section>
    </>
  );
}
