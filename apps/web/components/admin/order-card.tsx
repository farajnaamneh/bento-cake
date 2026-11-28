import { Button } from "@/components/bento/button";
import { Card } from "@/components/bento/card";
import type { AdminOrder, OrderSource, OrderStatus } from "@/lib/mock-data";
import { cn } from "@/lib/utils";

const STATUS_LABEL: Record<OrderStatus, string> = {
  preparing: "בהכנה",
  ready: "מוכנה לאיסוף",
  collected: "נאספה",
};

const SOURCE_LABEL: Record<OrderSource, string> = {
  site: "אתר",
  whatsapp: "WhatsApp",
};

export function StatusBadge({ status }: { status: OrderStatus }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-gutter-sm py-gutter-xs font-label text-label-sm",
        status === "preparing"
          ? "bg-light-secondary-container text-light-on-secondary-container"
          : "bg-light-surface-container-high text-light-tertiary",
      )}
    >
      {STATUS_LABEL[status]}
    </span>
  );
}

function orderDetails(order: AdminOrder): string {
  const greeting = order.greeting ? `ברכה: "${order.greeting}"` : "ללא ברכה";
  return order.note ? `${greeting} · ${order.note}` : greeting;
}

type OrderCardProps = {
  order: AdminOrder;
  onAdvance: (id: number) => void;
};

/** One pickup on the admin orders list, with the next status action. */
export function OrderCard({ order, onAdvance }: OrderCardProps) {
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
          {order.customerName} · {order.phone}
        </span>
        <span className="font-mono text-mono-sm tabular-nums">
          #{order.id} · {SOURCE_LABEL[order.source]}
        </span>
      </div>
      {order.status === "preparing" ? (
        <Button block onClick={() => onAdvance(order.id)}>
          סמני כמוכנה לאיסוף
        </Button>
      ) : order.status === "ready" ? (
        <Button variant="outline" block onClick={() => onAdvance(order.id)}>
          סמני כנאספה
        </Button>
      ) : (
        <span className="text-center font-label text-label-sm text-light-tertiary">נאספה בהצלחה</span>
      )}
    </Card>
  );
}
