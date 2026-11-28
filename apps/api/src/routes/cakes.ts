import { Router } from "express";
import { cakeParamsSchema, type Cake, type CakeListResponse, type CakeResponse } from "@bento/shared";
import { getPrisma } from "../db";
import { HttpError } from "../http";

// Menu (PRD story 1, FR-1): public, read-only, active cakes only. No personal data.

/** Only the public columns, so nothing else can leak into a response. */
const CAKE_FIELDS = {
  id: true,
  name: true,
  description: true,
  sizeLabel: true,
  priceAgorot: true,
  imageUrl: true,
  allergens: true,
} as const;

export const cakesRouter = Router();

cakesRouter.get("/", async (_req, res) => {
  const cakes: Cake[] = await getPrisma().cake.findMany({
    where: { isActive: true },
    orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
    select: CAKE_FIELDS,
  });
  const body: CakeListResponse = { cakes };
  res.json(body);
});

cakesRouter.get("/:id", async (req, res) => {
  // A malformed id cannot be a cake: answer 404 like an unknown one, not 400.
  const params = cakeParamsSchema.safeParse(req.params);
  if (!params.success) throw new HttpError(404, "not_found");

  const cake: Cake | null = await getPrisma().cake.findFirst({
    where: { id: params.data.id, isActive: true },
    select: CAKE_FIELDS,
  });
  if (!cake) throw new HttpError(404, "not_found");
  const body: CakeResponse = { cake };
  res.json(body);
});
