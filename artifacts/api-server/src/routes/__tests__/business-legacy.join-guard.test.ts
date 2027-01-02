/**
 * @vitest-environment node
 *
 * Invite-code join hardening tests for POST /api/shops/join:
 *  - unauthenticated callers cannot mint a token for an existing phone
 *  - invalid codes have no side effects (no user lookup/create)
 *  - client-requested roles are ignored; the invite role is authoritative
 */
import { describe, it, expect, vi, beforeEach } from "vitest";
import type { Request } from "express";

const h = vi.hoisted(() => ({
  selectQueue: [] as unknown[][],
  insertCalls: [] as Array<{ table: unknown; values: any }>,
  updateCalls: [] as any[],
  getUserIdFromRequest: vi.fn(),
  findUserIdByPhone: vi.fn(),
  ensureUser: vi.fn(),
  getBusinessForUser: vi.fn(),
  generateJoinCode: vi.fn(() => "ABCD-EFGH"),
}));

function chainable(rows: unknown[]) {
  const p: any = Promise.resolve(rows);
  p.from = () => p;
  p.where = () => p;
  p.limit = () => p;
  return p;
}

const mockDb = {
  select: vi.fn(() => chainable(h.selectQueue.shift() ?? [])),
  insert: vi.fn((table: unknown) => ({
    values: (values: any) => {
      h.insertCalls.push({ table, values });
      return Promise.resolve([]);
    },
  })),
  update: vi.fn((table: unknown) => ({
    set: (values: any) => {
      const call = { table, values };
      h.updateCalls.push(call);
      return { where: vi.fn(() => Promise.resolve()) };
    },
  })),
};

vi.mock("@workspace/db", () => ({
  requireDb: () => mockDb,
}));

vi.mock("@workspace/db/schema", () => ({
  users: { __table: "users", id: "users.id", phoneNumber: "users.phoneNumber" },
  devices: { __table: "devices" },
  otps: { __table: "otps" },
  businesses: { __table: "businesses", id: "businesses.id", name: "businesses.name" },
  businessMembers: { __table: "businessMembers", id: "businessMembers.id", businessId: "businessMembers.businessId", userId: "businessMembers.userId", role: "businessMembers.role" },
  invites: { __table: "invites", id: "invites.id", businessId: "invites.businessId", role: "invites.role", token: "invites.token", acceptedAt: "invites.acceptedAt", revokedAt: "invites.revokedAt", expiresAt: "invites.expiresAt" },
  normalizePhone: (p?: string) => p ?? null,
}));

vi.mock("drizzle-orm", () => ({
  eq: (...a: unknown[]) => ({ a }),
  and: (...a: unknown[]) => ({ a }),
  gt: (...a: unknown[]) => ({ a }),
  isNull: (...a: unknown[]) => ({ a }),
}));

vi.mock("jsonwebtoken", () => ({
  default: { sign: () => "test-signed-jwt" },
}));

vi.mock("../auth.js", () => ({ verifyJwt: vi.fn(() => null) }));
vi.mock("../businessLegacyHelpers.js", () => ({
  getUserIdFromRequest: h.getUserIdFromRequest,
  getBusinessForUser: h.getBusinessForUser,
  ensureUser: h.ensureUser,
  findUserIdByPhone: h.findUserIdByPhone,
  generateJoinCode: h.generateJoinCode,
}));
vi.mock("../../services/telegramBotService.js", () => ({ sendTelegramTextMessage: vi.fn() }));
vi.mock("@workspace/db/schema/permission-defaults", () => ({
  resolvePermissions: (role: string) => ({ role }),
}));

import router from "../business-legacy.js";

function getJoinHandler(): any {
  for (const layer of (router as any).stack) {
    if (layer.route?.path === "/shops/join" && layer.route.methods?.post) {
      return layer.route.stack[layer.route.stack.length - 1].handle;
    }
  }
  throw new Error("POST /shops/join handler not found");
}

function makeReq(body: unknown): Request {
  return { headers: {}, body } as unknown as Request;
}

function makeRes() {
  const res: any = { statusCode: 200 };
  res.status = vi.fn(function (this: any, code: number) { this.statusCode = code; return res; });
  res.json = vi.fn(function (this: any, body: unknown) { this.body = body; return res; });
  res.cookie = vi.fn();
  res.clearCookie = vi.fn();
  return res;
}

