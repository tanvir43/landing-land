import type { LandingTracking } from "@/lib/landing-blocks";
import type { TenantTrackingSettings } from "@/lib/tenant-tracking-settings";
import { trimGa4MeasurementIdInput } from "@/lib/tenant-tracking-settings";
import type { ResolvedLandingGA4 } from "./types";

/**
 * Resolves the GA4 measurement id for a published landing:
 * - Page-level `gaId` (legacy per-page override) wins when valid.
 * - Otherwise uses tenant `googleAnalyticsMeasurementId` when set.
 */
export function resolveLandingGA4(
  tenant: TenantTrackingSettings,
  page: LandingTracking,
): ResolvedLandingGA4 {
  const pageOverride = trimGa4MeasurementIdInput(page.gaId);
  const tenantDefault = trimGa4MeasurementIdInput(tenant.googleAnalyticsMeasurementId);

  const measurementId = pageOverride ?? tenantDefault ?? null;
  if (!measurementId) {
    return { active: false, measurementId: null };
  }
  return { active: true, measurementId };
}
