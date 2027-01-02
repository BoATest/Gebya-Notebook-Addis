/**
 * @vitest-environment node
 *
 * Session-abuse regression tests for the central revocation gate.
 * Logout stores the JWT jti in revoked_tokens; the gate must reject that token
 * on every protected route while leaving public auth/pay/health paths reachable.
 */
import { describe, it, expect, vi, beforeEach } from "vitest";
import jwt from "jsonwebtoken";
import type { Request } from "express";

const h = vi.hoisted(() => ({
  select: vi.fn(),
}));

vi.mock("@workspace/db", () => ({
  requireDb: () => ({ select: h.select }),
}));
vi.mock("@workspace/db/schema", () => ({
  revokedTokens: { jti: "revokedTokens.jti" },
}));
vi.mock("drizzle-orm", () => ({
  eq: (col: unknown, val: unknown) => ({ col, val }),
}));

import { requireActiveSession } from "../requireActiveSession.js";

const SECRET = "test-secret-for-unit-tests";

function chainable(rows: unknown[]) {
  const q: any = {};
  q.from = vi.fn(() => q);
  q.where = vi.fn(() => q);
  q.limit = vi.fn(() => Promise.resolve(rows));
  return q;
}

function makeRes() {
  const res: any = {
    statusCode: 200,
    locals: { requestId: "req-test-1" },
    status: vi.fn(function (this: any, code: number) { this.statusCode = code; return res; }),
    json: vi.fn(function (this: any, body: unknown) { this.body = body; return res; }),
  };
  return res;
}

function makeReq(overrides: Partial<Request> = {}): Request {
  return {
    originalUrl: "/api/sync/pull",
    url: "/api/sync/pull",
    headers: {},
    cookies: {},
    ...overrides,
  } as unknown as Request;
}

describe("requireActiveSession", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    process.env.JWT_SECRET = SECRET;
  });

  it("rejects a revoked token with 401 SESSION_REVOKED", async () => {
    const token = jwt.sign({ userId: 1, jti: "revoked-jti" }, SECRET, { expiresIn: "1h" });
    h.select.mockReturnValueOnce(chainable([{ jti: "revoked-jti" }]));
    const req = makeReq({ headers: { authorization: `Bearer ${token}` } });
    const res = makeRes();
    const next = vi.fn();

    await requireActiveSession(req, res, next);

    expect(res.statusCode).toBe(401);
    expect(res.body).toMatchObject({ code: "SESSION_REVOKED", request_id: "req-test-1" });
    expect(next).not.toHaveBeenCalled();
  });

  it("allows a token whose jti is not revoked", async () => {
    const token = jwt.sign({ userId: 1, jti: "active-jti" }, SECRET, { expiresIn: "1h" });
    h.select.mockReturnValueOnce(chainable([]));
    const res = makeRes();
    const next = vi.fn();

    await requireActiveSession(makeReq({ headers: { authorization: `Bearer ${token}` } }), res, next);

    expect(next).toHaveBeenCalledTimes(1);
    expect(res.statusCode).toBe(200);
  });

  it("rejects a revoked httpOnly cookie token too", async () => {
    const token = jwt.sign({ userId: 1, jti: "cookie-jti" }, SECRET, { expiresIn: "1h" });
    h.select.mockReturnValueOnce(chainable([{ jti: "cookie-jti" }]));
    const res = makeRes();
    const next = vi.fn();

    await requireActiveSession(makeReq({ cookies: { gebya_token: token } }), res, next);

    expect(res.statusCode).toBe(401);
    expect(next).not.toHaveBeenCalled();
  });

  it("checks the __Host- cookie in production and legacy cookie during migration", async () => {
    const token = jwt.sign({ userId: 1, jti: "prod-cookie-jti" }, SECRET, { expiresIn: "1h" });
    const prev = process.env.NODE_ENV;
    process.env.NODE_ENV = "production";
    try {
      for (const cookies of [{ "__Host-gebya_token": token }, { gebya_token: token }]) {
        h.select.mockReturnValueOnce(chainable([]));
        const res = makeRes();
        const next = vi.fn();
        await requireActiveSession(makeReq({ cookies }), res, next);
        expect(next).toHaveBeenCalledTimes(1);
      }
    } finally {
      process.env.NODE_ENV = prev;
    }
  });

  it("skips public auth/logout/refresh/pay/health paths", async () => {
    const token = jwt.sign({ userId: 1, jti: "revoked-jti" }, SECRET, { expiresIn: "1h" });
    for (const path of ["/api/auth/logout", "/api/auth/refresh", "/auth/otp", "/api/pay", "/api/healthz", "/api/readyz"]) {
      h.select.mockReset();
      const res = makeRes();
      const next = vi.fn();
      await requireActiveSession(makeReq({ originalUrl: path, url: path, headers: { authorization: `Bearer ${token}` } }), res, next);
      expect(next).toHaveBeenCalledTimes(1);
      expect(h.select).not.toHaveBeenCalled();
    }
  });

  it("does not query the DB when no token is present", async () => {
    const res = makeRes();
    const next = vi.fn();
    await requireActiveSession(makeReq(), res, next);
    expect(next).toHaveBeenCalledTimes(1);
    expect(h.select).not.toHaveBeenCalled();
  });

  it("returns 503 when the revocation store is unavailable (fail closed)", async () => {
    const token = jwt.sign({ userId: 1, jti: "any-jti" }, SECRET, { expiresIn: "1h" });
    h.select.mockImplementationOnce(() => { throw new Error("db down"); });
    const res = makeRes();
    const next = vi.fn();

    await requireActiveSession(makeReq({ headers: { authorization: `Bearer ${token}` } }), res, next);

    expect(res.statusCode).toBe(503);
    expect(res.body).toMatchObject({ code: "SESSION_CHECK_UNAVAILABLE" });
    expect(next).not.toHaveBeenCalled();
  });
});
