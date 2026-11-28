"use client";

import { AppHeader } from "@/components/bento/app-header";
import { AskWhatsApp } from "@/components/bento/ask-whatsapp";
import { BrandMark } from "@/components/bento/brand-mark";
import { ButtonLink } from "@/components/bento/button";
import { CakeCard } from "@/components/bento/cake-card";
import { Icon } from "@/components/bento/icon";
import { useOrderDraft } from "@/components/bento/order-draft";
import { formatDayLabel } from "@/lib/format";
import { CAKES } from "@/lib/mock-data";

// Diet filter chips from the prototype are v2 (PRD). Diet info stays as a badge on each card.
export default function CakeCatalogPage() {
  const { draft } = useOrderDraft();

  return (
    <>
      <AppHeader>
        <BrandMark href="/" iconClassName="text-light-secondary" />
        <AskWhatsApp />
      </AppHeader>
      <main className="flex-1 px-page-margin py-gutter-md flex flex-col gap-gutter-md">
        <section className="bg-light-surface-container-low rounded-lg p-gutter-md flex items-center justify-between gap-gutter-md border border-light-outline-variant">
          <div className="flex flex-col gap-gutter-xs">
            <span className="font-label text-label-sm text-light-on-surface-variant">איסוף לתאריך</span>
            <h1 className="font-headline text-headline-md text-light-on-surface">{formatDayLabel(draft.pickupDate)}</h1>
          </div>
          <ButtonLink href="/date" variant="outline">
            <Icon name="calendar_today" className="text-title-md text-light-secondary" />
            <span>שינוי תאריך</span>
          </ButtonLink>
        </section>
        <section className="grid grid-cols-2 gap-gutter-sm items-stretch">
          {CAKES.map((cake) => (
            <CakeCard key={cake.id} cake={cake} variant="menu" />
          ))}
        </section>
      </main>
    </>
  );
}
