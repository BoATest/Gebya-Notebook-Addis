/**
 * @vitest-environment node
 *
 * Executable version of the role/permission matrix:
 *  - cross-shop contexts are rejected (explicit business selector is exact)
 *  - malformed business selectors never fall back to another tenant
 *  - requireRole / requireShopMatch / requirePermission enforce server-side
 */
import { describe, it, expect, vi, beforeEach } from "vitest";

const h = vi.hoisted(() => ({
  members: [] as Array<{ userId: number; businessId: number; role: string; active: boolean; permissions?: Record<string, boolean> }>,
  auditInserts: [] as any[],
  verifyJwt: vi.fn(),
  db: null as any,
}));

vi.mock("@workspace/db", () => ({
  requireDb: () => h.db,
  db: h.db,
}));
vi.mock("@workspace/db/schema", () => ({
  businessMembers: {
    userId: "businessMembers.userId",
    businessId: "businessMembers.businessId",
    role: "businessMembers.role",
    active: "businessMembers.active",
    permissions: "businessMembers.permissions",
  },
}));
vi.mock("@workspace/db/schema/audit_log", () => ({
  auditLog: { __table: "auditLog" },
}));
vi.mock("@workspace/db/schema/permission-defaults", () => ({
  resolvePermissions: (role: string, overrides?: Record<string, boolean>) => {
    const defaults = role === "owner"
      ? { can_manage_team: true, can_delete_records: true, can_edit_settings: true, can_add_records: true, can_view_reports: true }
      : role === "manager"
        ? { can_manage_team: true, can_delete_records: true, can_edit_settings: true, can_add_records: true, can_view_reports: false }
        : role === "cashier"
          ? { can_manage_team: false, can_delete_records: false, can_edit_settings: false, can_add_records: true, can_view_reports: false }
          : { can_manage_team: false, can_delete_records: false, can_edit_settings: false, can_add_records: false, can_view_reports: false };
    return { ...defaults, ...(overrides || {}) };
  },
}));
vi.mock("drizzle-orm", () => ({
  eq: (col: string, val: unknown) => ({ op: "eq", col, val }),
  and: (...conds: unknown[]) => ({ op: "and", conds }),
  sql: Object.assign(vi.fn(() => ({})), { raw: vi.fn(() => ({})) }),
}));
vi.mock("../auth.js", () => ({ verifyJwt: h.verifyJwt }));

function matches(cond: any, row: any): boolean {
  if (!cond) return true;
  if (cond.op === "and") return cond.conds.every((c: any) => matches(c, row));
  if (cond.op === "eq") {
    const key = String(cond.col).split(".").pop()!;
    return row[key] === cond.val;
  }
  return true;
}

h.db = {
  select: vi.fn(() => {
    const q: any = { table: null, cond: null };
    q.from = (table: unknown) => { q.table = table; return q; };
    q.where = (cond: unknown) => { q.cond = cond; return q; };
    q.limit = (n: number) => Promise.resolve(h.members.filter((m) => matches(q.cond, m)).slice(0, n));
    return q;
  }),
  insert: vi.fn(() => ({
    values: (values: any) => {
      h.auditInserts.push(values);
      return Promise.resolve([]);
    },
  })),
};

import { requireDeviceContext, requirePermission, requireShopMatch } from "../rbac.js";
import { requireRole } from "../../middlewares/requireRole.js";

function makeRes() {
  const res: any = { statusCode: 200 };
  res.status = vi.fn(function (this: any, code: number) { this.statusCode = code; return res; });
  res.json = vi.fn(function (this: any, body: unknown) { res.body = body; return res; });
  return res;
}

function makeReq(overrides: any = {}): any {
  return {
    headers: { authorization: "Bearer token" },
    method: "POST",
    url: "/api/sync/push",
    originalUrl: "/api/sync/push",
    params: {},
    ...overrides,
  };
}

describe("permission matrix enforcement", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    h.auditInserts.length = 0;
    h.verifyJwt.mockReturnValue({ userId: 1 });
    h.members = [
      { userId: 1, businessId: 10, role: "owner", active: true },
      { userId: 2, businessId: 10, role: "cashier", active: true },
      { userId: 3, businessId: 10, role: "viewer", active: true },
      { userId: 4, businessId: 10, role: "manager", active: true },
      { userId: 9, businessId: 99, role: "owner", active: true },
    ];
  });

  it("resolves the user's own business when no selector is sent", async () => {
    const ctx = await requireDeviceContext(makeReq());
    expect(ctx).toMatchObject({ userId: 1, businessId: 10, role: "owner" });
  });

  it("returns null when the explicit business selector is another shop", async () => {
    const ctx = await requireDeviceContext(makeReq({ headers: { authorization: "Bearer token", "x-business-id": "99" } }));
    expect(ctx).toBeNull();
  });

  it("returns null for a malformed business selector instead of falling back", async () => {
    const ctx = await requireDeviceContext(makeReq({ headers: { authorization: "Bearer token", "x-business-id": "abc" } }));
    expect(ctx).toBeNull();
  });

  it("rejects a deactivated member", async () => {
    h.members[0].active = false;
    const ctx = await requireDeviceContext(makeReq());
    expect(ctx).toBeNull();
  });

  it("requireRole rejects a manager from an owner-only route", async () => {
    h.verifyJwt.mockReturnValue({ userId: 4 });
    const res = makeRes();
    const next = vi.fn();
    await requireRole("owner")(makeReq(), res, next);
    expect(res.statusCode).toBe(403);
    expect(next).not.toHaveBeenCalled();
  });

  it("requireRole rejects a cross-shop business selector", async () => {
    const res = makeRes();
    const next = vi.fn();
    await requireRole("owner")(makeReq({ headers: { authorization: "Bearer token", "x-business-id": "99" } }), res, next);
    expect(res.statusCode).toBe(403);
    expect(next).not.toHaveBeenCalled();
  });

  it("requirePermission blocks a cashier from reports and writes an audit entry", async () => {
    h.verifyJwt.mockReturnValue({ userId: 2 });
    const res = makeRes();
    const next = vi.fn();
    const middleware = requirePermission("can_view_reports");
    await middleware(makeReq(), res, next);
    expect(res.statusCode).toBe(403);
    expect(res.body.missing_permission).toBe("can_view_reports");
    expect(next).not.toHaveBeenCalled();
    expect(h.auditInserts[0]).toMatchObject({
      businessId: 10,
      action: "ATTEMPTED_VIOLATION",
      blockedPermission: "can_view_reports",
    });
  });

  it("requirePermission lets an owner through regardless of stored flags", async () => {
    const res = makeRes();
    const next = vi.fn();
    await requirePermission("can_view_reports")(makeReq(), res, next);
    expect(next).toHaveBeenCalledTimes(1);
  });

  it("requireShopMatch rejects a path shop_id that differs from the context business", () => {
    const res = makeRes();
    const next = vi.fn();
    const req = makeReq({ params: { shop_id: "99" } });
    req.deviceContext = { userId: 1, businessId: 10, role: "owner", permissions: {} };
    requireShopMatch("shop_id")(req, res, next);
    expect(res.statusCode).toBe(403);
    expect(next).not.toHaveBeenCalled();
  });

  it("requireShopMatch allows the matching shop", () => {
    const res = makeRes();
    const next = vi.fn();
    const req = makeReq({ params: { shop_id: "10" } });
    req.deviceContext = { userId: 1, businessId: 10, role: "owner", permissions: {} };
    requireShopMatch("shop_id")(req, res, next);
    expect(next).toHaveBeenCalledTimes(1);
  });
});
