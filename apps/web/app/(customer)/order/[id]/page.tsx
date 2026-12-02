"use client";

import { useParams } from "next/navigation";
import { AppHeader } from "@/components/bento/app-header";
import { AskWhatsApp } from "@/components/bento/ask-whatsapp";
import { BrandMark } from "@/components/bento/brand-mark";
import { ButtonLink } from "@/components/bento/button";
import { Card } from "@/components/bento/card";
import { Icon } from "@/components/bento/icon";
import { InfoNote } from "@/components/bento/info-note";
import { MissingDetail } from "@/components/bento/legal";
import { useOrderDraft } from "@/components/bento/order-draft";
import { SummaryRow } from "@/components/bento/summary-row";
import { BUSINESS_DETAILS } from "@/lib/business";
import { formatDayLabel } from "@/lib/format";
import { draftCake } from "@/lib/mock-data";

// TODO(stage 5): load the order by id from the API (created by the payment webhook).
export default function OrderConfirmationPage() {
  const { id } = useParams<{ id: string }>();
  const { draft } = useOrderDraft();
  const cake = draftCake(draft.cakeId);

  return (
    <>
      <AppHeader className="justify-center">
        <BrandMark href="/" />
      </AppHeader>
      <main className="flex-1 px-page-margin py-gutter-xl flex flex-col gap-gutter-lg">
        <section className="flex flex-col items-center text-center gap-gutter-sm">
          <div className="w-16 h-16 rounded-full bg-light-secondary text-light-on-secondary flex items-center justify-center">
            <Icon name="check" className="text-display-lg-mobile" />
          </div>
          <h1 className="font-display text-display-lg-mobile text-light-on-surface">העוגה שלך שמורה</h1>
          <div className="inline-flex items-center gap-gutter-xs bg-light-secondary-container rounded-full px-gutter-md py-gutter-xs">
            <span className="font-label text-label-md text-light-on-secondary-container">מספר הזמנה</span>
            <span className="font-mono text-mono-sm text-light-on-secondary-container tabular-nums">#{id}</span>
          </div>
        </section>
        <Card className="p-gutter-md flex flex-col gap-gutter-sm">
          <SummaryRow label="עוגה" divider valueClassName="font-title text-title-md">
            {cake.fullName}
          </SummaryRow>
          <SummaryRow label="תאריך ושעת איסוף" divider valueClassName="tabular-nums">
            {formatDayLabel(draft.pickupDate)} · {draft.pickupTime}
          </SummaryRow>
          <SummaryRow label="ברכה" divider>
            {draft.greeting ? `"${draft.greeting}"` : "ללא ברכה"}
          </SummaryRow>
          <SummaryRow label="כתובת לאיסוף">
            {BUSINESS_DETAILS.pickupAddress ?? <MissingDetail>כתובת האיסוף</MissingDetail>}
          </SummaryRow>
        </Card>
        <InfoNote icon="sms" iconClassName="text-light-tertiary">
          אישור הזמנה עם כל הפרטים נשלח ב-SMS למספר{" "}
          <span className="font-mono text-mono-sm text-light-on-surface tabular-nums">{draft.phone}</span>.
        </InfoNote>
        <div className="flex flex-col gap-gutter-sm mt-auto">
          <ButtonLink href="/menu" size="lg" block>
            חזרה לתפריט
          </ButtonLink>
          <AskWhatsApp label="שאלה או בקשת ביטול?" size="md" block />
        </div>
      </main>
    </>
  );
}
