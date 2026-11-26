import express from "express";
import type { HealthResponse } from "@bento/shared";

// Builds the Express app without listening, so tests can start it on a free port.
export function createApp() {
  const app = express();

  app.get("/health", (_req, res) => {
    const body: HealthResponse = "ok";
    res.type("text/plain").send(body);
  });

  return app;
}
