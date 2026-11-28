"use client";

import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from "react";
import { DEMO_DRAFT } from "@/lib/mock-data";

/** What the customer picked so far. Lives only in memory, never in storage. */
export type OrderDraft = {
  pickupDate: string;
  cakeId: string;
  pickupTime: string;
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
  // UI-only step: starts from the prototype's demo values. Stage 5 starts empty.
  const [draft, setDraft] = useState<OrderDraft>({ ...DEMO_DRAFT });
  const update = useCallback((patch: Partial<OrderDraft>) => setDraft((d) => ({ ...d, ...patch })), []);
  const value = useMemo(() => ({ draft, update }), [draft, update]);
  return <OrderDraftContext.Provider value={value}>{children}</OrderDraftContext.Provider>;
}

export function useOrderDraft(): OrderDraftContextValue {
  const ctx = useContext(OrderDraftContext);
  if (!ctx) throw new Error("useOrderDraft must be used inside OrderDraftProvider");
  return ctx;
}
