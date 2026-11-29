"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import {
  adminOrdersResponseSchema,
  adminStatusUpdateResponseSchema,
  type AdminOrder,
  type AdminOrdersResponse,
  type OrderStatus,
} from "@bento/shared";
import { Choice } from "@/components/bento/choice";
import { ApiError, apiFetch } from "@/lib/api";
import { formatDayLabel } from "@/lib/format";
import { adminDays } from "./admin-days";
import { OrderCard } from "./order-card";

const POLL_MS = 30_000;

type Props = { today: string; initial: AdminOrdersResponse };

/** The day's orders: day chips, the list by pickup time, status changes, and a refresh every 30 seconds. */
export function OrdersBoard({ today, initial }: Props) {
  const router = useRouter();
  const day = initial.date;
  const [orders, setOrders] = useState<AdminOrder[]>(initial.orders);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  const handleError = useCallback(
    (error: unknown) => {
      if (error instanceof ApiError && error.status === 401) {
        router.replace("/admin/login");
        return;
      }
      setMessage("משהו השתבש. נסי שוב בעוד רגע.");
    },
    [router],
  );

  const reload = useCallback(async () => {
    try {
      const data = await apiFetch(`/admin/orders?date=${day}`, adminOrdersResponseSchema);
      setOrders(data.orders);
    } catch (error) {
      handleError(error);
    }
  }, [day, handleError]);

  useEffect(() => {
    const timer = setInterval(() => void reload(), POLL_MS);
    return () => clearInterval(timer);
  }, [reload]);

  async function changeStatus(id: string, status: OrderStatus) {
    setBusyId(id);
    setMessage(null);
    try {
      const { order } = await apiFetch(`/admin/orders/${id}/status`, adminStatusUpdateResponseSchema, {
        method: "PATCH",
        body: JSON.stringify({ status }),
      });
      setOrders((list) => list.map((o) => (o.id === order.id ? order : o)));
    } catch (error) {
      if (error instanceof ApiError && error.status === 409) {
        setMessage("ההזמנה עודכנה בינתיים. הרשימה רועננה.");
        await reload();
      } else {
        handleError(error);
      }
    } finally {
      setBusyId(null);
    }
  }

  const preparingCount = orders.filter((o) => o.status === "in_preparation").length;

  return (
    <main className="flex-1 px-page-margin py-gutter-md flex flex-col gap-gutter-md">
      <section className="flex items-center gap-gutter-sm flex-wrap">
        {adminDays(today).map((d) => (
          <Choice
            key={d}
            shape="chip"
            state={d === day ? "selected" : "idle"}
            onClick={() => router.push(`/admin/orders?date=${d}`)}
          >
            {d === today ? "היום" : formatDayLabel(d, " ")}
          </Choice>
        ))}
      </section>
      <div className="flex items-center justify-between">
        <span className="font-label text-label-md text-light-on-surface-variant">
          {formatDayLabel(day, " ")} · {orders.length} הזמנות · {preparingCount} בהכנה
        </span>
        <span className="font-label text-label-sm text-light-on-surface-variant">ממוין לפי שעת איסוף</span>
      </div>
      {message ? (
        <p role="status" className="font-body text-body-md text-light-error">
          {message}
        </p>
      ) : null}
      <section className="flex flex-col gap-gutter-md">
        {orders.length === 0 ? (
          <div className="bg-light-surface-container-low border border-light-outline-variant rounded-lg p-gutter-lg text-center font-body text-body-md text-light-on-surface-variant">
            אין הזמנות ליום זה כרגע.
          </div>
        ) : (
          orders.map((order) => (
            <OrderCard key={order.id} order={order} busy={busyId === order.id} onChangeStatus={changeStatus} />
          ))
        )}
      </section>
    </main>
  );
}
