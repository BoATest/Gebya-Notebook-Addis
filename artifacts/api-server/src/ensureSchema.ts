// One-time, idempotent DB schema bootstrap.
//
// The committed Drizzle migrations (lib/db/drizzle + lib/db/migrations) were
// never applied to the live production database, so tables were missing and
// sign-in/sync 500'd. We apply them here at request time, where DATABASE_URL
// and network are available (Vercel build-time push is unreliable because the
// env var is not present during the build).
//
// Two layers:
//   * BOOTSTRAP_FILES  - the migration SQL, made idempotent (CREATE TABLE IF
//     NOT EXISTS). Creates tables that don't exist yet.
//   * BOOTSTRAP_ALTERS - one ADD COLUMN IF NOT EXISTS per declared column.
//     Converges an existing-but-incomplete table (e.g. a table that was
//     already present but missing columns a later migration should have added,
//     which is exactly what broke sign-in: the users table existed without
//     the telegram_link_token column).
//
// NOTE: drizzle db.execute funnels through client.query(text, params). When a
// params array is supplied (even empty) node-postgres uses the extended
// protocol, which rejects multiple statements. So we run ONE statement per
// db.execute call. Failures are logged and swallowed so the API stays up.
//
// Schema convergence check: we verify the notification_preferences table has
// a known column before running ALTERs. If it does, the schema is already
// converged and we skip all ~400 ALTER statements, cutting cold-start latency
// by several seconds.
import { createHash } from "node:crypto";
import { db } from "@workspace/db";
import { BOOTSTRAP_FILES, BOOTSTRAP_ALTERS } from "./bootstrap";
import { sql } from "drizzle-orm";

let pending: Promise<SchemaResult> | null = null;

// ---------------------------------------------------------------------------
// Gate B (Ruling B): purge legacy Armenian structured-code fields.
// Written by historical client versions; read by NOTHING (queries, UI, sync
// merge — see the Gate B readers report in R2-PLAN). Owner target: NULL.
// Idempotent: batched via primary-key subquery (UPDATE ... LIMIT is not valid
// Postgres), loops until 0 affected; the logged row count IS the count.
// ---------------------------------------------------------------------------
// Legacy codes built from codepoints (kept out of literals for consistency
// with the gebya-side matcher). They represent, byte-exactly:
//   LEGACY_CATEGORY_CODE = '2 ' + '\u0555\u054F\u0551\u0546'  (Armenian capitals)
//   LEGACY_LABEL_CODE    = '\u0533.\u0546'
// DO NOT "simplify" these into literals or constants-elsewhere: they must
// match the exact bytes persisted by historical writers or the purge
// silently matches nothing. See the Gate B readers report in R2-PLAN.md.
const LEGACY_CATEGORY_CODE = "2 " + String.fromCharCode(0x0555, 0x054f, 0x0551, 0x0546);
const LEGACY_LABEL_CODE = String.fromCharCode(0x0533, 0x2e, 0x0546);
const PURGE_BATCH_SIZE = 1000;
const PURGE_MAX_BATCHES = 10_000; // safety net; unreachable in practice

async function purgeLegacyTransactionCodes(client: NonNullable<typeof db>): Promise<number> {
  let total = 0;
  for (let batch = 0; batch < PURGE_MAX_BATCHES; batch++) {
    const res: any = await client.execute(sql`
      UPDATE "customer_transactions" SET "categoryCode" = NULL, "labelCode" = NULL
      WHERE "id" IN (
        SELECT "id" FROM "customer_transactions"
        WHERE "categoryCode" = ${LEGACY_CATEGORY_CODE} OR "labelCode" = ${LEGACY_LABEL_CODE}
        LIMIT ${PURGE_BATCH_SIZE} FOR UPDATE SKIP LOCKED
      )`);
    const n = Number(res?.rowCount ?? 0);
    if (n === 0) break;
    total += n;
    console.log(`[migrate] legacy codes: customer_transactions batch ${batch + 1}: ${n} row(s) cleared`);
  }
  for (let batch = 0; batch < PURGE_MAX_BATCHES; batch++) {
    const res: any = await client.execute(sql`
      UPDATE "transactions" SET "labelCode" = NULL
      WHERE "id" IN (
        SELECT "id" FROM "transactions"
        WHERE "labelCode" = ${LEGACY_LABEL_CODE}
        LIMIT ${PURGE_BATCH_SIZE} FOR UPDATE SKIP LOCKED
      )`);
    const n = Number(res?.rowCount ?? 0);
    if (n === 0) break;
    total += n;
    console.log(`[migrate] legacy codes: transactions batch ${batch + 1}: ${n} row(s) cleared`);
  }
  return total;
}

