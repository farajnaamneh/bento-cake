import { Router } from "express";
import { createHoldRequestSchema } from "@bento/shared";
import { createHold } from "../holds/create-hold";
import { defaultBookingDeps, type BookingDeps } from "../holds/deps";
import { parseInput } from "../http";

// POST /api/holds: the customer pressed "לתשלום". Creates a slot hold and stops there (D-42).
// Never log the body: it holds a name, a phone and free text.
export function createHoldsRouter(deps: BookingDeps = defaultBookingDeps): Router {
  const router = Router();

  router.post("/", async (req, res) => {
    const input = parseInput(createHoldRequestSchema, req.body);
    const result = await createHold(deps.prisma(), input, deps.now());
    res.status(201).json(result);
  });

  return router;
}
