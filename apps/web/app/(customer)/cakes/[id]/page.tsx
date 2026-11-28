"use client";

import Image from "next/image";
import { notFound, useParams } from "next/navigation";
import { useEffect } from "react";
import { ScreenHeader } from "@/components/bento/app-header";
import { AskWhatsApp } from "@/components/bento/ask-whatsapp";
import { BottomBar } from "@/components/bento/bottom-bar";
import { ButtonLink } from "@/components/bento/button";
import { Field, FieldHint, inputClasses } from "@/components/bento/field";
import { useOrderDraft } from "@/components/bento/order-draft";
import { SlotPicker } from "@/components/bento/slot-picker";
import { formatDayLabel, formatPrice } from "@/lib/format";
import { BUSINESS, findCake, PICKUP_SLOTS } from "@/lib/mock-data";
import { cn } from "@/lib/utils";

export default function CakeCustomizationPage() {
  const { id } = useParams<{ id: string }>();
  const cake = findCake(id);
  const { draft, update } = useOrderDraft();

  // Opening a cake page directly (not from a card) still selects that cake.
  useEffect(() => {
    if (cake && draft.cakeId !== cake.id) update({ cakeId: cake.id });
  }, [cake, draft.cakeId, update]);

  if (!cake) notFound();
  const price = formatPrice(cake.priceAgorot);

  return (
    <>
      <ScreenHeader
        title="התאמת עוגה ושעת איסוף"
        backHref="/menu"
        backLabel="חזרה לתפריט"
        trailing={<span className="font-mono text-title-md text-light-secondary tabular-nums">{price}</span>}
      />
      <main className="flex-1 px-page-margin py-gutter-md flex flex-col gap-gutter-md">
        <Image
          src={cake.imageUrl}
          alt={cake.fullName}
          width={800}
          height={352}
          sizes="448px"
          priority
          className="w-full h-44 rounded-lg object-cover bg-light-surface-container border border-light-secondary"
        />
        <section className="flex flex-col gap-gutter-sm">
          <div className="flex items-center justify-between gap-gutter-sm">
            <h2 className="font-headline text-headline-lg text-light-on-surface">{cake.fullName}</h2>
            <span className="font-label text-label-sm text-light-on-secondary-container bg-light-secondary-container rounded-full px-gutter-sm py-gutter-xs">
              קוטר {BUSINESS.cakeDiameter}
            </span>
          </div>
          <p className="font-body text-body-md text-light-on-surface-variant text-pretty">{cake.fullDesc}</p>
          <div className="bg-light-surface-container-low rounded-lg p-gutter-md flex items-center justify-between gap-gutter-sm border border-light-outline-variant">
            <div className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-md text-light-on-surface">אלרגנים</span>
              <span className="font-body text-body-md text-light-on-surface-variant">{cake.allergens}</span>
            </div>
            <AskWhatsApp />
          </div>
        </section>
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
      </main>
      <BottomBar>
        <ButtonLink href="/checkout" size="lg" block>
          לסיכום הזמנה · {price}
        </ButtonLink>
      </BottomBar>
    </>
  );
}
