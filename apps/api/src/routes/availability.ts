import { Router } from "express";
import {
  calendarQuerySchema,
  calendarResponseSchema,
  pickupPolicyQuerySchema,
  pickupPolicyResponseSchema,
  slotsForDateQuerySchema,
  slotsForDateResponseSchema,
} from "@bento/shared";
import { addDays, getCalendar, getCancellationPolicy, getSlotsForDate, localDateOf } from "../availability";
import { fromDbTime } from "../db";
import { loadAvailabilityInput, loadSettings } from "../holds/availability-data";
import { defaultBookingDeps, type BookingDeps } from "../holds/deps";
import { HttpError, parseInput } from "../http";

// Public availability (PRD story 3). Responses carry no personal data and no capacity numbers.
export function createAvailabilityRouter(deps: BookingDeps = defaultBookingDeps): Router {
  const router = Router();

  // GET /api/availability/calendar?from=YYYY-MM-DD&days=N
  router.get("/calendar", async (req, res) => {
    const query = parseInput(calendarQuerySchema, req.query);
    const db = deps.prisma();
    const now = deps.now();
    const settings = await loadSettings(db);
    const from = query.from ?? localDateOf(now, settings.timezone);
    const to = addDays(from, query.days - 1);
    const input = await loadAvailabilityInput(db, { from, to }, now, settings);
    res.json(calendarResponseSchema.parse(getCalendar(input, from, query.days)));
  });

  // GET /api/availability/slots?date=YYYY-MM-DD
  router.get("/slots", async (req, res) => {
    const { date } = parseInput(slotsForDateQuerySchema, req.query);
    const input = await loadAvailabilityInput(deps.prisma(), { from: date, to: date }, deps.now());
    // The schema strips capacity / taken / remaining.
    res.json(slotsForDateResponseSchema.parse(getSlotsForDate(input, date)));
  });

  // GET /api/availability/policy?date=YYYY-MM-DD&pickupTimeId=uuid
  router.get("/policy", async (req, res) => {
    const { date, pickupTimeId } = parseInput(pickupPolicyQuerySchema, req.query);
    const db = deps.prisma();
    const pickupTime = await db.pickupTime.findFirst({ where: { id: pickupTimeId, isActive: true } });
    if (!pickupTime) throw new HttpError(404, "pickup_time_not_found");
    const settings = await loadSettings(db);
    const policy = getCancellationPolicy({
      pickupDate: date,
      pickupTime: fromDbTime(pickupTime.startTime),
      cancellationHours: settings.cancellationHours,
      timezone: settings.timezone,
      now: deps.now(),
    });
    res.json(
      pickupPolicyResponseSchema.parse({
        ...policy,
        cancellationHours: settings.cancellationHours,
        holdMinutes: settings.holdMinutes,
      }),
    );
  });

  return router;
}
