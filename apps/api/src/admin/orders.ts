// Admin orders (PRD stories 13-14): the day's orders by pickup time, and status changes.
// The only place where customer names and phones leave the API. Never log them.
import { canChangeStatus, type AdminOrder, type IsoDate, type OrderStatus } from "@bento/shared";
import { fromDbDate, fromDbTime, toDbDate, type Prisma, type PrismaClient } from "../db";
import { HttpError } from "../http";

const orderInclude = {
  cake: { select: { name: true } },
  customer: { select: { name: true, phone: true } },
} as const;

type OrderRow = Prisma.OrderGetPayload<{ include: typeof orderInclude }>;

function toAdminOrder(row: OrderRow): AdminOrder {
  return {
    id: row.id,
    orderNumber: row.orderNumber,
    pickupDate: fromDbDate(row.pickupDate),
    pickupTime: fromDbTime(row.pickupTime),
    cakeName: row.cake.name,
    cakeMessage: row.cakeMessage,
    customerNote: row.customerNote,
    customerName: row.customer.name,
    customerPhone: row.customer.phone,
    status: row.status,
    source: row.source,
  };
}

/** Every order picked up on `date`, by pickup time (the copy on the order), then order number. */
export async function listOrdersForDay(prisma: PrismaClient, date: IsoDate): Promise<AdminOrder[]> {
  const rows = await prisma.order.findMany({
    where: { pickupDate: toDbDate(date) },
    include: orderInclude,
    orderBy: [{ pickupTime: "asc" }, { orderNumber: "asc" }],
  });
  return rows.map(toAdminOrder);
}

/** SMS text for "the cake is ready". Stage 7 sends scheduled rows. */
export function orderReadySmsBody(orderNumber: number): string {
  return `העוגה שלך מוכנה לאיסוף. הזמנה #${orderNumber}`;
}

/** Timestamps written for each target status. Corrections clear the opposite mark. */
function timestampsFor(to: OrderStatus, now: Date): Prisma.OrderUpdateManyMutationInput {
  switch (to) {
    case "ready":
      return { readyAt: now };
    case "collected":
      return { collectedAt: now, notCollectedAt: null };
    case "not_collected":
      return { notCollectedAt: now, collectedAt: null };
    case "cancelled_refunded":
      return { cancelledAt: now };
    case "in_preparation":
      return {};
  }
}

/**
 * Change an order's status. Allowed moves are ADMIN_STATUS_TRANSITIONS in @bento/shared; others are 409.
 * Asking for the status the order already has changes nothing (a double tap is not an error).
 * Moving to `ready` schedules one `order_ready` SMS; the unique (order_id, type) keeps it to one.
 */
export async function changeOrderStatus(
  prisma: PrismaClient,
  orderId: string,
  to: OrderStatus,
  now: Date = new Date(),
): Promise<AdminOrder> {
  return prisma.$transaction(async (tx) => {
    const current = await tx.order.findUnique({ where: { id: orderId }, include: orderInclude });
    if (!current) {
      throw new HttpError(404, "order_not_found");
    }

    if (current.status !== to) {
      if (!canChangeStatus(current.status, to)) {
        throw new HttpError(409, "invalid_status_change");
      }
      // Only if nobody changed it since we read it (another tab, the not-collected job).
      const { count } = await tx.order.updateMany({
        where: { id: orderId, status: current.status },
        data: { status: to, ...timestampsFor(to, now) },
      });
      if (count !== 1) {
        throw new HttpError(409, "status_changed_meanwhile");
      }
    }

    if (to === "ready") {
      await tx.notification.createMany({
        data: [
          {
            type: "order_ready",
            status: "scheduled",
            phone: current.customer.phone,
            customerId: current.customerId,
            orderId: current.id,
            body: orderReadySmsBody(current.orderNumber),
            scheduledFor: now,
          },
        ],
        skipDuplicates: true,
      });
    }

    const updated = await tx.order.findUniqueOrThrow({ where: { id: orderId }, include: orderInclude });
    return toAdminOrder(updated);
  });
}
