// Vercel build entry for the API project.
//
// Production deployments run the versioned schema migration BEFORE building
// the bundle. If the migration fails (or DATABASE_URL is missing in the build
// environment), the build fails and Vercel keeps the previous deployment
// live instead of promoting code against an unmigrated database.
//
// Non-production builds (preview/development) skip the migration: preview
// deployments must not mutate the production database. The API process itself
// still defaults to check-only in production, so no DDL runs on the request
// path even if a runtime environment variable is missing.
import { spawnSync } from "node:child_process";
import { pathToFileURL } from "node:url";

export function planVercelBuild(env = process.env) {
  const isProduction = String(env.VERCEL_ENV ?? "").trim().toLowerCase() === "production";
  if (!isProduction) {
    return { runMigration: false, reason: "non-production build (preview/development)" };
  }
  if (!String(env.DATABASE_URL ?? "").trim()) {
    return {
      runMigration: false,
      error:
        "GEBYA deploy gate: VERCEL_ENV=production but DATABASE_URL is not available to the build. " +
        "Expose DATABASE_URL to Production builds in Vercel so db:migrate can run before promotion.",
    };
  }
  return { runMigration: true };
}

function run(command, args) {
  const result = spawnSync(command, args, { stdio: "inherit", shell: process.platform === "win32" });
  if (result.error) {
    console.error(`[vercel-build] failed to start ${command}:`, result.error.message);
    return 1;
  }
  return result.status ?? 1;
}

function main() {
  const plan = planVercelBuild(process.env);
  if (plan.error) {
    console.error(plan.error);
    process.exit(1);
  }
  if (plan.runMigration) {
    console.log("[vercel-build] production: running db:migrate before build");
    const migrationStatus = run("pnpm", ["run", "db:migrate"]);
    if (migrationStatus !== 0) {
      console.error(`[vercel-build] db:migrate failed (exit ${migrationStatus}); refusing to build.`);
      process.exit(migrationStatus);
    }
  } else {
    console.log(`[vercel-build] skipping db:migrate: ${plan.reason}`);
  }
  const buildStatus = run("pnpm", ["run", "build"]);
  process.exit(buildStatus);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main();
}
