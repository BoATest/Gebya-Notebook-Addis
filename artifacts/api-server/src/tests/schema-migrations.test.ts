/**
 * Unit tests for the versioned schema ledger in ensureSchema.ts (R-4 / A-3).
 *
 * The fake database understands only the handful of statements the bootstrap
 * issues, records every statement it receives, and simulates the
 * `schema_migrations` ledger plus a fresh (table-less) database.
 */
import { describe, it, expect, vi, beforeEach } from 'vitest';

const state = vi.hoisted(() => ({
  ledger: null as string | null,
  ledgerExists: false,
  usersExist: true,
  failAlter: false,
  executed: [] as string[],
}));

function stmtText(stmt: any): string {
  const chunks = stmt?.queryChunks ?? [];
  return chunks
    .map((c: any) => {
      if (typeof c === 'string') return c;
      if (Array.isArray(c?.value)) return c.value.join('');
      if (typeof c?.value === 'string') return c.value;
      return '';
    })
    .join('');
}

vi.mock('@workspace/db', () => ({
  db: {
    execute: async (stmt: any) => {
      const text = stmtText(stmt);
      state.executed.push(text);
      const missing = (name: string) => {
        const cause: any = new Error(`relation "${name}" does not exist`);
        cause.code = '42P01';
        // DrizzleQueryError wraps driver errors: message is generic and the
        // PostgreSQL code/message live on `.cause`.
        const wrapped: any = new Error(`Failed query: SELECT FROM "${name}" params:`);
        wrapped.cause = cause;
        return wrapped;
      };
      if (/^SELECT "version" FROM "schema_migrations"/.test(text)) {
        if (!state.ledgerExists) throw missing('schema_migrations');
        return { rows: state.ledger ? [{ version: state.ledger }] : [] };
      }
      if (/CREATE TABLE IF NOT EXISTS "schema_migrations"/.test(text)) {
        state.ledgerExists = true;
        return { rows: [] };
      }
      if (/INSERT INTO "schema_migrations"/.test(text)) {
        state.ledger = /VALUES \('bootstrap', '([^']+)'/.exec(text)?.[1] ?? null;
        return { rows: [] };
      }
      if (/^SELECT 1 FROM "users"/.test(text)) {
        if (!state.usersExist) throw missing('users');
        return { rows: [{}] };
      }
      if (/^UPDATE "customer_transactions" SET "categoryCode" = NULL/.test(text)) return { rowCount: 0 };
      if (/^UPDATE "transactions" SET "labelCode" = NULL/.test(text)) return { rowCount: 0 };
      if (/ADD COLUMN IF NOT EXISTS/i.test(text)) {
        if (state.failAlter) throw new Error('simulated ALTER failure');
        return { rows: [] };
      }
      return { rows: [] };
    },
  },
}));

import { runSchemaBootstrap, ensureSchema, _resetEnsureSchemaForTest, BOOTSTRAP_VERSION } from '../ensureSchema';

const countMatching = (re: RegExp) => state.executed.filter((t) => re.test(t)).length;

beforeEach(() => {
  state.ledger = null;
  state.ledgerExists = false;
  state.usersExist = true;
  state.failAlter = false;
  state.executed = [];
  _resetEnsureSchemaForTest();
});

describe('versioned schema bootstrap', () => {
  it('exposes a short, deterministic version derived from the bootstrap SQL', () => {
    expect(BOOTSTRAP_VERSION).toMatch(/^[0-9a-f]{16}$/);
  });

  it('applies and records the version on a database that has never been migrated', async () => {
    const res = await runSchemaBootstrap({ apply: true });
    expect(res.error).toBeUndefined();
    expect(res.applied).toBe(true);
    expect(res.upToDate).toBe(true);
    expect(res.failed).toBe(0);
    expect(res.previousVersion).toBeNull();
    expect(countMatching(/CREATE TABLE IF NOT EXISTS "schema_migrations"/)).toBe(1);
    expect(countMatching(/ADD COLUMN IF NOT EXISTS/i)).toBeGreaterThan(0);
    expect(state.ledger).toBe(BOOTSTRAP_VERSION);
  });

  it('recognises a missing ledger table when Drizzle wraps the pg error in cause', async () => {
    const res = await runSchemaBootstrap({ apply: true });
    expect(res.error).toBeUndefined();
    expect(res.upToDate).toBe(true);
    expect(state.ledger).toBe(BOOTSTRAP_VERSION);
  });

  it('touches nothing (one SELECT, zero DDL) when the ledger records the current version', async () => {
    state.ledgerExists = true;
    state.ledger = BOOTSTRAP_VERSION;
    const res = await runSchemaBootstrap({ apply: true });
    expect(res.applied).toBe(false);
    expect(res.upToDate).toBe(true);
    expect(res.previousVersion).toBe(BOOTSTRAP_VERSION);
    expect(state.executed).toHaveLength(1);
    expect(state.executed[0]).toMatch(/^SELECT "version" FROM "schema_migrations"/);
  });

  it('check-only mode (apply: false) never runs DDL on a stale database', async () => {
    const res = await runSchemaBootstrap({ apply: false });
    expect(res.applied).toBe(false);
    expect(res.upToDate).toBe(false);
    expect(res.previousVersion).toBeNull();
    expect(countMatching(/CREATE TABLE/i)).toBe(0);
    expect(countMatching(/ADD COLUMN/i)).toBe(0);
    expect(state.executed).toHaveLength(1);
  });

  it('re-applies when the code version is newer than the recorded version', async () => {
    state.ledgerExists = true;
    state.ledger = '0000000000000000';
    const res = await runSchemaBootstrap({ apply: true });
    expect(res.applied).toBe(true);
    expect(res.previousVersion).toBe('0000000000000000');
    expect(res.upToDate).toBe(true);
    expect(state.ledger).toBe(BOOTSTRAP_VERSION);
  });

  it('force re-runs the idempotent DDL even when the version matches', async () => {
    state.ledgerExists = true;
    state.ledger = BOOTSTRAP_VERSION;
    const res = await runSchemaBootstrap({ apply: true, force: true });
    expect(res.applied).toBe(true);
    expect(countMatching(/ADD COLUMN IF NOT EXISTS/i)).toBeGreaterThan(0);
  });

  it('does not record the version when any statement fails, so the next run retries', async () => {
    state.ledgerExists = true;
    state.ledger = '0000000000000000';
    state.failAlter = true;
    const res = await runSchemaBootstrap({ apply: true });
    expect(res.failed).toBeGreaterThan(0);
    expect(res.upToDate).toBe(false);
    expect(state.ledger).toBe('0000000000000000');
  });

  it('ensureSchema is single-flight and honours apply: false', async () => {
    state.ledgerExists = true;
    state.ledger = '0000000000000000';
    const [a, b] = await Promise.all([
      ensureSchema({ apply: false }),
      ensureSchema({ apply: true }),
    ]);
    expect(a).toBe(b);
    expect(a.applied).toBe(false);
    expect(state.executed).toHaveLength(1);
  });
});
