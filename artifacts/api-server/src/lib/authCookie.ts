import type { Request, Response } from "express";
import jwt from "jsonwebtoken";

export const AUTH_COOKIE_NAME_PROD = "__Host-gebya_token";
export const AUTH_COOKIE_NAME_DEV = "gebya_token";
export const LEGACY_AUTH_COOKIE_NAME = "gebya_token";

function isProductionCookie(): boolean {
  return process.env.NODE_ENV === "production";
}

/** Current cookie name. Production uses the browser-enforced __Host- prefix. */
export function getAuthCookieName(): string {
  return isProductionCookie() ? AUTH_COOKIE_NAME_PROD : AUTH_COOKIE_NAME_DEV;
}

/** Every cookie name that may carry a live session during migration/rollout. */
export function getAuthCookieNames(): string[] {
  const current = getAuthCookieName();
  return current === LEGACY_AUTH_COOKIE_NAME
    ? [current]
    : [current, LEGACY_AUTH_COOKIE_NAME];
}

/**
 * Attributes shared by set and clear so the browser deletes the exact cookie
 * that was written. __Host- requires Secure, Path=/, and no Domain attribute.
 */
export function getAuthCookieAttributes() {
  const secure = isProductionCookie();
  return {
    httpOnly: true,
    secure,
    sameSite: "lax" as const,
    path: "/",
  };
}

/**
 * Cookie-first token extraction. Cookies are the web session channel; Bearer
 * remains supported only for explicit non-browser/API clients.
 */
export function getSessionToken(req: Request): string | null {
  const cookies = (req as any).cookies || {};
  for (const name of getAuthCookieNames()) {
    const value = cookies[name];
    if (typeof value === "string" && value) return value;
  }
  const authHeader = req.headers?.authorization || (req.headers as any)?.Authorization || "";
  const headerValue = Array.isArray(authHeader) ? authHeader[0] : authHeader;
  const raw = String(headerValue).trim();
  if (raw.length < 7 || raw.slice(0, 7).toLowerCase() !== "bearer ") return null;
  const token = raw.slice(7).trim();
  return token || null;
}

/** Write the session cookie with a Max-Age matching the JWT expiry. */
export function setAuthCookie(res: Response, token: string): void {
  let maxAge: number | undefined;
  try {
    const decoded = typeof jwt.decode === "function"
      ? (jwt.decode(token) as { exp?: number } | null)
      : null;
    if (decoded?.exp) {
      maxAge = Math.max(0, decoded.exp * 1000 - Date.now());
    }
  } catch {
    // Token was just signed; a decode failure only omits Max-Age.
  }

  const attributes = getAuthCookieAttributes();
  const cookieOptions = maxAge !== undefined ? { ...attributes, maxAge } : attributes;
  // Intentional: the signed session JWT lives only in an httpOnly, Secure
  // (production), SameSite=Lax cookie so browser code cannot read or persist
  // it. See docs/adr/0004-cookie-only-web-session.md.
  // codeql[js/clear-text-storage-of-sensitive-data]
  res.cookie(getAuthCookieName(), token, cookieOptions);

  // Drop any legacy unprefixed cookie once the prefixed one is established.
  if (getAuthCookieName() !== LEGACY_AUTH_COOKIE_NAME) {
    res.clearCookie(LEGACY_AUTH_COOKIE_NAME, attributes);
  }
}

/** Clear all session cookie variants using the same attributes as set. */
export function clearAuthCookies(res: Response): void {
  const attributes = getAuthCookieAttributes();
  for (const name of getAuthCookieNames()) {
    res.clearCookie(name, attributes);
  }
}
