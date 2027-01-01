/**
 * @vitest-environment node
 *
 * Data-sharing consent is owner-only: managers, cashiers and viewers cannot
 * grant, list, or revoke bank access to shop financials or customer data.
 */
import { describe, it, expect, vi, beforeEach } from "vitest";

const h = vi.hoisted(() => ({
  ctx: null as any,
  dbCalls: [] as string[],
}));

function chain(rows: unknown[]) {
  const q: any = Promise.resolve(rows);
  q.from = () => q;
  q.where = () => q;
  q.limit = () => q;
  return q;
}

vi.mock("@workspace/db", () => ({
  requireDb: () => ({
    select: () => { h.dbCalls.push("select"); return chain([]); },
    insert: () => { h.dbCalls.push("insert"); return { values: () => ({ returning: () => Promise.resolve([{ id: 77 }]) }) }; },
    update: () => { h.dbCalls.push("update"); return { set: () => ({ where: () => Promise.resolve() }) }; },
  }),
}));
vi.mock("@workspace/db/schema/bank_analytics", () => ({
  bankUsers: {},
  bankDataShares: { businessId: "bankDataShares.businessId", bankName: "bankDataShares.bankName", status: "bankDataShares.status", id: "bankDataShares.id" },
  bankReportSnapshots: {},
}));
vi.mock("@workspace/db/schema", () => ({
  transactions: {}, customers: {}, customerTransactions: {}, businesses: {},
}));
vi.mock("drizzle-orm", () => ({
  eq: (...a: unknown[]) => ({ a }), and: (...a: unknown[]) => ({ a }), gte: vi.fn(), lte: vi.fn(), sql: vi.fn(), desc: vi.fn(), isNull: vi.fn(),
}));
vi.mock("../rbac.js", () => ({ requireDeviceContext: vi.fn(async () => h.ctx) }));
vi.mock("../auth.js", () => ({ verifyJwt: vi.fn() }));
vi.mock("../analyticsHelpers.js", () => ({ getBankUserFromToken: vi.fn(), buildReportPayload: vi.fn() }));

import router from "../analytics.js";

function handler(method: "post" | "delete" | "get", path: string): any {
  for (const layer of (router as any).stack) {
    if (layer.route?.path === path && layer.route.methods?.[method]) {
      return layer.route.stack[layer.route.stack.length - 1].handle;
    }
  }
  throw new Error(`${method.toUpperCase()} ${path} not found`);
}

function makeRes() {
  const res: any = { statusCode: 200 };
  res.status = vi.fn(function (this: any, code: number) { this.statusCode = code; return res; });
  res.json = vi.fn(function (this: any, body: unknown) { res.body = body; return res; });
  return res;
}

describe("analytics share routes are owner-only", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    h.dbCalls.length = 0;
  });

  for (const role of ["manager", "cashier", "viewer", "trusted_staff"]) {
    it(`denies POST /share for ${role}`, async () => {
      h.ctx = { userId: 2, businessId: 10, role, permissions: {} };
      const res = makeRes();
      await handler("post", "/share")({ body: { bankName: "CBE" } }, res);
      expect(res.statusCode).toBe(403);
      expect(res.body).toEqual({ error: "Owner only" });
      expect(h.dbCalls).toHaveLength(0);
    });
  }

  it("denies DELETE /share/:id for a manager", async () => {
    h.ctx = { userId: 2, businessId: 10, role: "manager", permissions: {} };
    const res = makeRes();
    await handler("delete", "/share/:id")({ params: { id: "5" }, body: {} }, res);
    expect(res.statusCode).toBe(403);
    expect(h.dbCalls).toHaveLength(0);
  });

  it("denies GET /shares for a cashier", async () => {
    h.ctx = { userId: 2, businessId: 10, role: "cashier", permissions: {} };
    const res = makeRes();
    await handler("get", "/shares")({ params: {}, body: {} }, res);
    expect(res.statusCode).toBe(403);
    expect(h.dbCalls).toHaveLength(0);
  });

  it("rejects unauthenticated requests with 401", async () => {
    h.ctx = null;
    const res = makeRes();
    await handler("post", "/share")({ body: { bankName: "CBE" } }, res);
    expect(res.statusCode).toBe(401);
    expect(h.dbCalls).toHaveLength(0);
  });

  it("allows an owner to create a share", async () => {
    h.ctx = { userId: 1, businessId: 10, role: "owner", permissions: {} };
    const res = makeRes();
    await handler("post", "/share")({ body: { bankName: "CBE" } }, res);
    expect(res.statusCode).toBe(200);
    expect(res.body).toEqual({ ok: true, shareId: 77 });
    expect(h.dbCalls).toEqual(["select", "insert"]);
  });
});
