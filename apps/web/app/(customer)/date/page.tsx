"use client";

import { useEffect, useState } from "react";
import { calendarResponseSchema, type CalendarResponse } from "@bento/shared";
import { ScreenHeader } from "@/components/bento/app-header";
import { BottomBar } from "@/components/bento/bottom-bar";
import { ButtonLink } from "@/components/bento/button";
import { Choice } from "@/components/bento/choice";
import { Icon } from "@/components/bento/icon";
import { InfoNote } from "@/components/bento/info-note";
import { useOrderDraft } from "@/components/bento/order-draft";
import { WideBox } from "@/components/bento/wide-box";
import { apiFetch } from "@/lib/api";
import { dayOfMonth, formatDayLabel, WEEKDAY_LETTERS } from "@/lib/format";
import { cn } from "@/lib/utils";
import { wideFlowBand } from "@/lib/wide-layout";
import { addDays, leadingBlanks, monthLabel, PAGE_DAYS, unavailableReason } from "./calendar-grid";

const monthNavClasses = "inline-flex items-center justify-center size-11 rounded-full border border-light-outline/60";
const enabledNav = `${monthNavClasses} bg-light-surface-container-lowest text-light-on-surface`;
const disabledNav = `${monthNavClasses} text-light-on-surface-variant opacity-50 cursor-not-allowed`;

type Loaded = { key: string; calendar: CalendarResponse } | { key: string; error: true };

