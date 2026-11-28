// "לתשלום": check capacity and create a slot hold in ONE transaction (CLAUDE.md, RFC decision ג).
// Stops at the hold (D-42): no order, no payment. Orders are created only by the provider's webhook.
import { HOLD_ERRORS, type CreateHoldInput, type CreateHoldResponse } from "@bento/shared";
import { getCancellationPolicy, getSlotsForDate } from "../availability";
import { toDbDate, type PrismaClient } from "../db";
import { HttpError } from "../http";
import { loadAvailabilityInput, loadSettings } from "./availability-data";

const MS_PER_MINUTE = 60_000;

export async function createHold(prisma: PrismaClient, input: CreateHoldInput, now: Date): Promise<CreateHoldResponse> {
  return prisma.$transaction(
    async (tx) => {
      // 1. Lock the pickup time row. Every hold (and, later, the webhook's order) for this pickup
      //    time waits here, so the count below cannot go stale before the insert. READ COMMITTED
      //    gives each later statement a fresh snapshot, so the next transaction sees our hold.
      const locked = await tx.$queryRaw<{ id: string }[]>`
        SELECT id FROM pickup_times WHERE id = ${input.pickupTimeId}::uuid FOR UPDATE`;
      if (locked.length === 0) throw new HttpError(404, HOLD_ERRORS.pickupTimeNotFound);

      const cake = await tx.cake.findFirst({
        where: { id: input.cakeId, isActive: true },
        select: { id: true, priceAgorot: true },
      });
      if (!cake) throw new HttpError(404, HOLD_ERRORS.cakeNotFound);

      // 2. Re-check open / too soon / capacity with the pure rules, inside the lock.
      const settings = await loadSettings(tx);
      const availability = await loadAvailabilityInput(
        tx,
        { from: input.pickupDate, to: input.pickupDate },
        now,
        settings,
      );
      const slot = getSlotsForDate(availability, input.pickupDate).slots.find(
        (s) => s.pickupTimeId === input.pickupTimeId,
      );
      if (!slot) throw new HttpError(404, HOLD_ERRORS.pickupTimeNotFound); // inactive pickup time
      if (slot.status === "closed" || slot.status === "too_soon") {
        throw new HttpError(409, HOLD_ERRORS.slotUnavailable);
      }
      if (slot.status === "full") throw new HttpError(409, HOLD_ERRORS.slotFull);

      // 3. Within cancellation_hours the customer must have confirmed "לא ניתנת לביטול" (PRD story 8).
      const policy = getCancellationPolicy({
        pickupDate: input.pickupDate,
        pickupTime: slot.startTime,
        cancellationHours: settings.cancellationHours,
        timezone: settings.timezone,
        now,
      });
      if (policy.requiresConfirmation && !input.nonCancellableAccepted) {
        throw new HttpError(400, HOLD_ERRORS.nonCancellableNotAccepted);
      }

      // 4. One customer per phone. The latest name wins.
      const customer = await tx.customer.upsert({
        where: { phone: input.phone },
        create: { phone: input.phone, name: input.customerName },
        update: { name: input.customerName },
        select: { id: true },
      });

      const expiresAt = new Date(now.getTime() + settings.holdMinutes * MS_PER_MINUTE);
      const hold = await tx.slotHold.create({
        data: {
          customerId: customer.id,
          cakeId: cake.id,
          pickupDate: toDbDate(input.pickupDate),
          pickupTimeId: input.pickupTimeId,
          cakeMessage: input.cakeMessage ?? null,
          customerNote: input.customerNote ?? null,
          priceAgorot: cake.priceAgorot, // price copy at hold time
          termsAcceptedAt: now,
          status: "active",
          expiresAt,
          createdAt: now,
        },
        select: { id: true },
      });

      return {
        holdId: hold.id,
        expiresAt: expiresAt.toISOString(),
        holdMinutes: settings.holdMinutes,
        payment: "unavailable" as const,
      };
    },
    // Waiting on the row lock counts toward the timeout; leave room for a burst of customers.
    { maxWait: 10_000, timeout: 15_000 },
  );
}