const validInvite = { id: 11, businessId: 5, role: "cashier" };
const shop = { id: 5, name: "Shop Five" };

describe("POST /api/shops/join hardening", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    h.selectQueue.length = 0;
    h.insertCalls.length = 0;
    h.updateCalls.length = 0;
    h.getUserIdFromRequest.mockReturnValue(null);
    h.findUserIdByPhone.mockResolvedValue(null);
    h.ensureUser.mockResolvedValue(55);
  });

  it("rejects an existing phone for unauthenticated join with 409 and no token/insert", async () => {
    h.selectQueue.push([validInvite]); // invite lookup
    h.selectQueue.push([shop]);        // business lookup
    h.findUserIdByPhone.mockResolvedValue(7);

    const res = makeRes();
    await getJoinHandler()(makeReq({ join_code: "ABCD-EFGH", phone: "+251911223344", display_name: "Mallory" }), res);

    expect(res.statusCode).toBe(409);
    expect(res.body).toMatchObject({ code: "PHONE_ALREADY_REGISTERED" });
    expect(res.body.auth_token).toBeUndefined();
    expect(res.body.device_token).toBeUndefined();
    expect(h.ensureUser).not.toHaveBeenCalled();
    expect(h.insertCalls).toHaveLength(0);
  });

  it("validates the join code before creating or looking up a user", async () => {
    h.selectQueue.push([]); // invalid code
    const res = makeRes();
    await getJoinHandler()(makeReq({ join_code: "NOPE-NOPE", phone: "+251911223344" }), res);

    expect(res.statusCode).toBe(404);
    expect(h.findUserIdByPhone).not.toHaveBeenCalled();
    expect(h.ensureUser).not.toHaveBeenCalled();
    expect(h.insertCalls).toHaveLength(0);
  });

  it("ignores a client-requested elevated role and uses the invite role", async () => {
    h.getUserIdFromRequest.mockReturnValue(1);
    h.selectQueue.push([validInvite]);
    h.selectQueue.push([shop]);
    h.selectQueue.push([]); // not already a member

    const res = makeRes();
    await getJoinHandler()(makeReq({
      join_code: "ABCD-EFGH",
      display_name: "Cashier",
      role: "manager", // escalation attempt
      auto_approve: true,
    }), res);

    expect(res.statusCode).toBe(201);
    expect(res.body.role).toBe("cashier");
    const memberInsert = h.insertCalls.find((c) => (c.table as any).__table === "businessMembers");
    expect(memberInsert?.values.role).toBe("cashier");
    expect(memberInsert?.values.businessId).toBe(5);
  });

  it("degrades a legacy owner-role invite to trusted_staff, never owner", async () => {
    h.getUserIdFromRequest.mockReturnValue(1);
    h.selectQueue.push([{ ...validInvite, role: "owner" }]);
    h.selectQueue.push([shop]);
    h.selectQueue.push([]);

    const res = makeRes();
    await getJoinHandler()(makeReq({ join_code: "ABCD-EFGH", display_name: "Staff" }), res);

    expect(res.statusCode).toBe(201);
    expect(res.body.role).toBe("trusted_staff");
    const memberInsert = h.insertCalls.find((c) => (c.table as any).__table === "businessMembers");
    expect(memberInsert?.values.role).toBe("trusted_staff");
  });

  it("completes new-phone signup with the invite role and a session cookie", async () => {
    h.getUserIdFromRequest.mockReturnValue(null);
    h.findUserIdByPhone.mockResolvedValue(null);
    h.ensureUser.mockResolvedValue(55);
    h.selectQueue.push([validInvite]);
    h.selectQueue.push([shop]);
    h.selectQueue.push([]);

    const res = makeRes();
    await getJoinHandler()(makeReq({
      join_code: "ABCD-EFGH",
      phone: "+251911223344",
      display_name: "New Staff",
      role: "manager",
    }), res);

    expect(res.statusCode).toBe(201);
    expect(res.body.role).toBe("cashier");
    expect(res.body.auth_token).toBeUndefined();
    expect(res.body.device_token).toBeUndefined();
    expect(JSON.stringify(res.body)).not.toContain("test-signed-jwt");
    expect(res.cookie).toHaveBeenCalledWith("gebya_token", "test-signed-jwt", expect.objectContaining({ httpOnly: true, path: "/", sameSite: "lax" }));
    expect(h.ensureUser).toHaveBeenCalledWith("+251911223344");
  });
});