export default function DatePickerPage() {
  const { draft, update } = useOrderDraft();
  // Page 0 starts today (the API decides "today" in Israel time). Page N starts N*28 days later.
  const [page, setPage] = useState(0);
  const [today, setToday] = useState<string | null>(null);
  const [loaded, setLoaded] = useState<Loaded | null>(null);

  const from = page === 0 || !today ? null : addDays(today, page * PAGE_DAYS);
  const key = `${page}:${from ?? ""}`;

  useEffect(() => {
    let cancelled = false;
    const query = from ? `from=${from}&days=${PAGE_DAYS}` : `days=${PAGE_DAYS}`;
    apiFetch(`/availability/calendar?${query}`, calendarResponseSchema)
      .then((calendar) => {
        if (cancelled) return;
        if (!from && calendar.days[0]) setToday(calendar.days[0].date);
        setLoaded({ key, calendar });
      })
      .catch(() => {
        if (!cancelled) setLoaded({ key, error: true });
      });
    return () => {
      cancelled = true;
    };
  }, [from, key]);

  const current = loaded?.key === key ? loaded : null;
  const calendar = current && "calendar" in current ? current.calendar : null;
  const failed = current !== null && "error" in current;

  // Keep the draft on a date that can be picked: the first available one, if the current pick is not open.
  useEffect(() => {
    if (!calendar || page !== 0) return;
    const picked = calendar.days.find((d) => d.date === draft.pickupDate);
    if (picked?.status !== "open" && calendar.firstAvailableDate) {
      update({ pickupDate: calendar.firstAvailableDate, pickupTime: "", pickupTimeId: "" });
    }
  }, [calendar, page, draft.pickupDate, update]);

  const days = calendar?.days ?? [];
  const blanks = days[0] ? leadingBlanks(days[0].date) : 0;
  const pickedOpen = days.some((d) => d.date === draft.pickupDate && d.status === "open") || page !== 0;

  return (
    <>
      <ScreenHeader title="מתי צריך את העוגה?" backHref="/" />
      {/* Desktop: the calendar on the right, the chosen date and its button on the left (plan, section b). */}
      <WideBox
        className={cn(
          "flex-1 flex flex-col wide:pb-[64px] wide-lg:grid wide-lg:grid-cols-[minmax(0,1fr)_340px] wide-lg:gap-x-[48px] wide-lg:items-start",
          wideFlowBand,
        )}
      >
      <main className="flex-1 px-page-margin py-gutter-lg flex flex-col gap-gutter-lg wide:px-0">
        <div className="flex items-center justify-between">
          <button
            type="button"
            disabled={page === 0}
            aria-label="תאריכים קודמים"
            onClick={() => setPage((p) => Math.max(0, p - 1))}
            className={page === 0 ? disabledNav : enabledNav}
          >
            <Icon name="chevron_right" className="text-title-md" />
          </button>
          <span className="font-title text-title-lg text-light-on-surface">{monthLabel(days)}</span>
          <button
            type="button"
            disabled={!today}
            aria-label="תאריכים הבאים"
            onClick={() => setPage((p) => p + 1)}
            className={today ? enabledNav : disabledNav}
          >
            <Icon name="chevron_left" className="text-title-md" />
          </button>
        </div>
        <section
          aria-busy={!current}
          className="bg-white rounded-[2px] shadow-card px-[6px] py-gutter-md flex flex-col gap-gutter-sm wide:p-gutter-lg"
        >
          <div className="grid grid-cols-7 gap-[3px] text-center wide:gap-gutter-sm">
            {WEEKDAY_LETTERS.map((letter) => (
              <span key={letter} className="font-label text-label-sm text-light-on-surface-variant py-gutter-xs">
                {letter}
              </span>
            ))}
            {Array.from({ length: blanks }, (_, i) => (
              <span key={`blank-${i}`} aria-hidden="true" />
            ))}
            {days.map((day) => {
              const reason = unavailableReason(day.status);
              const state = reason ? "disabled" : draft.pickupDate === day.date ? "selected" : "idle";
              return (
                <Choice
                  key={day.date}
                  shape="day"
                  state={state}
                  className="wide:h-14 wide:text-[17px]"
                  aria-label={reason ? `${formatDayLabel(day.date)}, ${reason}` : formatDayLabel(day.date)}
                  onClick={() =>
                    day.date !== draft.pickupDate && update({ pickupDate: day.date, pickupTime: "", pickupTimeId: "" })
                  }
                >
                  {dayOfMonth(day.date)}
                </Choice>
              );
            })}
          </div>
          {!current ? (
            <p className="font-body text-body-md text-light-on-surface-variant text-center">טוענים תאריכים…</p>
          ) : null}
        </section>
        {failed ? (
          <InfoNote icon="error" iconClassName="text-light-error" className="border-light-error">
            לא הצלחנו לטעון את התאריכים. נסי לרענן את הדף.
          </InfoNote>
        ) : calendar && page === 0 && !calendar.firstAvailableDate ? (
          <InfoNote icon="event_busy">אין תאריכים פנויים בשבועות הקרובים. אפשר לעבור לתאריכים הבאים.</InfoNote>
        ) : null}
        <InfoNote icon="info">ימים מחוקים סגורים להזמנות, מלאים, או קרובים מדי לזמן ההכנה הנדרש.</InfoNote>
      </main>
      <BottomBar className="wide:mt-0 wide:border-t-0 wide:bg-white wide:shadow-card wide:p-gutter-lg wide:gap-gutter-md wide-lg:mt-gutter-lg wide-lg:sticky wide-lg:top-gutter-lg">
        <div className="flex items-center justify-between wide-lg:flex-col wide-lg:items-start wide-lg:gap-gutter-xs">
          <span className="font-label text-label-sm text-light-on-surface-variant">התאריך שנבחר</span>
          <span className="font-title text-title-md text-light-on-surface wide-lg:text-title-lg">
            {pickedOpen ? formatDayLabel(draft.pickupDate) : "—"}
          </span>
        </div>
        <ButtonLink
          href="/menu"
          size="lg"
          block
          aria-disabled={!pickedOpen}
          className={pickedOpen ? undefined : "pointer-events-none opacity-50"}
        >
          בחרי עוגה לתאריך הזה
        </ButtonLink>
      </BottomBar>
      </WideBox>
    </>
  );
}
