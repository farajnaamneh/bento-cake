import { Router } from "express";
import {
  cakeParamsSchema,
  type Cake,
  type CakeListResponse,
  type CakeResponse,
} from "@bento/shared";
import { getPrisma } from "../db";
import { HttpError } from "../http";

// Menu (PRD story 1, FR-1): public, read-only, active cakes only. No personal data.
// Sections (D-49): active ones only. A cake in an inactive section is returned with no section.

/** Only the public columns, so nothing else can leak into a response. */
const CAKE_FIELDS = {
  id: true,
  name: true,
  description: true,
  sizeLabel: true,
  priceAgorot: true,
  imageUrl: true,
  allergens: true,
  extrasNote: true,
  sectionId: true,
  section: { select: { isActive: true } },
} as const;

type CakeRow = Omit<Cake, "sectionId"> & {
  sectionId: string | null;
  section: { isActive: boolean } | null;
};

function toPublicCake({ section, sectionId, ...cake }: CakeRow): Cake {
  return { ...cake, sectionId: section?.isActive ? sectionId : null };
}

export const cakesRouter = Router();

cakesRouter.get("/", async (_req, res) => {
  const prisma = getPrisma();
  const [rows, sections] = await Promise.all([
    prisma.cake.findMany({
      where: { isActive: true },
      orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
      select: CAKE_FIELDS,
    }),
    prisma.menuSection.findMany({
      where: { isActive: true },
      orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
      select: { id: true, name: true },
    }),
  ]);
  const body: CakeListResponse = { cakes: rows.map(toPublicCake), sections };
  res.json(body);
});

cakesRouter.get("/:id", async (req, res) => {
  // A malformed id cannot be a cake: answer 404 like an unknown one, not 400.
  const params = cakeParamsSchema.safeParse(req.params);
  if (!params.success) throw new HttpError(404, "not_found");

  const row = await getPrisma().cake.findFirst({
    where: { id: params.data.id, isActive: true },
    select: CAKE_FIELDS,
  });
  if (!row) throw new HttpError(404, "not_found");
  const body: CakeResponse = { cake: toPublicCake(row) };
  res.json(body);
});
