/**
 * @vitest-environment node
 *
 * Cross-shop sync tests for pushTable:
 *  - the authenticated businessId is forced onto every row
 *  - lookups/updates are scoped by (device_id, local_id, business_id)
 * so a device that belongs to two shops pushing the same local_id can never
 * overwrite the other shop's row.
 */
import { describe, it, expect, vi, beforeEach } from "vitest";

const h = vi.hoisted(() => ({
  rows: [] as any[],
  selectConds: [] as any[],
  inserts: [] as any[],
  updates: [] as Array<{ values: any; cond: any }>,
  replayKeys: new Set<string>(),
}));

vi.mock("@workspace/db", () => ({
  requireDb: () => fakeDb,
  customerBalanceExpression: vi.fn(),
}));
vi.mock("@workspace/db/schema", () => ({
  transactions: { __table: "transactions", businessId: "tx.businessId" },
  customers: { __table: "customers", businessId: "customers.businessId" },
  customerTransactions: { __table: "customerTransactions", businessId: "ct.businessId" },
  catalogEntries: { __table: "catalogEntries", businessId: "catalog.businessId" },
  suppliers: { __table: "suppliers", businessId: "suppliers.businessId" },
  supplierTransactions: { __table: "supplierTransactions", businessId: "st.businessId" },
  staffMembers: { __table: "staffMembers", businessId: "staff.businessId" },
  settings: { __table: "settings", businessId: "settings.businessId" },
  analytics: { __table: "analytics", businessId: "analytics.businessId" },
  devices: {}, businessMembers: {}, auditLog: { __table: "auditLog", businessId: "auditLog.businessId" }, notifications: { __table: "notifications", businessId: "notifications.businessId" }, settlements: { __table: "settlements", businessId: "settlements.businessId" },
  syncReplayKeys: { __table: "syncReplayKeys", businessId: "syncReplayKeys.businessId", deviceId: "syncReplayKeys.deviceId", replayKey: "syncReplayKeys.replayKey", id: "syncReplayKeys.id" },
}));
vi.mock("drizzle-orm", () => ({
  eq: (col: string, val: unknown) => ({ op: "eq", col, val }),
  and: (...conds: any[]) => ({ op: "and", conds }),
  gt: vi.fn(), inArray: vi.fn(), asc: vi.fn(), sql: vi.fn(),
}));
vi.mock("../auth.js", () => ({ verifyJwt: vi.fn() }));
vi.mock("../../rateLimits.js", () => ({ syncRateLimiter: (_req: any, _res: any, next: any) => next() }));
vi.mock("../rbac.js", () => ({ requirePermission: () => (_req: any, _res: any, next: any) => next() }));
vi.mock("../../services/pushNotificationSender.js", () => ({ sendPushToOwner: vi.fn() }));
vi.mock("../../services/notificationPreferences.js", () => ({ getPreferencesForBusiness: vi.fn(), shouldNotify: vi.fn(), isInQuietHours: vi.fn() }));
vi.mock("../../services/reminderConfiguration.js", () => ({ setLastReminderSentAt: vi.fn() }));
vi.mock("../../services/reminderHistory.js", () => ({ createHistoryEntry: vi.fn() }));
vi.mock("../../services/telegramBotService.js", () => ({ sendTelegramTextMessage: vi.fn() }));
vi.mock("../syncHelpers.js", () => ({
  getUserIdFromRequest: vi.fn(), validateAndLinkDevice: vi.fn(), getBusinessForUser: vi.fn(),
  mapTx: vi.fn(), mapCustomer: vi.fn(), mapCustomerTx: vi.fn(), mapCatalog: vi.fn(),
  mapSupplier: vi.fn(), mapSupplierTx: vi.fn(), mapStaff: vi.fn(), mapSetting: vi.fn(),
  mapAnalytics: vi.fn(), mapSettlement: vi.fn(),
}));