function splitSqlStatements(source: string): string[] {
  const dollarSegments: string[] = [];
  let s = source.replace(/\$\$([\s\S]*?)\$\$/g, (m) => {
    dollarSegments.push(m);
    return " D" + (dollarSegments.length - 1) + " ";
  });
  s = s
    .split("\n")
    .map((line) => line.replace(/(^|\s)--.*$/g, "$1"))
    .join("\n");
  return s
    .split(";")
    .map((x) => x.trim())
    .filter((x) => x.length > 0)
    .map((stmt) => stmt.replace(/ D(\d+) /g, (_match, i) => dollarSegments[Number(i)]));
}

async function runStatement(
  client: NonNullable<typeof db>,
  stmt: string,
  ok: { n: number },
  fail: { n: number },
  label: string,
): Promise<void> {
  try {
    await client.execute(sql.raw(stmt.replace(/;\s*$/, "")));
    ok.n++;
  } catch (e) {
    fail.n++;
    console.error("[migrate] " + label + " failed:", e instanceof Error ? e.message : String(e));
  }
}

// ---------------------------------------------------------------------------
// Versioned schema ledger (R-4 / A-3)
//
// Previously every cold start ran the convergence heuristic (one column
// probe) and could fall back to ~690 ALTER statements on the request path —
// and, worse, the probe only ever looked at one column, so any column added
// to BOOTSTRAP_ALTERS after the first convergence would silently never be
// applied. The schema is now versioned:
//
//   * BOOTSTRAP_VERSION is a hash of the bootstrap SQL (files + alters). Any
//     edit to the schema SQL changes the version automatically.
//   * The version that was last applied lives in `schema_migrations`.
//   * When the DB already records the current version, boot does ONE SELECT
//     and no DDL at all (not even CREATE TABLE IF NOT EXISTS).
//   * When the DB is behind:
//       - `apply: true`  → run the idempotent DDL + legacy data purge, then
//                          record the version (only if nothing failed);
//       - `apply: false` → log a warning and touch nothing. Use this in
//                          production once `pnpm --filter api-server db:migrate`
//                          has run against the database at deploy time.
//   * `GEBYA_SCHEMA_AUTOMIGRATE=0|false|off` switches boot to check-only
//     mode. Default stays true so an environment without a deploy hook keeps
//     converging, but it now costs one SELECT instead of a DDL sweep.
// ---------------------------------------------------------------------------

export const BOOTSTRAP_VERSION = createHash("sha256")
  .update(JSON.stringify({ files: BOOTSTRAP_FILES, alters: BOOTSTRAP_ALTERS }))
  .digest("hex")
  .slice(0, 16);

const LEDGER_TABLE = "schema_migrations";
const LEDGER_ID = "bootstrap";

export interface SchemaResult {
  /** DDL ran during this call. */
  applied: boolean;
  /** DB records BOOTSTRAP_VERSION (after this call). */
  upToDate: boolean;
  /** Version of the bootstrap SQL bundled in this build. */
  version: string;
  /** Version recorded in the DB before this call (null = none). */
  previousVersion: string | null;
  ok: number;
  failed: number;
  purged: number;
  error?: string;
}

function errorChain(e: unknown): unknown[] {
  const chain: unknown[] = [];
  let current: unknown = e;
  for (let depth = 0; current && depth < 5; depth++) {
    chain.push(current);
    current = (current as { cause?: unknown } | null)?.cause;
  }
  return chain;
}

function isMissingTableError(e: unknown): boolean {
  return errorChain(e).some((entry) => {
    const candidate = entry as { code?: string; message?: string } | null;
    const msg = candidate?.message ?? String(entry);
    return candidate?.code === "42P01" || /does not exist|no such table/i.test(msg);
  });
}

function describeError(e: unknown): string {
  const parts = errorChain(e).map((entry) => {
    const candidate = entry as { code?: string; message?: string } | null;
    const msg = candidate?.message ?? String(entry);
    return candidate?.code ? `${candidate.code}: ${msg}` : msg;
  });
  return [...new Set(parts)].join(" | ");
}

async function readLedgerVersion(): Promise<{ tableExists: boolean; version: string | null }> {
  try {
    const res: any = await db!.execute(
      sql.raw(`SELECT "version" FROM "${LEDGER_TABLE}" WHERE "id" = '${LEDGER_ID}'`),
    );
    return { tableExists: true, version: res?.rows?.[0]?.version ?? null };
  } catch (e) {
    if (isMissingTableError(e)) return { tableExists: false, version: null };
    throw e;
  }
}

