/**
 * @vitest-environment node
 */
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import jwt from "jsonwebtoken";
import type { Response } from "express";
import {
  AUTH_COOKIE_NAME_PROD,
  AUTH_COOKIE_NAME_DEV,
  LEGACY_AUTH_COOKIE_NAME,
  getAuthCookieName,
  getAuthCookieNames,
  getAuthCookieAttributes,
  getSessionToken,
  setAuthCookie,
  clearAuthCookies,
} from "../authCookie.js";

function makeRes() {
  const res: any = {};
  res.cookie = vi.fn();
  res.clearCookie = vi.fn();
  return res as Response & { cookie: any; clearCookie: any };
}

const originalNodeEnv = process.env.NODE_ENV;

describe("authCookie", () => {
  beforeEach(() => {
    process.env.NODE_ENV = "development";
  });
  afterEach(() => {
    process.env.NODE_ENV = originalNodeEnv;
  });

  it("uses the legacy name in dev and __Host- in production", () => {
    expect(getAuthCookieName()).toBe(AUTH_COOKIE_NAME_DEV);
    process.env.NODE_ENV = "production";
    expect(getAuthCookieName()).toBe(AUTH_COOKIE_NAME_PROD);
    expect(getAuthCookieNames()).toEqual([AUTH_COOKIE_NAME_PROD, LEGACY_AUTH_COOKIE_NAME]);
  });

  it("sets HttpOnly/SameSite/path and Max-Age derived from the JWT expiry", () => {
    const token = jwt.sign({ userId: 1 }, "secret", { expiresIn: "3600s" });
    const exp = (jwt.decode(token) as { exp: number }).exp;
    const res = makeRes();
    const before = Date.now();
    setAuthCookie(res, token);
    const after = Date.now();

    expect(res.cookie).toHaveBeenCalledTimes(1);
    const [name, value, options] = res.cookie.mock.calls[0];
    expect(name).toBe(AUTH_COOKIE_NAME_DEV);
    expect(value).toBe(token);
    expect(options).toMatchObject({ httpOnly: true, secure: false, sameSite: "lax", path: "/" });
    expect(options.domain).toBeUndefined();
    // TTL is roughly one hour, never the old hard-coded 365 days.
    expect(options.maxAge).toBeGreaterThan(3500 * 1000);
    expect(options.maxAge).toBeLessThanOrEqual(Math.max(0, exp * 1000 - before));
    expect(options.maxAge).toBeGreaterThanOrEqual(Math.max(0, exp * 1000 - after));
    expect(options.maxAge).toBeLessThan(366 * 24 * 60 * 60 * 1000);
  });

  it("uses the __Host- cookie name with Secure in production and clears legacy", () => {
    process.env.NODE_ENV = "production";
    const token = jwt.sign({ userId: 1 }, "secret", { expiresIn: "1h" });
    const res = makeRes();
    setAuthCookie(res, token);

    const [name, , options] = res.cookie.mock.calls[0];
    expect(name).toBe(AUTH_COOKIE_NAME_PROD);
    expect(options).toMatchObject({ httpOnly: true, secure: true, sameSite: "lax", path: "/" });
    expect(options.domain).toBeUndefined();
    expect(res.clearCookie).toHaveBeenCalledWith(LEGACY_AUTH_COOKIE_NAME, getAuthCookieAttributes());
  });

  it("clears every cookie variant with the same attributes used to set them", () => {
    process.env.NODE_ENV = "production";
    const res = makeRes();
    clearAuthCookies(res);

    const attributes = { httpOnly: true, secure: true, sameSite: "lax", path: "/" };
    expect(getAuthCookieAttributes()).toEqual(attributes);
    expect(res.clearCookie).toHaveBeenCalledWith(AUTH_COOKIE_NAME_PROD, attributes);
    expect(res.clearCookie).toHaveBeenCalledWith(LEGACY_AUTH_COOKIE_NAME, attributes);
  });

  it("extracts the current cookie first, accepts the legacy cookie, then Bearer", () => {
    process.env.NODE_ENV = "production";
    expect(getSessionToken({ cookies: { [AUTH_COOKIE_NAME_PROD]: "new", [LEGACY_AUTH_COOKIE_NAME]: "old" }, headers: {} } as any)).toBe("new");
    expect(getSessionToken({ cookies: { [LEGACY_AUTH_COOKIE_NAME]: "legacy" }, headers: {} } as any)).toBe("legacy");
    expect(getSessionToken({ cookies: {}, headers: { authorization: "Bearer api-token" } } as any)).toBe("api-token");
    expect(getSessionToken({ cookies: {}, headers: {} } as any)).toBeNull();
  });
});
