import { Router } from "express";
import { cakesRouter } from "./cakes";

// Every API route lives under /api. Each feature adds ONE line here, mounting its own router
// from its own file (routes/<feature>.ts). When rebasing, keep every line from both sides.
export const apiRouter = Router();

apiRouter.get("/health", (_req, res) => {
  res.json({ ok: true });
});

apiRouter.use("/cakes", cakesRouter);
