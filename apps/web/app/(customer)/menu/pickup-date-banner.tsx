"use client";

import { ButtonLink } from "@/components/bento/button";
import { Icon } from "@/components/bento/icon";
import { useOrderDraft } from "@/components/bento/order-draft";
import { pickupDateLabel } from "@/lib/format";
import { WIDE_LAYOUT } from "@/lib/wide-layout";

/** "איסוף לתאריך" box at the top of the menu. The date lives in the in-memory order draft. */
export function PickupDateBanner() {
  const { draft } = useOrderDraft();
  // With the desktop layout the menu has its own title (menu/page.tsx), so the date is a section heading.
  const Heading = WIDE_LAYOUT ? "h2" : "h1";
  return (
    <section className="bg-light-surface-container-low rounded-[2px] p-gutter-md flex items-center justify-between gap-gutter-md wide:px-gutter-lg wide-lg:col-start-1 wide-lg:row-start-2 wide-lg:flex-col wide-lg:items-stretch wide-lg:p-gutter-lg">
      <div className="flex flex-col gap-gutter-xs">
        <span className="font-label text-label-sm text-light-on-surface-variant">איסוף לתאריך</span>
        <Heading className="font-headline text-headline-md text-light-on-surface">{pickupDateLabel(draft.pickupDate)}</Heading>
      </div>
      <ButtonLink href="/date" variant="outline">
        <Icon name="calendar_today" className="text-title-md text-light-secondary" />
        <span>שינוי תאריך</span>
      </ButtonLink>
    </section>
  );
}
