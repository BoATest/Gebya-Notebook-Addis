/**
 * @vitest-environment node
 *
 * Cross-role tests: managers may deactivate/reactivate staff, but never an
 * owner or a peer manager.
 */
import { describe, it, expect, vi, beforeEach } from "vitest";

const h = vi.hoisted(() => ({
  selectQueue: [] as unknown[][],
  updateCalls: [] as any[],
  verifyJwt: vi.fn(),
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
  insert: vi.fn(),
  update: vi.fn((table: unknown) => ({
    set: (values: any) => {
      h.updateCalls.push({ table, values });
      return { where: vi.fn(() => Promise.resolve()) };
    },
  })),
};

vi.mock("@workspace/db", () => ({ requireDb: () => mockDb }));
vi.mock("@workspace/db/schema", () => ({
  users: {}, devices: {}, otps: {}, businesses: {},
  businessMembers: { __table: "businessMembers", id: "id", businessId: "businessId", userId: "userId", role: "role", active: "active" },
  invites: {},
  normalizePhone: (p?: string) => p ?? null,
}));
vi.mock("drizzle-orm", () => ({
  eq: (...a: unknown[]) => ({ a }),
  and: (...a: unknown[]) => ({ a }),
  gt: (...a: unknown[]) => ({ a }),
  isNull: (...a: unknown[]) => ({ a }),
}));
vi.mock("jsonwebtoken", () => ({ default: { sign: vi.fn() } }));
vi.mock("../auth.js", () => ({ verifyJwt: h.verifyJwt }));
vi.mock("../../services/telegramBotService.js", () => ({ sendTelegramTextMessage: vi.fn() }));
vi.mock("@workspace/db/schema/permission-defaults", () => ({ resolvePermissions: vi.fn(() => ({})) }));

import router from "../business-legacy.js";

function getHandler(action: "deactivate" | "reactivate"): any {
  for (const layer of (router as any).stack) {
    if (layer.route?.path === `/staff/:staff_id/${action}` && layer.route.methods?.post) {
      return layer.route.stack[layer.route.stack.length - 1].handle;
    }
  }
  throw new Error(`POST /staff/:staff_id/${action} not found`);
}

function makeReq(staffId: string): any {
  return { headers: { authorization: "Bearer token" }, params: { staff_id: staffId }, body: {} };
}

function makeRes() {
  const res: any = { statusCode: 200 };
  res.status = vi.fn(function (this: any, code: number) { this.statusCode = code; return res; });
  res.json = vi.fn(function (this: any, body: unknown) { res.body = body; return res; });
  return res;
}

function queueCallerAndTarget(callerRole: string, targetRole: string) {
  h.selectQueue.push([{ id: 1, role: callerRole, businessId: 1 }]); // getBusinessForUser
  h.selectQueue.push([{ id: 42, role: targetRole }]);              // target
}

describe("staff deactivate/reactivate role hierarchy", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    h.selectQueue.length = 0;
    h.updateCalls.length = 0;
    h.verifyJwt.mockReturnValue({ userId: 2 });
  });

  it("manager cannot deactivate an owner", async () => {
    queueCallerAndTarget("manager", "owner");
    const res = makeRes();
    await getHandler("deactivate")(makeReq("1"), res);
    expect(res.statusCode).toBe(403);
    expect(res.body).toEqual({ error: "Managers can only deactivate staff members." });
    expect(h.updateCalls).toHaveLength(0);
  });

  it("manager cannot deactivate a peer manager", async () => {
    queueCallerAndTarget("manager", "manager");
    const res = makeRes();
    await getHandler("deactivate")(makeReq("3"), res);
    expect(res.statusCode).toBe(403);
    expect(h.updateCalls).toHaveLength(0);
  });

  it("manager can deactivate a cashier", async () => {
    queueCallerAndTarget("manager", "cashier");
    const res = makeRes();
    await getHandler("deactivate")(makeReq("3"), res);
    expect(res.statusCode).toBe(200);
    expect(res.body).toEqual({ deactivated: true, devices_revoked: 0 });
    expect(h.updateCalls[0].values).toEqual({ active: false });
  });

  it("manager cannot reactivate an owner", async () => {
    queueCallerAndTarget("manager", "owner");
    const res = makeRes();
    await getHandler("reactivate")(makeReq("1"), res);
    expect(res.statusCode).toBe(403);
    expect(res.body).toEqual({ error: "Managers can only reactivate staff members." });
    expect(h.updateCalls).toHaveLength(0);
  });

  it("owner can deactivate a manager", async () => {
    queueCallerAndTarget("owner", "manager");
    h.verifyJwt.mockReturnValue({ userId: 1 });
    const res = makeRes();
    await getHandler("deactivate")(makeReq("2"), res);
    expect(res.statusCode).toBe(200);
    expect(h.updateCalls[0].values).toEqual({ active: false });
  });
});
