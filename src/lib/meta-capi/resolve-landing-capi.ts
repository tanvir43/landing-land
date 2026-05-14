import { prisma } from "@/lib/prisma";
import { parseTracking } from "@/lib/landing-blocks";
import {
  parseTenantTrackingSettings,
  readTenantTrackingJson,
  trimMetaCapiTokenInput,
} from "@/lib/tenant-tracking-settings";
import { resolveLandingMetaPixel } from "@/lib/meta-pixel/resolve-meta-pixel";

function trackingRecord(raw: unknown): Record<string, unknown> {
  if (raw != null && typeof raw === "object" && !Array.isArray(raw)) {
    return raw as Record<string, unknown>;
  }
  return {};
}

export type LandingCapiResolution =
  | { ok: true; pixelId: string; accessToken: string }
  | { ok: false; reason: "not_found" | "unpublished" | "no_pixel" | "no_token" };

/**
 * Resolves Meta Pixel id + Conversions API access token for a published landing
 * (page-level custom token and/or tenant token, gated by enable flags).
 */
export async function resolveLandingCapiContext(landingPageId: string): Promise<LandingCapiResolution> {
  const page = await prisma.landingPage.findUnique({
    where: { id: landingPageId },
    select: { isPublished: true, tracking: true, tenantId: true },
  });
  if (!page) return { ok: false, reason: "not_found" };
  if (!page.isPublished) return { ok: false, reason: "unpublished" };

  const tenant = page.tenantId
    ? await prisma.tenant.findUnique({
        where: { id: page.tenantId },
        select: { trackingSettings: true },
      })
    : null;

  const tenantJson = readTenantTrackingJson(tenant?.trackingSettings ?? {});
  const tenantForPixel = parseTenantTrackingSettings(tenant?.trackingSettings ?? {});
  const tracking = parseTracking(page.tracking);
  const meta = resolveLandingMetaPixel(tenantForPixel, tracking);

  if (!meta.active || !meta.pixelId) return { ok: false, reason: "no_pixel" };

  const pageRaw = trackingRecord(page.tracking);
  if (pageRaw.metaConversionsApiEnabled === false) {
    return { ok: false, reason: "no_token" };
  }

  const usePageToken = pageRaw.useCustomMetaConversionsApi === true;
  const pageToken = trimMetaCapiTokenInput(pageRaw.metaConversionsAccessToken);

  const tenantCapiAllowed = tenantJson.metaConversionsApiEnabled !== false;
  const tenantToken = tenantCapiAllowed ? tenantJson.metaConversionsAccessToken?.trim() : undefined;

  let accessToken: string | undefined;
  if (usePageToken) {
    if (!pageToken) return { ok: false, reason: "no_token" };
    accessToken = pageToken;
  } else {
    accessToken = tenantToken;
  }

  if (!accessToken) return { ok: false, reason: "no_token" };

  return { ok: true, pixelId: meta.pixelId, accessToken };
}