function matches(cond: any, row: any): boolean {
  if (!cond) return true;
  if (cond.op === "and") return cond.conds.every((c: any) => matches(c, row));
  if (cond.op === "eq") {
    const key = String(cond.col).split(".").pop()!;
    return row[key] === cond.val;
  }
  return true;
}

function selectChain() {
  const q: any = { table: null, cond: null };
  q.from = (table: unknown) => { q.table = table; return q; };
  q.where = (cond: unknown) => { q.cond = cond; h.selectConds.push(cond); return q; };
  q.limit = (n: number) => Promise.resolve(h.rows.filter((r) => matches(q.cond, r)).slice(0, n));
  return q;
}

function insertBuilder(table: any, values: any) {
  let conflictMode = false;
  const builder: any = {
    values: (v: any) => { values = v; return builder; },
    onConflictDoNothing: () => { conflictMode = true; return builder; },
    returning: () => {
      if (table?.__table === "syncReplayKeys") {
        const key = `${values.businessId}:${values.deviceId}:${values.replayKey}`;
        if (h.replayKeys.has(key) || conflictMode) {
          if (h.replayKeys.has(key)) return Promise.resolve([]);
        }
        if (values.deviceId === "device-conflict") {
          // Mimic an existing claim for the conflict test fixture.
          return Promise.resolve([]);
        }
        h.replayKeys.add(key);
        return Promise.resolve([{ id: h.replayKeys.size }]);
      }
      h.inserts.push(values);
      return Promise.resolve([]);
    },
    then: (resolve: any, reject: any) => {
      if (table?.__table !== "syncReplayKeys") h.inserts.push(values);
      return Promise.resolve([]).then(resolve, reject);
    },
  };
  return builder;
}

const fakeDb: any = {
  select: vi.fn(() => selectChain()),
  insert: vi.fn((table: any) => insertBuilder(table, undefined)),
  update: vi.fn(() => ({
    set: (values: any) => ({
      where: (cond: any) => { h.updates.push({ values, cond }); return Promise.resolve([]); },
    }),
  })),
  transaction: vi.fn(async (fn: any) => fn(fakeDb)),
};

import { pushTable } from "../sync.js";

const table: any = { __table: "transactions", businessId: "transactions.businessId" };
const cols = {
  localIdCol: "transactions.localId",
  deviceIdCol: "transactions.deviceId",
  syncVersionCol: "transactions.syncVersion",
  updatedAtCol: "transactions.updatedAt",
};

function callPush(rows: any[], businessId: number) {
  return pushTable(
    "transactions",
    table,
    [],
    "device-A",
    rows,
    (r: any) => r, // mapper passes through client-supplied businessId on purpose
    cols.localIdCol, cols.deviceIdCol, cols.syncVersionCol, cols.updatedAtCol,
    businessId,
    null,
  );
}

const storedRow = {
  localId: 42, deviceId: "device-A", businessId: 1,
  syncVersion: 2, updatedAt: 100, active: true, amount: 100,
};

