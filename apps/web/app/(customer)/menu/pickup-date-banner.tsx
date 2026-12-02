"use client";

import { ButtonLink } from "@/components/bento/button";
import { Icon } from "@/components/bento/icon";
import { useOrderDraft } from "@/components/bento/order-draft";
import { pickupDateLabel } from "@/lib/format";

/** "איסוף לתאריך" box at the top of the menu. The date lives in the in-memory order draft. */
export function PickupDateBanner() {
  const { draft } = useOrderDraft();
  return (
    <section className="bg-light-surface-container-low rounded-lg p-gutter-md flex items-center justify-between gap-gutter-md border border-light-outline-variant">
      <div className="flex flex-col gap-gutter-xs">
        <span className="font-label text-label-sm text-light-on-surface-variant">איסוף לתאריך</span>
        <h1 className="font-headline text-headline-md text-light-on-surface">{pickupDateLabel(draft.pickupDate)}</h1>
      </div>
      <ButtonLink href="/date" variant="outline">
        <Icon name="calendar_today" className="text-title-md text-light-secondary" />
        <span>שינוי תאריך</span>
      </ButtonLink>
    </section>
  );
}
