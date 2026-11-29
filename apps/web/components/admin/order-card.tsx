"use client";

import type { AdminOrder, OrderSource, OrderStatus } from "@bento/shared";
import { Button } from "@/components/bento/button";
import { Card } from "@/components/bento/card";
import { cn } from "@/lib/utils";

const STATUS_LABEL: Record<OrderStatus, string> = {
  in_preparation: "בהכנה",
  ready: "מוכנה לאיסוף",
  collected: "נאספה",
  not_collected: "לא נאספה",
  cancelled_refunded: "בוטלה והוחזרה",
};

const SOURCE_LABEL: Record<OrderSource, string> = {
  app: "אתר",
  whatsapp: "WhatsApp",
  phone: "טלפון",
};

const CANCEL_CONFIRM = "לסמן את ההזמנה כבוטלה והוחזרה? רק אחרי שההחזר בוצע אצל ספק הסליקה.";

export function StatusBadge({ status }: { status: OrderStatus }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-gutter-sm py-gutter-xs font-label text-label-sm",
        status === "in_preparation"
          ? "bg-light-secondary-container text-light-on-secondary-container"
          : status === "not_collected" || status === "cancelled_refunded"
            ? "bg-light-error-container text-light-on-error-container"
            : "bg-light-surface-container-high text-light-tertiary",
      )}
    >
      {STATUS_LABEL[status]}
    </span>
  );
}

function orderDetails(order: AdminOrder): string {
  const greeting = order.cakeMessage ? `ברכה: "${order.cakeMessage}"` : "ללא ברכה";
  return order.customerNote ? `${greeting} · ${order.customerNote}` : greeting;
}

function SmallAction({ children, onClick, disabled }: { children: string; onClick: () => void; disabled: boolean }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className="self-center font-label text-label-sm text-light-on-surface-variant underline hover:text-light-primary disabled:opacity-50"
    >
      {children}
    </button>
  );
}

type OrderCardProps = {
  order: AdminOrder;
  busy: boolean;
  onChangeStatus: (id: string, status: OrderStatus) => void;
};

/** One pickup on the admin orders list, with the actions its status allows (ADMIN_STATUS_TRANSITIONS). */
export function OrderCard({ order, busy, onChangeStatus }: OrderCardProps) {
  const change = (status: OrderStatus) => onChangeStatus(order.id, status);
  const cancel = () => {
    if (window.confirm(CANCEL_CONFIRM)) change("cancelled_refunded");
  };

  return (
    <Card className="p-gutter-md flex flex-col gap-gutter-sm">
      <div className="flex items-center justify-between gap-gutter-sm">
        <div className="flex items-center gap-gutter-sm">
          <span className="font-mono text-title-md text-light-secondary tabular-nums">{order.pickupTime}</span>
          <h2 className="font-title text-title-md text-light-on-surface">{order.cakeName}</h2>
        </div>
        <StatusBadge status={order.status} />
      </div>
      <p className="font-body text-body-md text-light-on-surface">{orderDetails(order)}</p>
      <div className="flex items-center justify-between gap-gutter-sm font-label text-label-sm text-light-on-surface-variant">
        <span>
          {order.customerName} ·{" "}
          <a href={`tel:${order.customerPhone}`} dir="ltr" className="hover:underline">
            {order.customerPhone}
          </a>
        </span>
        <span className="font-mono text-mono-sm tabular-nums">
          #{order.orderNumber} · {SOURCE_LABEL[order.source]}
        </span>
      </div>
      {order.status === "in_preparation" ? (
        <>
          <Button block disabled={busy} onClick={() => change("ready")}>
            סמני כמוכנה לאיסוף
          </Button>
          <SmallAction disabled={busy} onClick={cancel}>
            בוטלה והוחזרה
          </SmallAction>
        </>
      ) : order.status === "ready" ? (
        <>
          <Button variant="outline" block disabled={busy} onClick={() => change("collected")}>
            סמני כנאספה
          </Button>
          <SmallAction disabled={busy} onClick={cancel}>
            בוטלה והוחזרה
          </SmallAction>
        </>
      ) : order.status === "not_collected" ? (
        <Button variant="outline" block disabled={busy} onClick={() => change("collected")}>
          תיקון: סמני כנאספה
        </Button>
      ) : order.status === "collected" ? (
        <>
          <span className="text-center font-label text-label-sm text-light-tertiary">נאספה בהצלחה</span>
          <SmallAction disabled={busy} onClick={() => change("not_collected")}>
            תיקון: לא נאספה
          </SmallAction>
        </>
      ) : null}
    </Card>
  );
}
