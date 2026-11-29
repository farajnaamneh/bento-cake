// Admin session (D-34, D-41): one password from ADMIN_PASSWORD, a signed httpOnly cookie, checked by the API.
// node:crypto only. Never log the password, the token or the cookie header.
import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import type { CookieOptions, Request, RequestHandler, Response } from "express";
import { HttpError } from "../http";

export const ADMIN_COOKIE = "bento_admin";
export const SESSION_TTL_MS = 12 * 60 * 60 * 1000;
const TOKEN_VERSION = "v1";
const MIN_SECRET_LENGTH = 32;

type AdminConfig = { password: string; secret: string };

/** Read at request time, so tests and deploys can set the variables after import. */
function adminConfig(): AdminConfig {
  const password = process.env.ADMIN_PASSWORD;
  const secret = process.env.ADMIN_SESSION_SECRET;
  if (!password || !secret || secret.length < MIN_SECRET_LENGTH) {
    throw new HttpError(500, "admin_not_configured");
  }
  return { password, secret };
}

function sha256(value: string): Buffer {
  return createHash("sha256").update(value, "utf8").digest();
}

/** Constant-time password check on fixed-length hashes, so the length leaks nothing either. */
export function isCorrectPassword(candidate: string): boolean {
  return timingSafeEqual(sha256(candidate), sha256(adminConfig().password));
}

function sign(payload: string, secret: string): string {
  return createHmac("sha256", secret).update(payload, "utf8").digest("base64url");
}

/** Token: `v1.<expiresAtMs>.<HMAC-SHA256 of "v1.<expiresAtMs>">`. Holds no personal data. */
export function createSessionToken(now: number = Date.now()): string {
  const payload = `${TOKEN_VERSION}.${now + SESSION_TTL_MS}`;
  return `${payload}.${sign(payload, adminConfig().secret)}`;
}

export function isValidSessionToken(token: string, now: number = Date.now()): boolean {
  const parts = token.split(".");
  if (parts.length !== 3) return false;
  const [version, expires, signature] = parts as [string, string, string];
  if (version !== TOKEN_VERSION || !/^\d{1,15}$/.test(expires)) return false;

  const expected = Buffer.from(sign(`${version}.${expires}`, adminConfig().secret));
  const given = Buffer.from(signature);
  if (given.length !== expected.length || !timingSafeEqual(given, expected)) return false;
  return Number(expires) > now;
}

/** Minimal Cookie header parser (no cookie-parser dependency). */
export function readCookie(req: Request, name: string): string | undefined {
  const header = req.headers.cookie;
  if (!header) return undefined;
  for (const part of header.split(";")) {
    const eq = part.indexOf("=");
    if (eq === -1 || part.slice(0, eq).trim() !== name) continue;
    try {
      return decodeURIComponent(part.slice(eq + 1).trim());
    } catch {
      return undefined;
    }
  }
  return undefined;
}

function cookieOptions(): CookieOptions {
  return {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
  };
}

export function setSessionCookie(res: Response, token: string): void {
  res.cookie(ADMIN_COOKIE, token, { ...cookieOptions(), maxAge: SESSION_TTL_MS });
}

export function clearSessionCookie(res: Response): void {
  res.clearCookie(ADMIN_COOKIE, cookieOptions());
}

/** Guards every /api/admin route except login. Only the API decides admin access (D-41). */
export const requireAdmin: RequestHandler = (req, _res, next) => {
  const token = readCookie(req, ADMIN_COOKIE);
  if (!token || !isValidSessionToken(token)) {
    next(new HttpError(401, "unauthorized"));
    return;
  }
  next();
};

// ---------- Login rate limit: in memory, per IP, failed attempts only ----------

export const LOGIN_MAX_FAILURES = 5;
export const LOGIN_WINDOW_MS = 15 * 60 * 1000;

type Failures = { count: number; windowStart: number };
const failures = new Map<string, Failures>();

function clientKey(req: Request): string {
  return req.ip ?? req.socket.remoteAddress ?? "unknown";
}

/** Throws 429 while this IP has too many failed logins in the current window. */
export function assertLoginAllowed(req: Request, now: number = Date.now()): void {
  const entry = failures.get(clientKey(req));
  if (entry && now - entry.windowStart < LOGIN_WINDOW_MS && entry.count >= LOGIN_MAX_FAILURES) {
    throw new HttpError(429, "too_many_attempts");
  }
}

export function recordLoginFailure(req: Request, now: number = Date.now()): void {
  const key = clientKey(req);
  const entry = failures.get(key);
  if (!entry || now - entry.windowStart >= LOGIN_WINDOW_MS) {
    failures.set(key, { count: 1, windowStart: now });
  } else {
    entry.count += 1;
  }
  // Keep the map small: drop windows that are over.
  if (failures.size > 1000) {
    for (const [k, v] of failures) {
      if (now - v.windowStart >= LOGIN_WINDOW_MS) failures.delete(k);
    }
  }
}

export function clearLoginFailures(req: Request): void {
  failures.delete(clientKey(req));
}

/** Tests only. */
export function resetLoginRateLimit(): void {
  failures.clear();
}
