import express from "express";
import type { HealthResponse } from "@bento/shared";
import { errorHandler } from "./http";
import { apiRouter } from "./routes";

// Builds the Express app without listening, so tests can start it on a free port.
export function createApp() {
  const app = express();
  app.disable("x-powered-by");
  // Render runs the API behind a proxy; needed for secure cookies (admin session, stage 6).
  app.set("trust proxy", 1);
  app.use(express.json({ limit: "100kb" }));

  // Plain-text health check for Render.
  app.get("/health", (_req, res) => {
    const body: HealthResponse = "ok";
    res.type("text/plain").send(body);
  });

  app.use("/api", apiRouter);

  app.use(errorHandler);
  return app;
}
