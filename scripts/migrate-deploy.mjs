/**
 * Runs `prisma migrate deploy` with settings that reduce P1002 timeouts on
 * serverless Postgres (Neon pooler, Supabase, cold starts).
 *
 * - PRISMA_SCHEMA_DISABLE_ADVISORY_LOCK: poolers often time out acquiring
 *   Postgres advisory locks during migrate (see Prisma docs).
 * - Retries: first connection after idle can exceed default timeouts.
 */
import { spawnSync } from "node:child_process";

const MAX_ATTEMPTS = 4;
const DELAY_MS = 8000;

function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

async function main() {
  const env = {
    ...process.env,
    PRISMA_SCHEMA_DISABLE_ADVISORY_LOCK: "true",
  };

  for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt++) {
    const r = spawnSync(
      "npx",
      ["prisma", "migrate", "deploy"],
      { stdio: "inherit", env, shell: false },
    );
    if (r.status === 0) {
      process.exit(0);
    }
    if (attempt < MAX_ATTEMPTS) {
      console.warn(
        `\n[migrate-deploy] attempt ${attempt} failed (exit ${r.status}); retrying in ${DELAY_MS / 1000}s...\n`,
      );
      await sleep(DELAY_MS);
    } else {
      process.exit(r.status ?? 1);
    }
  }
}

await main();