describe("pushTable tenant isolation", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    h.rows.length = 0;
    h.selectConds.length = 0;
    h.inserts.length = 0;
    h.updates.length = 0;
    h.replayKeys.clear();
  });

  it("does not see or overwrite another business's row with the same local_id", async () => {
    h.rows.push({ ...storedRow, businessId: 2, amount: 999 });

    const result = await callPush([
      { localId: 42, deviceId: "device-A", businessId: 2, syncVersion: 3, updatedAt: 200, active: true, amount: 50 },
    ], 1);

    // No existing row in business 1 -> CREATE in business 1, never an UPDATE of business 2
    expect(h.updates).toHaveLength(0);
    expect(h.inserts).toHaveLength(1);
    expect(h.inserts[0]).toMatchObject({ localId: 42, businessId: 1, amount: 50 });
    expect(h.inserts[0].businessId).toBe(1);
    expect(result.count).toBe(1);
    expect(result.mutations[0]).toMatchObject({ action: "CREATE" });
    const scope = h.selectConds[0];
    expect(JSON.stringify(scope)).toContain('"col":"transactions.businessId","val":1');
  });

  it("scopes lookup and update to the authenticated business when the row exists there", async () => {
    h.rows.push({ ...storedRow, businessId: 1, amount: 100 });

    const result = await callPush([
      { localId: 42, deviceId: "device-A", businessId: 2, syncVersion: 3, updatedAt: 200, active: true, amount: 50 },
    ], 1);

    expect(h.inserts).toHaveLength(0);
    expect(h.updates).toHaveLength(1);
    expect(h.updates[0].values).toMatchObject({ localId: 42, businessId: 1, amount: 50 });
    expect(h.updates[0].values.businessId).toBe(1);
    expect(JSON.stringify(h.updates[0].cond)).toContain('"col":"transactions.businessId","val":1');
    expect(JSON.stringify(h.updates[0].cond)).toContain('"val":"device-A"');
    expect(JSON.stringify(h.updates[0].cond)).toContain('"val":42');
    expect(result.mutations[0]).toMatchObject({ action: "UPDATE" });
  });

  it("reports a conflict instead of stealing a row with a newer version", async () => {
    h.rows.push({ ...storedRow, businessId: 1, syncVersion: 5, updatedAt: 500 });

    const result = await callPush([
      { localId: 42, deviceId: "device-A", businessId: 1, syncVersion: 3, updatedAt: 200, active: true, amount: 50 },
    ], 1);

    expect(h.updates).toHaveLength(0);
    expect(h.inserts).toHaveLength(0);
    expect(result.conflicts).toHaveLength(1);
    expect(result.conflicts[0]).toMatchObject({ table: "transactions", localId: 42 });
  });

  it("deduplicates a replayed push with the same replay key", async () => {
    const row = {
      localId: 77, deviceId: "device-A", syncVersion: 1, updatedAt: 200,
      active: true, amount: 50, replay_key: "transactions:77:key-1",
    };

    const first = await callPush([row], 1);
    const second = await callPush([row], 1);

    expect(first.count).toBe(1);
    expect(first.replayed).toBe(0);
    expect(h.inserts.filter((i) => i.localId === 77)).toHaveLength(1);
    expect(second.count).toBe(1);
    expect(second.replayed).toBe(1);
    // No duplicate row and no duplicate audit mutation for the replay.
    expect(h.inserts.filter((i) => i.localId === 77)).toHaveLength(1);
    expect(second.mutations).toHaveLength(0);
  });

  it("applies an edit to a row originating on another device using row provenance", async () => {
    h.rows.push({ ...storedRow, businessId: 1, deviceId: "device-A", syncVersion: 2, updatedAt: 100, amount: 100 });

    // Request comes from device-B but the row belongs to device-A.
    const result = await pushTable(
      "transactions", table, [], "device-B",
      [{ localId: 42, deviceId: "device-A", syncVersion: 3, updatedAt: 300, active: true, amount: 250 }],
      (r: any) => r,
      cols.localIdCol, cols.deviceIdCol, cols.syncVersionCol, cols.updatedAtCol,
      1, null,
    );

    expect(h.inserts.filter((i) => i.localId === 42)).toHaveLength(0);
    expect(h.updates).toHaveLength(1);
    expect(JSON.stringify(h.updates[0].cond)).toContain('"val":"device-A"');
    expect(result.mutations[0]).toMatchObject({ action: "UPDATE" });
  });

  it("returns the server snapshot for a delete/edit conflict instead of overwriting", async () => {
    h.rows.push({
      ...storedRow, businessId: 1, syncVersion: 4, updatedAt: 400,
      active: false, deletedAt: 400, amount: 100,
    });

    const result = await callPush([
      { localId: 42, deviceId: "device-A", syncVersion: 3, updatedAt: 200, active: true, amount: 75 },
    ], 1);

    expect(result.conflicts).toHaveLength(1);
    expect(result.conflicts[0].serverRecord).toMatchObject({ active: false, deletedAt: 400 });
    expect(h.updates).toHaveLength(0);
  });
});
