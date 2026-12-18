"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { cakeResponseSchema, type Cake } from "@bento/shared";
import { AskWhatsApp } from "@/components/bento/ask-whatsapp";
import { ButtonLink } from "@/components/bento/button";
import { Card } from "@/components/bento/card";
import { Icon } from "@/components/bento/icon";
import { InfoNote } from "@/components/bento/info-note";
import { SiteHeader } from "@/components/bento/site-header";
import { BusinessDetail } from "@/components/bento/legal";
import { useOrderDraft } from "@/components/bento/order-draft";
import { SummaryRow } from "@/components/bento/summary-row";
import { apiFetch } from "@/lib/api";
import { pickupDateLabel } from "@/lib/format";
import { cn } from "@/lib/utils";
import { wideNarrowBand } from "@/lib/wide-layout";

/** Shown when the draft's cake can't be loaded (no draft, API down, or the cake left the menu). */
const UNKNOWN_CAKE = "העוגה שבחרת";

/** The draft's cake from the API: undefined while loading, null when it can't be loaded. */
function useDraftCake(cakeId: string): Cake | null | undefined {
  const [loaded, setLoaded] = useState<{ id: string; cake: Cake | null } | null>(null);
  useEffect(() => {
    if (!cakeId) return;
    let cancelled = false;
    apiFetch(`/cakes/${encodeURIComponent(cakeId)}`, cakeResponseSchema)
      .then(({ cake }) => !cancelled && setLoaded({ id: cakeId, cake }))
      .catch(() => !cancelled && setLoaded({ id: cakeId, cake: null }));
    return () => {
      cancelled = true;
    };
  }, [cakeId]);
  if (!cakeId) return null;
  return loaded?.id === cakeId ? loaded.cake : undefined;
}

// TODO(stage 5): load the order by id from the API (created by the payment webhook).
export default function OrderConfirmationPage() {
  const { id } = useParams<{ id: string }>();
  const { draft } = useOrderDraft();
  const cake = useDraftCake(draft.cakeId);

  return (
    <>
      <SiteHeader />
      <main className={cn("flex-1 px-page-margin py-gutter-xl flex flex-col gap-gutter-lg wide:pt-[56px] wide:pb-[64px]", wideNarrowBand)}>
        <section className="flex flex-col items-center text-center gap-gutter-sm">
          <div className="w-16 h-16 rounded-full bg-light-secondary text-light-on-secondary flex items-center justify-center">
            <Icon name="check" className="text-display-lg-mobile" />
          </div>
          <h1 className="font-display text-display-lg-mobile text-ink">העוגה שלך שמורה</h1>
          <div className="inline-flex items-center gap-gutter-xs bg-light-secondary-container rounded-full px-gutter-md py-gutter-xs">
            <span className="font-label text-label-md text-light-on-secondary-container">מספר הזמנה</span>
            <span className="font-label text-label-md text-light-on-secondary-container tabular-nums">#{id}</span>
          </div>
        </section>
        <Card className="p-gutter-md flex flex-col gap-gutter-sm">
          <SummaryRow label="עוגה" divider valueClassName="font-title text-title-md">
            {cake === undefined ? "טוענים…" : (cake?.name ?? UNKNOWN_CAKE)}
            {cake?.sizeLabel ? (
              <span className="block font-label text-label-sm font-normal text-light-on-surface-variant">{cake.sizeLabel}</span>
            ) : null}
          </SummaryRow>
          <SummaryRow label="תאריך ושעת איסוף" divider valueClassName="tabular-nums">
            {pickupDateLabel(draft.pickupDate)} · {draft.pickupTime}
          </SummaryRow>
          <SummaryRow label="ברכה" divider>
            {draft.greeting ? `"${draft.greeting}"` : "ללא ברכה"}
          </SummaryRow>
          <SummaryRow label="כתובת לאיסוף">
            <BusinessDetail field="pickupAddress" missing="כתובת האיסוף" />
          </SummaryRow>
        </Card>
        <InfoNote icon="sms" iconClassName="text-light-tertiary">
          אישור הזמנה עם כל הפרטים נשלח ב-SMS למספר{" "}
          <span className="font-label text-body-md text-light-on-surface tabular-nums">{draft.phone}</span>.
        </InfoNote>
        <div className="flex flex-col gap-gutter-sm mt-auto wide:mt-gutter-sm">
          <ButtonLink href="/menu" size="lg" block>
            חזרה לתפריט
          </ButtonLink>
          <AskWhatsApp label="שאלה או בקשת ביטול?" size="md" block />
        </div>
      </main>
    </>
  );
}
