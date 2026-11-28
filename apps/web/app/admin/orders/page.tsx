"use client";

import { useState } from "react";
import { AdminHeader, AdminNav } from "@/components/admin/admin-chrome";
import { OrderCard } from "@/components/admin/order-card";
import { Choice } from "@/components/bento/choice";
import { formatDayLabel } from "@/lib/format";
import { ADMIN_DAYS, ADMIN_ORDERS, type AdminOrder, type OrderStatus } from "@/lib/mock-data";

const NEXT_STATUS: Record<OrderStatus, OrderStatus> = {
  preparing: "ready",
  ready: "collected",
  collected: "collected",
};

// TODO(stage 6): load orders for the day from the API and save status changes there.
export default function AdminOrdersPage() {
  const [day, setDay] = useState(ADMIN_DAYS[0] ?? "");
  const [orders, setOrders] = useState<AdminOrder[]>(() => [...ADMIN_ORDERS]);

  const dayOrders = orders
    .filter((o) => o.pickupDate === day)
    .sort((a, b) => a.pickupTime.localeCompare(b.pickupTime));
  const preparingCount = dayOrders.filter((o) => o.status === "preparing").length;

  function advance(id: number) {
    setOrders((list) => list.map((o) => (o.id === id ? { ...o, status: NEXT_STATUS[o.status] } : o)));
  }

  return (
    <>
      <AdminHeader title="הזמנות" />
      <main className="flex-1 px-page-margin py-gutter-md flex flex-col gap-gutter-md">
        <section className="flex items-center gap-gutter-sm flex-wrap">
          {ADMIN_DAYS.map((d) => (
            <Choice key={d} shape="chip" state={d === day ? "selected" : "idle"} onClick={() => setDay(d)}>
              {formatDayLabel(d, " ")}
            </Choice>
          ))}
        </section>
        <div className="flex items-center justify-between">
          <span className="font-label text-label-md text-light-on-surface-variant">
            {dayOrders.length} הזמנות · {preparingCount} בהכנה
          </span>
          <span className="font-label text-label-sm text-light-on-surface-variant">ממוין לפי שעת איסוף</span>
        </div>
        <section className="flex flex-col gap-gutter-md">
          {dayOrders.length === 0 ? (
            <div className="bg-light-surface-container-low border border-light-outline-variant rounded-lg p-gutter-lg text-center font-body text-body-md text-light-on-surface-variant">
              אין הזמנות ליום זה כרגע.
            </div>
          ) : (
            dayOrders.map((order) => <OrderCard key={order.id} order={order} onAdvance={advance} />)
          )}
        </section>
      </main>
      <AdminNav active="/admin/orders" />
    </>
  );
}
