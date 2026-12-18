"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  cakeResponseSchema,
  createHoldResponseSchema,
  pickupPolicyResponseSchema,
  type Cake,
  type CreateHoldResponse,
  type PickupPolicyResponse,
} from "@bento/shared";
import { ScreenHeader } from "@/components/bento/app-header";
import { BottomBar } from "@/components/bento/bottom-bar";
import { Button, ButtonLink } from "@/components/bento/button";
import { CakeImage } from "@/components/bento/cake-image";
import { Card } from "@/components/bento/card";
import { Field, FieldHint, inputClasses } from "@/components/bento/field";
import { Icon } from "@/components/bento/icon";
import { InfoNote } from "@/components/bento/info-note";
import { useOrderDraft } from "@/components/bento/order-draft";
import { SummaryRow } from "@/components/bento/summary-row";
import { WideBox } from "@/components/bento/wide-box";
import { ApiError, apiFetch } from "@/lib/api";
import { formatDayLabel, formatPrice } from "@/lib/format";
import { cn } from "@/lib/utils";
import { wideFlowBand, wideNarrowBand } from "@/lib/wide-layout";
import { buildHoldRequest, holdErrorMessage, shouldPickAnotherTime, validateContact, type FieldErrors } from "./hold-request";

type Loaded = { cake: Cake; policy: PickupPolicyResponse } | { error: true };
type Submit =
  | { state: "idle" }
  | { state: "sending" }
  | { state: "held"; hold: CreateHoldResponse }
  | { state: "failed"; message: string; pickAgain: boolean };

