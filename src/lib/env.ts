/**
 * Central place for environment variable names and server-side reads.
 * Next.js loads `.env.local` (and `.env`) into `process.env` for the app.
 */
export const env = {
  databaseUrl: process.env.DATABASE_URL,
  nodeEnv: process.env.NODE_ENV ?? "development",
  nextAuthUrl: process.env.NEXTAUTH_URL,
  nextAuthSecret: process.env.NEXTAUTH_SECRET,
} as const;
