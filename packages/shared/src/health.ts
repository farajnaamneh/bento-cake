import { z } from "zod";

// Body returned by GET /health on the API.
export const healthResponseSchema = z.literal("ok");
export type HealthResponse = z.infer<typeof healthResponseSchema>;