async function recordLedgerVersion(version: string): Promise<void> {
  await db!.execute(sql.raw(
    `INSERT INTO "${LEDGER_TABLE}" ("id", "version", "applied_at") VALUES ('${LEDGER_ID}', '${version}', now()) ` +
    `ON CONFLICT ("id") DO UPDATE SET "version" = EXCLUDED."version", "applied_at" = now()`,
  ));
}

/**
 * Runs (or just checks) the schema bootstrap against the live database.
 * Exported for the deploy-time CLI (src/migrate.ts) and for unit tests; the
 * app server itself goes through ensureSchema() below (single-flight).
 */
export async function runSchemaBootstrap(options: { apply?: boolean; force?: boolean } = {}): Promise<SchemaResult> {
  const apply = options.apply !== false;
  const force = options.force === true;
  const result: SchemaResult = {
    applied: false,
    upToDate: false,
    version: BOOTSTRAP_VERSION,
    previousVersion: null,
    ok: 0,
    failed: 0,
    purged: 0,
  };

  if (!db) {
    console.warn("[migrate] db not configured; skipping schema bootstrap");
    result.error = "db not configured";
    return result;
  }

  try {
    const ledger = await readLedgerVersion();
    result.previousVersion = ledger.version;

    if (ledger.tableExists && ledger.version === BOOTSTRAP_VERSION && !force) {
      result.upToDate = true;
      return result;
    }

    if (!apply) {
      console.warn(
        `[migrate] schema is behind the code (db=${ledger.version ?? "none"}, code=${BOOTSTRAP_VERSION}); ` +
        "run `pnpm --filter api-server db:migrate` to apply it. No DDL was executed.",
      );
      return result;
    }

    result.applied = true;
    if (!ledger.tableExists) {
      await db.execute(sql.raw(
        `CREATE TABLE IF NOT EXISTS "${LEDGER_TABLE}" ("id" text PRIMARY KEY, "version" text NOT NULL, "applied_at" timestamptz NOT NULL DEFAULT now())`,
      ));
    }

    const ok = { n: 0 };
    const fail = { n: 0 };

    // Column convergence: idempotent ADD COLUMN IF NOT EXISTS statements.
    for (const stmt of BOOTSTRAP_ALTERS) {
      await runStatement(db, stmt, ok, fail, "alter");
    }

    // Full table creation, only when the core table is missing.
    let needsBootstrap = false;
    try {
      await db.execute(sql`SELECT 1 FROM "users" LIMIT 1`);
    } catch {
      needsBootstrap = true;
    }
    if (needsBootstrap) {
      for (const fileSql of BOOTSTRAP_FILES) {
        for (const stmt of splitSqlStatements(fileSql)) {
          await runStatement(db, stmt, ok, fail, "bootstrap statement");
        }
      }
    }

    // Gate B (Ruling B): one-time data migration, run once per schema version.
    const purged = await purgeLegacyTransactionCodes(db);
    if (purged > 0) {
      console.log("[migrate] legacy transaction codes cleared: " + purged + " row(s) total");
    }

    result.ok = ok.n;
    result.failed = fail.n;
    result.purged = purged;

    if (fail.n === 0) {
      await recordLedgerVersion(BOOTSTRAP_VERSION);
      result.upToDate = true;
      console.log(`[migrate] schema ${BOOTSTRAP_VERSION} applied: ${ok.n} statement(s) ok, 0 failed`);
    } else {
      // Do NOT record the version: the next start (or db:migrate) retries so a
      // partially applied schema can never look converged.
      console.error(`[migrate] schema ${BOOTSTRAP_VERSION} incomplete: ${fail.n} statement(s) failed — version not recorded`);
    }
  } catch (e) {
    result.error = describeError(e);
    console.error("[migrate] schema bootstrap failed:", result.error);
  }

  return result;
}

/**
 * Single-flight entry point for the API process.
 * `apply` defaults to true; pass `{ apply: false }` to only check the ledger
 * (GEBYA_SCHEMA_AUTOMIGRATE=0) and never run DDL on the request path.
 */
export function ensureSchema(options: { apply?: boolean; force?: boolean } = {}): Promise<SchemaResult> {
  if (pending) return pending;
  pending = runSchemaBootstrap(options);
  return pending;
}

/** Test seam: clears the single-flight promise. */
export function _resetEnsureSchemaForTest(): void {
  pending = null;
}
