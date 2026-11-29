// /api/admin: owner login and orders (PRD stories 12-14, D-34, D-41).
// Every route except login requires the signed admin cookie. Never log bodies, cookies, names or phones.
import { Router } from "express";
import {
  adminLoginRequestSchema,
  adminOrderParamsSchema,
  adminOrdersQuerySchema,
  adminStatusUpdateSchema,
  type AdminOkResponse,
  type AdminOrdersResponse,
  type AdminStatusUpdateResponse,
} from "@bento/shared";
import { changeOrderStatus, listOrdersForDay } from "../admin/orders";
import {
  assertLoginAllowed,
  clearLoginFailures,
  clearSessionCookie,
  createSessionToken,
  isCorrectPassword,
  recordLoginFailure,
  requireAdmin,
  setSessionCookie,
} from "../admin/session";
import { getPrisma } from "../db";
import { HttpError, parseInput } from "../http";

export const adminRouter = Router();

// Admin responses carry personal data: never cache them anywhere.
adminRouter.use((_req, res, next) => {
  res.set("Cache-Control", "no-store");
  next();
});

adminRouter.post("/login", (req, res) => {
  assertLoginAllowed(req);
  const { password } = parseInput(adminLoginRequestSchema, req.body);
  if (!isCorrectPassword(password)) {
    recordLoginFailure(req);
    throw new HttpError(401, "invalid_credentials");
  }
  clearLoginFailures(req);
  setSessionCookie(res, createSessionToken());
  const body: AdminOkResponse = { ok: true };
  res.json(body);
});

adminRouter.post("/logout", (_req, res) => {
  clearSessionCookie(res);
  const body: AdminOkResponse = { ok: true };
  res.json(body);
});

adminRouter.use(requireAdmin);

/** Lets the web app check the session (redirects only; the API still guards every route). */
adminRouter.get("/session", (_req, res) => {
  const body: AdminOkResponse = { ok: true };
  res.json(body);
});

adminRouter.get("/orders", async (req, res) => {
  const { date } = parseInput(adminOrdersQuerySchema, req.query);
  const body: AdminOrdersResponse = { date, orders: await listOrdersForDay(getPrisma(), date) };
  res.json(body);
});

adminRouter.patch("/orders/:id/status", async (req, res) => {
  const { id } = parseInput(adminOrderParamsSchema, req.params);
  const { status } = parseInput(adminStatusUpdateSchema, req.body);
  const body: AdminStatusUpdateResponse = { order: await changeOrderStatus(getPrisma(), id, status) };
  res.json(body);
});