export default function OrderSummaryPage() {
  const { draft, update } = useOrderDraft();
  const ready = Boolean(draft.cakeId && draft.pickupTimeId);
  const [loaded, setLoaded] = useState<Loaded | null>(null);
  const [nonCancellableAccepted, setNonCancellableAccepted] = useState(false);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [submit, setSubmit] = useState<Submit>({ state: "idle" });

  // The cake (name, price) and the cancellation rule come from the API, never from the browser.
  useEffect(() => {
    if (!ready) return;
    let cancelled = false;
    Promise.all([
      apiFetch(`/cakes/${encodeURIComponent(draft.cakeId)}`, cakeResponseSchema),
      apiFetch(
        `/availability/policy?date=${draft.pickupDate}&pickupTimeId=${draft.pickupTimeId}`,
        pickupPolicyResponseSchema,
      ),
    ])
      .then(([{ cake }, policy]) => !cancelled && setLoaded({ cake, policy }))
      .catch(() => !cancelled && setLoaded({ error: true }));
    return () => {
      cancelled = true;
    };
  }, [ready, draft.cakeId, draft.pickupDate, draft.pickupTimeId]);

  const backHref = draft.cakeId ? `/cakes/${draft.cakeId}` : "/menu";

  if (!ready) {
    return (
      <>
        <ScreenHeader title="סיכום ותשלום" backHref={backHref} wideBand={wideNarrowBand} />
        <main className={cn("flex-1 px-page-margin py-gutter-lg flex flex-col gap-gutter-lg wide:pb-[64px]", wideNarrowBand)}>
          <InfoNote icon="info">עוד לא נבחרו עוגה ושעת איסוף.</InfoNote>
          <ButtonLink href={backHref} size="lg" block>
            {draft.cakeId ? "לבחירת שעת איסוף" : "לתפריט"}
          </ButtonLink>
        </main>
      </>
    );
  }

  const cake = loaded && "cake" in loaded ? loaded.cake : null;
  const policy = loaded && "policy" in loaded ? loaded.policy : null;
  const price = cake ? formatPrice(cake.priceAgorot) : "";
  const mustConfirm = policy?.requiresConfirmation ?? false;
  const held = submit.state === "held" ? submit.hold : null;
  const canPay = Boolean(cake && policy) && (!mustConfirm || nonCancellableAccepted) && submit.state !== "sending" && !held;

  async function pay() {
    const fieldErrors = validateContact(draft);
    setErrors(fieldErrors);
    if (Object.keys(fieldErrors).length > 0) return;
    const body = buildHoldRequest(draft, nonCancellableAccepted);
    if (!body) {
      setSubmit({ state: "failed", message: holdErrorMessage(400, "invalid_input"), pickAgain: false });
      return;
    }
    setSubmit({ state: "sending" });
    try {
      // Creates a slot hold only. The order is created by the payment provider's webhook, never here.
      const hold = await apiFetch("/holds", createHoldResponseSchema, { method: "POST", body: JSON.stringify(body) });
      setSubmit({ state: "held", hold });
    } catch (error) {
      const status = error instanceof ApiError ? error.status : 0;
      const code = error instanceof ApiError ? error.code : "request_failed";
      setSubmit({ state: "failed", message: holdErrorMessage(status, code), pickAgain: shouldPickAnotherTime(code) });
    }
  }

  return (
    <>
      <ScreenHeader title="סיכום ותשלום" backHref={backHref} />
      {/* Desktop from 1024px (plan, section b): the details form and the policies on the right; the order summary,
          the messages about paying and the pay button on the left. The code keeps the phone order: main spans both
          columns and passes them on (subgrid), so the pay button, outside main, can sit under the summary. */}
      <WideBox
        className={cn(
          "flex-1 flex flex-col wide:pb-[64px] wide-lg:grid wide-lg:grid-cols-[minmax(0,1fr)_400px] wide-lg:grid-rows-[repeat(6,auto)_1fr] wide-lg:gap-x-[48px]",
          wideFlowBand,
        )}
      >
      <main className="flex-1 px-page-margin py-gutter-lg flex flex-col gap-gutter-lg wide:px-0 wide-lg:col-start-1 wide-lg:row-start-1 wide-lg:col-span-2 wide-lg:row-span-7 wide-lg:grid wide-lg:grid-cols-subgrid wide-lg:grid-rows-subgrid wide-lg:gap-x-[48px] wide-lg:gap-y-0 wide-lg:pb-0">
        {loaded && "error" in loaded ? (
          <InfoNote
            icon="error"
            iconClassName="text-light-error"
            className="border-light-error wide-lg:col-span-2 wide-lg:row-start-1 wide-lg:mb-gutter-lg"
          >
            לא הצלחנו לטעון את פרטי ההזמנה. ייתכן שהשעה כבר לא זמינה.{" "}
            <Link href={backHref} className="text-light-secondary underline">
              לבחירת שעה
            </Link>
          </InfoNote>
        ) : null}
        <Card
          className="p-gutter-md flex flex-col gap-gutter-sm wide:p-gutter-lg wide-lg:col-start-2 wide-lg:row-start-2 wide-lg:self-start"
          aria-busy={!cake}
        >
          <header className="flex items-center gap-gutter-md pb-gutter-sm border-b border-light-outline-variant">
            {cake ? (
              <CakeImage cake={cake} width={128} height={128} cover className="w-16 h-16 rounded-md shrink-0" />
            ) : (
              <div className="w-16 h-16 rounded-md shrink-0 bg-light-surface-container" />
            )}
            <div className="flex-1 min-w-0">
              <h2 className="font-title text-title-md text-light-on-surface">{cake?.name ?? "טוענים…"}</h2>
              {cake?.sizeLabel ? (
                <p className="font-label text-label-sm text-light-on-surface-variant">{cake.sizeLabel}</p>
              ) : null}
            </div>
            <span className="font-label text-title-md font-medium text-light-on-surface tabular-nums">{price}</span>
          </header>
          <div className="flex flex-col gap-gutter-sm pt-gutter-xs">
            <SummaryRow label="איסוף עצמי" valueClassName="tabular-nums">
              {formatDayLabel(draft.pickupDate)} · {draft.pickupTime}
            </SummaryRow>
            <SummaryRow label="ברכה על העוגה">{draft.greeting ? `"${draft.greeting}"` : "ללא ברכה"}</SummaryRow>
            <SummaryRow label="הערה לאופה">{draft.note ? draft.note : "ללא הערה"}</SummaryRow>
            {draft.note ? (
              <FieldHint className="text-light-error">לא לכתוב כאן מידע רפואי. על אלרגיות שאלו אותנו</FieldHint>
            ) : null}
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
        <WideBox className="flex flex-col gap-gutter-lg wide-lg:col-start-1 wide-lg:row-start-2 wide-lg:row-span-6">
        <section className="flex flex-col gap-gutter-md">
          <h2 className="font-title text-title-md text-light-on-surface wide:text-title-lg">פרטים לאישור הזמנה</h2>
          <Field label="שם מלא">
            <input
              type="text"
              autoComplete="name"
              value={draft.customerName}
              aria-invalid={Boolean(errors.customerName)}
              onChange={(e) => update({ customerName: e.target.value })}
              className={inputClasses}
            />
            {errors.customerName ? <FieldHint className="text-light-error">{errors.customerName}</FieldHint> : null}
          </Field>
          <Field label="טלפון ל-SMS אישור">
            <input
              type="tel"
              dir="ltr"
              autoComplete="tel"
              inputMode="tel"
              value={draft.phone}
              aria-invalid={Boolean(errors.phone)}
              onChange={(e) => update({ phone: e.target.value })}
              className={cn(inputClasses, "tabular-nums text-right")}
            />
            {errors.phone ? (
              <FieldHint className="text-light-error">{errors.phone}</FieldHint>
            ) : (
              <FieldHint>נשלח אלייך SMS עם פרטי ההזמנה ועדכון כשהעוגה מוכנה</FieldHint>
            )}
          </Field>
          {/* Notice at the point of collection (Privacy Protection Law s.11). Facts only from /privacy;
              the lawyer still has to approve the wording (compliance audit 2026-12-02, finding 4). */}
          <InfoNote icon="shield_person" iconClassName="text-light-secondary" title="על הפרטים שלך">
            שם וטלפון נדרשים כדי לאשר את ההזמנה, לשלוח לך SMS ולזהות אותך באיסוף. בלעדיהם אי אפשר להזמין. אנחנו לא
            שולחים הודעות פרסום ולא מוכרים את המידע.{" "}
            <Link href="/privacy" className="text-light-secondary underline">
              למדיניות הפרטיות
            </Link>
          </InfoNote>
        </section>
        <InfoNote
          icon="event_available"
          iconClassName="text-light-secondary"
          title="מדיניות ביטולים"
          className="border-light-secondary blush:border-light-secondary"
        >
          {policy ? (
            <>ביטול עד {policy.cancellationHours} שעות לפני שעת האיסוף מזכה בהחזר מלא. לאחר מכן אין החזר.</>
          ) : (
            <>טוענים את כלל הביטול…</>
          )}{" "}
          <Link href="/cancellation" className="text-light-secondary underline">
            למדיניות הביטולים
          </Link>{" "}
          ·{" "}
          <Link href="/terms" className="text-light-secondary underline">
            תנאי השימוש
          </Link>
        </InfoNote>
        </WideBox>
        {mustConfirm ? (
          <div className="w-full rounded-lg border border-light-error bg-light-surface-container-low p-gutter-md flex flex-col gap-gutter-sm wide-lg:col-start-2 wide-lg:row-start-3 wide-lg:mt-gutter-md">
            <div className="flex items-center gap-gutter-sm">
              <Icon name="warning" className="text-title-md text-light-error" />
              <h3 className="font-title text-title-md text-light-error">לא ניתנת לביטול</h3>
            </div>
            <p className="font-body text-body-md text-light-on-surface-variant">
              האיסוף בעוד פחות מ-{policy?.cancellationHours} שעות, ולכן אי אפשר לבטל את ההזמנה ולקבל החזר.
            </p>
            <label className="flex items-start gap-gutter-sm font-label text-label-md text-light-on-surface">
              <input
                type="checkbox"
                checked={nonCancellableAccepted}
                onChange={(e) => setNonCancellableAccepted(e.target.checked)}
                className="mt-1 h-5 w-5 accent-light-primary"
              />
              <span>הבנתי שההזמנה לא ניתנת לביטול</span>
            </label>
          </div>
        ) : null}
        {held ? (
          <InfoNote
            icon="schedule"
            iconClassName="text-light-secondary"
            className="border-light-secondary blush:border-light-secondary wide-lg:col-start-2 wide-lg:row-start-4 wide-lg:mt-gutter-md"
            title="השעה נשמרה"
          >
            השעה נשמרה לך ל-{held.holdMinutes} דקות. התשלום באתר ייפתח בקרוב
          </InfoNote>
        ) : null}
        {submit.state === "failed" ? (
          <InfoNote
            icon="error"
            iconClassName="text-light-error"
            className="border-light-error wide-lg:col-start-2 wide-lg:row-start-5 wide-lg:mt-gutter-md"
          >
            {submit.message}{" "}
            {submit.pickAgain ? (
              <Link href={backHref} className="text-light-secondary underline">
                לבחירת שעה אחרת
              </Link>
            ) : null}
          </InfoNote>
        ) : null}
      </main>
      <BottomBar className="wide:mt-0 wide:border-t-0 wide:bg-white wide:shadow-card wide:p-gutter-lg wide-lg:col-start-2 wide-lg:row-start-6 wide-lg:self-start wide-lg:mt-gutter-md">
        <div className="flex items-center justify-center gap-gutter-xs text-light-on-surface-variant">
          <Icon name="lock" className="text-label-lg" />
          <span className="font-label text-label-sm">התשלום מתבצע בדף הסליקה המאובטח של הספק</span>
        </div>
        <Button size="lg" block onClick={pay} disabled={!canPay}>
          {submit.state === "sending" ? "שומרים את השעה…" : `לתשלום ${price}`}
        </Button>
      </BottomBar>
      </WideBox>
    </>
  );
}
