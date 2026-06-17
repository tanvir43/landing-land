"use client";

import type { ResolvedLandingGA4 } from "@/lib/ga4/types";
import { GoogleAnalyticsScripts } from "@/components/tracking/GoogleAnalyticsProvider";

/**
 * Third-party scripts for landing pages. Meta Pixel loads via `MetaPixelProvider`;
 * GA4 loads here when the tenant (or page override) has a measurement id.
 */
export function LandingTrackingScripts({ ga4 }: { ga4: ResolvedLandingGA4 }) {
  if (!ga4.active || !ga4.measurementId) return null;
  return <GoogleAnalyticsScripts measurementId={ga4.measurementId} />;
}
