"use client";

import { ScreenHeader } from "@/components/bento/app-header";
import { BottomBar } from "@/components/bento/bottom-bar";
import { BrandWordmark } from "@/components/bento/brand-mark";
import { ButtonLink } from "@/components/bento/button";
import { Choice } from "@/components/bento/choice";
import { Icon } from "@/components/bento/icon";
import { InfoNote } from "@/components/bento/info-note";
import { useOrderDraft } from "@/components/bento/order-draft";
import { dayOfMonth, formatDayLabel, WEEKDAY_LETTERS } from "@/lib/format";
import { CALENDAR_DAYS, CALENDAR_MONTH_LABEL, CLOSED_DATES } from "@/lib/mock-data";

const monthNavClasses = "inline-flex items-center justify-center w-10 h-10 rounded-full border border-light-outline-variant";

export default function DatePickerPage() {
  const { draft, update } = useOrderDraft();

  return (
    <>
      <ScreenHeader title="מתי צריך את העוגה?" backHref="/" trailing={<BrandWordmark />} />
      <main className="flex-1 px-page-margin py-gutter-lg flex flex-col gap-gutter-lg">
        <div className="flex items-center justify-between">
          <button
            type="button"
            disabled
            aria-label="חודש קודם"
            className={`${monthNavClasses} text-light-on-surface-variant opacity-50 cursor-not-allowed`}
          >
            <Icon name="chevron_right" className="text-title-md" />
          </button>
          <span className="font-title text-title-lg text-light-on-surface">{CALENDAR_MONTH_LABEL}</span>
          {/* Next month: stage 4 loads more dates from the API. */}
          <button
            type="button"
            aria-label="חודש הבא"
            className={`${monthNavClasses} bg-light-surface-container-lowest text-light-on-surface`}
          >
            <Icon name="chevron_left" className="text-title-md" />
          </button>
        </div>
        <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-gutter-md flex flex-col gap-gutter-sm">
          <div className="grid grid-cols-7 gap-gutter-xs text-center">
            {WEEKDAY_LETTERS.map((letter) => (
              <span key={letter} className="font-label text-label-sm text-light-on-surface-variant py-gutter-xs">
                {letter}
              </span>
            ))}
            {CALENDAR_DAYS.map((day) => {
              const closed = day.past || CLOSED_DATES.includes(day.date);
              const state = closed ? "disabled" : draft.pickupDate === day.date ? "selected" : "idle";
              return (
                <Choice
                  key={day.date}
                  shape="day"
                  state={state}
                  aria-label={formatDayLabel(day.date)}
                  onClick={() => update({ pickupDate: day.date })}
                >
                  {dayOfMonth(day.date)}
                </Choice>
              );
            })}
          </div>
        </section>
        <InfoNote icon="info">ימים מחוקים סגורים להזמנות, מלאים, או קרובים מדי לזמן ההכנה הנדרש.</InfoNote>
      </main>
      <BottomBar>
        <div className="flex items-center justify-between">
          <span className="font-label text-label-sm text-light-on-surface-variant">התאריך שנבחר</span>
          <span className="font-title text-title-md text-light-on-surface">{formatDayLabel(draft.pickupDate)}</span>
        </div>
        <ButtonLink href="/menu" size="lg" block>
          בחרי עוגה לתאריך הזה
        </ButtonLink>
      </BottomBar>
    </>
  );
}
