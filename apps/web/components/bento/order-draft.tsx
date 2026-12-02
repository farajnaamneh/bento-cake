"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { calendarResponseSchema } from "@bento/shared";
import { apiFetch } from "@/lib/api";

/** What the customer picked so far. Lives only in memory, never in storage. */
export type OrderDraft = {
  /** YYYY-MM-DD; empty until the first available date loads or the customer picks one. */
  pickupDate: string;
  cakeId: string;
  /** "HH:MM", for display. */
  pickupTime: string;
  /** pickup_times.id of the chosen time; empty until one is picked. */
  pickupTimeId: string;
  greeting: string;
  note: string;
  customerName: string;
  phone: string;
};

type OrderDraftContextValue = {
  draft: OrderDraft;
  update: (patch: Partial<OrderDraft>) => void;
};

const OrderDraftContext = createContext<OrderDraftContextValue | null>(null);

export function OrderDraftProvider({ children }: { children: ReactNode }) {
  const [draft, setDraft] = useState<OrderDraft>({
    pickupDate: "",
    cakeId: "",
    pickupTime: "",
    pickupTimeId: "",
    greeting: "",
    note: "",
    customerName: "",
    phone: "",
  });
  const update = useCallback((patch: Partial<OrderDraft>) => setDraft((d) => ({ ...d, ...patch })), []);

  // Suggest the first available date. Never replaces a date that was already picked.
  useEffect(() => {
    let cancelled = false;
    apiFetch("/availability/calendar", calendarResponseSchema)
      .then(({ firstAvailableDate }) => {
        if (cancelled || !firstAvailableDate) return;
        setDraft((d) => (d.pickupDate ? d : { ...d, pickupDate: firstAvailableDate }));
      })
      .catch(() => {
        // Stays empty: the screens show "—" and the customer can pick a date.
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const value = useMemo(() => ({ draft, update }), [draft, update]);
  return <OrderDraftContext.Provider value={value}>{children}</OrderDraftContext.Provider>;
}

export function useOrderDraft(): OrderDraftContextValue {
  const ctx = useContext(OrderDraftContext);
  if (!ctx) throw new Error("useOrderDraft must be used inside OrderDraftProvider");
  return ctx;
}
