import { z } from "zod";
import { isoDateSchema, timeOfDaySchema } from "./availability";

// Admin area (PRD stories 12-14, D-34, D-41). Only these responses carry customer names and phones.

export const adminLoginRequestSchema = z.object({
  password: z.string().min(1).max(200),
});
export type AdminLoginRequest = z.infer<typeof adminLoginRequestSchema>;

export const adminOkResponseSchema = z.object({ ok: z.literal(true) });
export type AdminOkResponse = z.infer<typeof adminOkResponseSchema>;

/** v1.0 order statuses (db-schema chapter 0: no cancel_requested). */
export const orderStatusSchema = z.enum(["in_preparation", "ready", "collected", "not_collected", "cancelled_refunded"]);
export type OrderStatus = z.infer<typeof orderStatusSchema>;

export const orderSourceSchema = z.enum(["app", "whatsapp", "phone"]);
export type OrderSource = z.infer<typeof orderSourceSchema>;

/**
 * Status changes the owner may make. Anything else is rejected with 409.
 * - normal flow: in_preparation -> ready -> collected
 * - corrections: not_collected <-> collected
 * - manual cancel after a refund at the payment provider: from in_preparation or ready
 */
export const ADMIN_STATUS_TRANSITIONS: Readonly<Record<OrderStatus, readonly OrderStatus[]>> = {
  in_preparation: ["ready", "cancelled_refunded"],
  ready: ["collected", "cancelled_refunded"],
  collected: ["not_collected"],
  not_collected: ["collected"],
  cancelled_refunded: [],
};

export function canChangeStatus(from: OrderStatus, to: OrderStatus): boolean {
  return ADMIN_STATUS_TRANSITIONS[from].includes(to);
}

export const adminOrdersQuerySchema = z.object({ date: isoDateSchema });
export type AdminOrdersQuery = z.infer<typeof adminOrdersQuerySchema>;

export const adminOrderSchema = z.object({
  id: z.uuid(),
  orderNumber: z.number().int(),
  pickupDate: isoDateSchema,
  pickupTime: timeOfDaySchema,
  cakeName: z.string(),
  cakeMessage: z.string().nullable(),
  customerNote: z.string().nullable(),
  customerName: z.string(),
  customerPhone: z.string(),
  status: orderStatusSchema,
  source: orderSourceSchema,
});
export type AdminOrder = z.infer<typeof adminOrderSchema>;

export const adminOrdersResponseSchema = z.object({
  date: isoDateSchema,
  orders: z.array(adminOrderSchema),
});
export type AdminOrdersResponse = z.infer<typeof adminOrdersResponseSchema>;

export const adminOrderParamsSchema = z.object({ id: z.uuid() });
export type AdminOrderParams = z.infer<typeof adminOrderParamsSchema>;

export const adminStatusUpdateSchema = z.object({ status: orderStatusSchema });
export type AdminStatusUpdate = z.infer<typeof adminStatusUpdateSchema>;

export const adminStatusUpdateResponseSchema = z.object({ order: adminOrderSchema });
export type AdminStatusUpdateResponse = z.infer<typeof adminStatusUpdateResponseSchema>;
