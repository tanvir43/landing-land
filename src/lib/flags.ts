/**
 * Centralised feature flags.
 *
 * Flags are evaluated at module load time from `process.env`. For Next.js we
 * rely on `NEXT_PUBLIC_*` variables so the same value is visible on the
 * server and in the browser bundle.
 */

/**
 * When `true`, every landing page template is treated as unlocked regardless
 * of the tenant's `premiumThemesUnlocked` flag. This is the rollout default —
 * set `NEXT_PUBLIC_ALL_THEMES_FREE=false` to enable per-tenant gating.
 *
 * Accepts `"true"` / `"false"` (case-insensitive) from the env var. Any other
 * value — including an unset env var — falls back to `true`.
 */
export const ALL_THEMES_FREE: boolean = (() => {
  const raw = process.env.NEXT_PUBLIC_ALL_THEMES_FREE;
  if (typeof raw !== "string") return true;
  const normalised = raw.trim().toLowerCase();
  if (normalised === "false") return false;
  if (normalised === "true") return true;
  return true;
})();
