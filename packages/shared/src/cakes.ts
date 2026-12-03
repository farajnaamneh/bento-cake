import { z } from "zod";

// Menu cakes (PRD story 1, FR-1). Public data only: no personal data ever goes through these shapes.

/** One active cake as the API returns it. Money is in agorot (integer). */
export const cakeSchema = z.object({
  id: z.uuid(),
  name: z.string().min(1),
  description: z.string(),
  /** Display text, e.g. 'קוטר 10 ס"מ'. */
  sizeLabel: z.string().min(1),
  priceAgorot: z.number().int().nonnegative(),
  /** Photo path or URL, or null: the site then shows the default image. */
  imageUrl: z.string().min(1).nullable(),
  /** Null = unknown: the site shows "יש לשאול אותנו". */
  allergens: z.string().nullable(),
  /** Menu section (D-49). Null = no section, or an inactive one: shown last, under "עוד עוגות". */
  sectionId: z.uuid().nullable(),
});
export type Cake = z.infer<typeof cakeSchema>;

/** One active menu section (D-49), e.g. "ימי הולדת". */
export const menuSectionSchema = z.object({
  id: z.uuid(),
  name: z.string().min(1),
});
export type MenuSection = z.infer<typeof menuSectionSchema>;

/** GET /api/cakes: active cakes in menu order (sort_order), and active sections in their order. */
export const cakeListResponseSchema = z.object({
  cakes: z.array(cakeSchema),
  sections: z.array(menuSectionSchema),
});
export type CakeListResponse = z.infer<typeof cakeListResponseSchema>;

/** GET /api/cakes/:id. Unknown, inactive or malformed id -> 404 { error: "not_found" }. */
export const cakeParamsSchema = z.object({ id: z.uuid() });
export type CakeParams = z.infer<typeof cakeParamsSchema>;

export const cakeResponseSchema = z.object({ cake: cakeSchema });
export type CakeResponse = z.infer<typeof cakeResponseSchema>;
