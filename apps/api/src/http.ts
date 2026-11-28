import type { ErrorRequestHandler } from "express";

// Structural type, so the API needs no direct zod dependency: any schema from @bento/shared fits.
type ZodType<T> = {
  safeParse: (data: unknown) => { success: true; data: T } | { success: false };
};

// Shared HTTP helpers for every route. Responses never echo request bodies or personal data.

export class HttpError extends Error {
  constructor(
    readonly status: number,
    readonly code: string,
  ) {
    super(code);
  }
}

/** Validate any input (body, query, params, webhook) with a schema from @bento/shared. Throws 400. */
export function parseInput<T>(schema: ZodType<T>, data: unknown): T {
  const result = schema.safeParse(data);
  if (!result.success) {
    throw new HttpError(400, "invalid_input");
  }
  return result.data;
}

/** Last middleware: turns HttpError into JSON `{ error: code }`, everything else into 500. */
// Express recognises an error handler by its four parameters, so `_next` must stay.
// eslint-disable-next-line @typescript-eslint/no-unused-vars
export const errorHandler: ErrorRequestHandler = (err, _req, res, _next) => {
  if (err instanceof HttpError) {
    res.status(err.status).json({ error: err.code });
    return;
  }
  // body-parser errors (bad JSON, body too large) carry a 4xx status.
  const status: unknown = err && typeof err === "object" && "status" in err ? err.status : undefined;
  if (typeof status === "number" && status >= 400 && status < 500) {
    res.status(status).json({ error: "bad_request" });
    return;
  }
  // Log only the error type and message, never request data (CLAUDE.md: no personal data in logs).
  console.error("Unhandled error:", err instanceof Error ? err.message : "unknown");
  res.status(500).json({ error: "internal_error" });
};
