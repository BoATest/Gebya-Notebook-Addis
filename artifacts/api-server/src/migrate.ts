// Deploy-time schema migration CLI (R-4 / A-3).
//
// Usage (from artifacts/api-server, with DATABASE_URL in the environment):
//   pnpm db:migrate            # apply the bundled schema if the DB is behind
//   pnpm db:migrate --force    # re-run all idempotent DDL even if up to date
//
// Exit codes: 0 = up to date (or applied cleanly), 1 = failed / db missing.
// This is the same code path the API server uses, so applying migrations here
// and then deploying with GEBYA_SCHEMA_AUTOMIGRATE=0 guarantees no DDL runs
// on the request path in production.
import { runSchemaBootstrap, BOOTSTRAP_VERSION } from "./ensureSchema.js";

async function main(): Promise<number> {
  const force = process.argv.includes("--force");
  console.log(`[migrate] code schema version: ${BOOTSTRAP_VERSION}${force ? " (forced)" : ""}`);
  const result = await runSchemaBootstrap({ apply: true, force });

  if (result.error) {
    console.error(`[migrate] FAILED: ${result.error}`);
    return 1;
  }
  if (result.upToDate && !result.applied) {
    console.log(`[migrate] database already at ${result.version} — nothing to do`);
    return 0;
  }
  if (result.failed > 0) {
    console.error(`[migrate] FAILED: ${result.failed} statement(s) failed; version NOT recorded`);
    return 1;
  }
  console.log(
    `[migrate] OK: applied ${result.ok} statement(s), purged ${result.purged} legacy row(s); ` +
    `recorded version ${result.version} (was ${result.previousVersion ?? "none"})`,
  );
  return 0;
}

main()
  .then((code) => process.exit(code))
  .catch((err) => {
    console.error("[migrate] unexpected failure:", err);
    process.exit(1);
  });
