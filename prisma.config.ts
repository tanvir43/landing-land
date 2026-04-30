import { config as loadEnv } from "dotenv";
import { defineConfig } from "prisma/config";

loadEnv({ path: ".env" });
loadEnv({ path: ".env.local", override: true });

/**
 * Prisma Migrate uses this URL. Use Neon’s non-pooled “direct” connection here when DATABASE_URL
 * is pooled (`…pooler.neon.tech`). Otherwise omit DIRECT_URL (defaults to DATABASE_URL).
 */
const migrateDatabaseUrl =
  process.env["DIRECT_URL"] ?? process.env["DATABASE_URL"];

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
    seed: "npx tsx prisma/seed.ts",
  },
  ...(migrateDatabaseUrl
    ? {
        datasource: {
          url: migrateDatabaseUrl,
        },
      }
    : {}),
});
