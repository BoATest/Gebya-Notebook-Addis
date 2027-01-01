/**
 * @vitest-environment node
 *
 * Invite-link tests for POST /api/business/join/:token.
 * A valid bearer link is not enough once signed in: the caller's account phone
 * must match the phone the invite was addressed to (same rule as
 * /invites/:inviteId/accept).
 */
import { describe, it, expect, vi, beforeEach } from "vitest";

const h = vi.hoisted(() => ({
  selectQueue: [] as unknown[][],
  insertCalls: [] as any[],
  updateCalls: [] as any[],
  getUserIdFromRequest: vi.fn(),
  findValidInvite: vi.fn(),
}));

function chainable(rows: unknown[]) {
  const p: any = Promise.resolve(rows);
  p.from = () => p;
  p.where = () => p;
  p.limit = () => p;
  return p;
}

const tx = {
  select: vi.fn(() => chainable(h.selectQueue.shift() ?? [])),
  insert: vi.fn(() => ({
    values: (values: any) => {
      h.insertCalls.push({ values });
      return Promise.resolve([]);
    },
  })),
  update: vi.fn(() => ({
    set: (values: any) => {
      h.updateCalls.push({ values });
      return { where: vi.fn(() => Promise.resolve()) };
    },
  })),
};
const mockDb = { transaction: vi.fn((fn: any) => fn(tx)) };

vi.mock("@workspace/db", () => ({ requireDb: () => mockDb }));
vi.mock("@workspace/db/schema", () => ({
  businesses: { id: "businesses.id", name: "businesses.name" },
  businessMembers: { businessId: "bm.businessId", userId: "bm.userId" },
  invites: { token: "invites.token", acceptedAt: "invites.acceptedAt", revokedAt: "invites.revokedAt", expiresAt: "invites.expiresAt" },
  users: { id: "users.id", phoneNumber: "users.phoneNumber" },
  normalizePhone: (p?: string) => p ?? null,
}));
vi.mock("drizzle-orm", () => ({
  and: (...a: unknown[]) => ({ a }),
  eq: (...a: unknown[]) => ({ a }),
  gt: (...a: unknown[]) => ({ a }),
  isNull: (...a: unknown[]) => ({ a }),
}));
vi.mock("crypto", () => ({ default: { randomBytes: vi.fn(() => Buffer.from("x")) } }));
vi.mock("../../middlewares/requireRole.js", () => ({
  requireRole: () => (_req: any, _res: any, next: any) => next(),
}));
vi.mock("../auth.js", () => ({ verifyJwt: vi.fn(() => null) }));
vi.mock("../businessHelpers.js", () => ({
  getUserIdFromRequest: h.getUserIdFromRequest,
  getRequestedBizId: () => undefined,
  getBusinessForUser: vi.fn(),
  findValidInvite: h.findValidInvite,
}));
vi.mock("@workspace/db/schema/permission-defaults", () => ({
  resolvePermissions: () => ({}),
  getRoleDefault: () => ({}),
}));

import router from "../business.js";

function getJoinByTokenHandler(): any {
  for (const layer of (router as any).stack) {
    if (layer.route?.path === "/join/:token" && layer.route.methods?.post) {
      return layer.route.stack[layer.route.stack.length - 1].handle;
    }
  }
  throw new Error("POST /join/:token handler not found");
}

function makeRes() {
  const res: any = { statusCode: 200 };
  res.status = vi.fn(function (this: any, code: number) { this.statusCode = code; return res; });
  res.json = vi.fn(function (this: any, body: unknown) { res.body = body; return res; });
  return res;
}

const invite = {
  id: 9,
  businessId: 5,
  role: "cashier",
  phoneNumber: "+251911223344",
  invitedByUserId: 1,
  staffName: "Abebe",
  acceptedAt: null,
  revokedAt: null,
  expiresAt: new Date(Date.now() + 86_400_000),
};

describe("POST /api/business/join/:token phone binding", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    h.selectQueue.length = 0;
    h.insertCalls.length = 0;
    h.updateCalls.length = 0;
    h.findValidInvite.mockResolvedValue(invite);
  });

  it("returns requires_auth for an unauthenticated visitor without querying user phone", async () => {
    h.getUserIdFromRequest.mockReturnValue(null);
    h.selectQueue.push([{ name: "Shop Five" }]); // business name

    const res = makeRes();
    await getJoinByTokenHandler()({ params: { token: "tok" }, headers: {}, body: {} }, res);

    expect(res.statusCode).toBe(200);
    expect(res.body).toMatchObject({ ok: true, requires_auth: true, role: "cashier" });
    expect(tx.select).toHaveBeenCalledTimes(1);
  });

  it("rejects a signed-in caller whose phone does not match the invite", async () => {
    h.getUserIdFromRequest.mockReturnValue(42);
    h.selectQueue.push([{ name: "Shop Five" }]);                  // business name
    h.selectQueue.push([{ phone: "+251922999999" }]);              // caller phone

    const res = makeRes();
    await getJoinByTokenHandler()({ params: { token: "tok" }, headers: { authorization: "Bearer t" }, body: {} }, res);

    expect(res.statusCode).toBe(404);
    expect(res.body).toEqual({ error: "Invite not found" });
    expect(h.insertCalls).toHaveLength(0);
    expect(h.updateCalls).toHaveLength(0);
  });

  it("accepts a signed-in caller whose phone matches the invite", async () => {
    h.getUserIdFromRequest.mockReturnValue(42);
    h.selectQueue.push([{ name: "Shop Five" }]);
    h.selectQueue.push([{ phone: "+251911223344" }]);
    h.selectQueue.push([]); // not yet a member
    h.selectQueue.push([{ name: "Shop Five" }]); // business name after insert

    const res = makeRes();
    await getJoinByTokenHandler()({ params: { token: "tok" }, headers: { authorization: "Bearer t" }, body: {} }, res);

    expect(res.statusCode).toBe(200);
    expect(res.body).toMatchObject({ ok: true, joined: true, shop_id: 5, role: "cashier" });
    expect(h.insertCalls[0].values).toMatchObject({ businessId: 5, userId: 42, role: "cashier" });
    expect(h.updateCalls[0].values.acceptedAt).toBeInstanceOf(Date);
  });

  it("rejects a legacy phoneless invite even for an authenticated caller", async () => {
    h.getUserIdFromRequest.mockReturnValue(42);
    h.findValidInvite.mockResolvedValue({ ...invite, phoneNumber: "unknown" });
    h.selectQueue.push([{ name: "Shop Five" }]);
    h.selectQueue.push([{ phone: "+251911223344" }]);

    const res = makeRes();
    await getJoinByTokenHandler()({ params: { token: "tok" }, headers: { authorization: "Bearer t" }, body: {} }, res);

    expect(res.statusCode).toBe(404);
    expect(h.insertCalls).toHaveLength(0);
  });
});
