"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { ScreenHeader } from "@/components/bento/app-header";
import { BottomBar } from "@/components/bento/bottom-bar";
import { CakeImage } from "@/components/bento/cake-image";
import { BrandWordmark } from "@/components/bento/brand-mark";
import { Button } from "@/components/bento/button";
import { Card } from "@/components/bento/card";
import { Field, FieldHint, inputClasses } from "@/components/bento/field";
import { Icon } from "@/components/bento/icon";
import { InfoNote } from "@/components/bento/info-note";
import { useOrderDraft } from "@/components/bento/order-draft";
import { SummaryRow } from "@/components/bento/summary-row";
import { formatDayLabel, formatPrice } from "@/lib/format";
import { BUSINESS, DEMO_ORDER_NUMBER, draftCake } from "@/lib/mock-data";
import { cn } from "@/lib/utils";

export default function OrderSummaryPage() {
  const router = useRouter();
  const { draft, update } = useOrderDraft();
  const cake = draftCake(draft.cakeId);
  const price = formatPrice(cake.priceAgorot);

  function pay() {
    // TODO(stage 5): create a slot hold on the API, then redirect to the payment provider's page.
    // The order is created only by the provider's webhook, never here (CLAUDE.md).
    router.push(`/order/${DEMO_ORDER_NUMBER}`);
  }

  return (
    <>
      <ScreenHeader title="סיכום ותשלום" backHref={`/cakes/${cake.id}`} trailing={<BrandWordmark />} />
      <main className="flex-1 px-page-margin py-gutter-lg flex flex-col gap-gutter-lg">
        <Card className="p-gutter-md flex flex-col gap-gutter-sm">
          <header className="flex items-center gap-gutter-md pb-gutter-sm border-b border-light-outline-variant">
            <CakeImage
              cake={cake}
              width={128}
              height={128}
              className="w-16 h-16 rounded-md shrink-0"
            />
            <div className="flex-1 min-w-0">
              <h2 className="font-title text-title-md text-light-on-surface">{cake.fullName}</h2>
              <p className="font-label text-label-sm text-light-on-surface-variant">קוטר {BUSINESS.cakeDiameter}</p>
            </div>
            <span className="font-mono text-title-md text-light-on-surface tabular-nums">{price}</span>
          </header>
          <div className="flex flex-col gap-gutter-sm pt-gutter-xs">
            <SummaryRow label="איסוף עצמי" valueClassName="tabular-nums">
              {formatDayLabel(draft.pickupDate)} · {draft.pickupTime}
            </SummaryRow>
            <SummaryRow label="ברכה על העוגה">{draft.greeting ? `"${draft.greeting}"` : "ללא ברכה"}</SummaryRow>
            <SummaryRow
              label='סה"כ לתשלום'
              className="pt-gutter-sm border-t border-light-outline-variant"
              labelClassName="font-title text-title-md text-light-on-surface"
              valueClassName="font-title text-title-lg text-light-secondary tabular-nums"
            >
              {price}
            </SummaryRow>
          </div>
        </Card>
        <section className="flex flex-col gap-gutter-md">
          <h2 className="font-title text-title-md text-light-on-surface">פרטים לאישור הזמנה</h2>
          <Field label="שם מלא">
            <input
              type="text"
              autoComplete="name"
              value={draft.customerName}
              onChange={(e) => update({ customerName: e.target.value })}
              className={inputClasses}
            />
          </Field>
          <Field label="טלפון ל-SMS אישור">
            <input
              type="tel"
              dir="ltr"
              autoComplete="tel"
              value={draft.phone}
              onChange={(e) => update({ phone: e.target.value })}
              className={cn(inputClasses, "font-mono text-right")}
            />
            <FieldHint>נשלח אלייך SMS עם פרטי ההזמנה ועדכון כשהעוגה מוכנה</FieldHint>
          </Field>
        </section>
        {/* TODO(stage 5): when pickup is under cancellation_hours away, show "לא ניתנת לביטול" and save terms_accepted_at. */}
        <InfoNote
          icon="event_available"
          iconClassName="text-light-secondary"
          title="מדיניות ביטולים"
          className="border-light-secondary"
        >
          ביטול עד {BUSINESS.cancellationHours} שעות לפני שעת האיסוף מזכה בהחזר מלא. לאחר מכן אין החזר.{" "}
          <Link href="/cancellation" className="text-light-secondary underline">
            למדיניות הביטולים
          </Link>{" "}
          ·{" "}
          <Link href="/terms" className="text-light-secondary underline">
            תנאי השימוש
          </Link>
        </InfoNote>
      </main>
      <BottomBar>
        <div className="flex items-center justify-center gap-gutter-xs text-light-on-surface-variant">
          <Icon name="lock" className="text-label-lg" />
          <span className="font-label text-label-sm">התשלום מתבצע בדף הסליקה המאובטח של הספק</span>
        </div>
        <Button size="lg" block onClick={pay}>
          לתשלום {price}
        </Button>
      </BottomBar>
    </>
  );
}
