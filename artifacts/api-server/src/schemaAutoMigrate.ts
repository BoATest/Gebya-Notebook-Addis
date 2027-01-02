// R-4 / A-3: decide whether the API process may apply schema DDL at startup.
//
// Production must never run DDL on the request path. The deployment step
// (`pnpm --filter @workspace/api-server db:migrate`) owns schema changes, and
// the API process only verifies convergence. Keep the explicit
// GEBYA_SCHEMA_AUTOMIGRATE override for local/dev and emergency use, but
// default to check-only whenever the process is serving production traffic so
// a missing dashboard environment variable cannot silently re-enable DDL.
export function resolveSchemaAutoMigrate(
  env: Record<string, string | undefined> = process.env,
): boolean {
  const raw = String(env.GEBYA_SCHEMA_AUTOMIGRATE ?? "").trim().toLowerCase();
  if (raw) return !["0", "false", "off", "no"].includes(raw);

  const vercelEnv = String(env.VERCEL_ENV ?? "").trim().toLowerCase();
  const nodeEnv = String(env.NODE_ENV ?? "").trim().toLowerCase();
  return !(vercelEnv === "production" || nodeEnv === "production");
}
