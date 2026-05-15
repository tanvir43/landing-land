import { prisma } from "@/lib/prisma";
import { parseTracking } from "@/lib/landing-blocks";
import {
  parseTenantTrackingSettings,
  readTenantTrackingJson,
  trimMetaCapiTokenInput,
  trimMetaPixelIdInput,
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
 * Resolves Meta Pixel id + Conversions API access token for a published landing.
 * Pixel id usually matches the browser pixel; if the tenant disabled the browser pixel but kept a default
 * pixel id + CAPI token, we still use that id for server-side events.
 */
export async function resolveLandingCapiContext(landingPageId: string): Promise<LandingCapiResolution> {
  const page = await prisma.landingPage.findUnique({
    where: { id: landingPageId },
    select: {
      isPublished: true,
      tracking: true,
      tenantId: true,
      product: { select: { tenantId: true } },
    },
  });
  if (!page) return { ok: false, reason: "not_found" };
  if (!page.isPublished) return { ok: false, reason: "unpublished" };

  const tenantKey = page.tenantId ?? page.product.tenantId;
  const tenant = tenantKey
    ? await prisma.tenant.findUnique({
        where: { id: tenantKey },
        select: { trackingSettings: true },
      })
    : null;

  const tenantJson = readTenantTrackingJson(tenant?.trackingSettings ?? {});
  const tenantForPixel = parseTenantTrackingSettings(tenant?.trackingSettings ?? {});
  const tracking = parseTracking(page.tracking);
  const meta = resolveLandingMetaPixel(tenantForPixel, tracking);

  const pageRaw = trackingRecord(page.tracking);
  if (pageRaw.metaConversionsApiEnabled === false) {
    return { ok: false, reason: "no_token" };
  }

  const useCustomPageToken = pageRaw.useCustomMetaConversionsApi === true;
  const pageToken = trimMetaCapiTokenInput(pageRaw.metaConversionsAccessToken);

  const tenantCapiAllowed = tenantJson.metaConversionsApiEnabled !== false;
  const tenantToken = tenantCapiAllowed ? tenantJson.metaConversionsAccessToken?.trim() : undefined;

  let accessToken: string | undefined;
  if (useCustomPageToken) {
    accessToken = pageToken || tenantToken;
  } else {
    accessToken = tenantToken || pageToken;
  }

  if (!accessToken) return { ok: false, reason: "no_token" };

  let pixelId = meta.pixelId;
  if (
    !pixelId &&
    tenantToken &&
    accessToken === tenantToken &&
    tenantCapiAllowed
  ) {
    const def = trimMetaPixelIdInput(tenantJson.defaultMetaPixelId);
    if (def) pixelId = def;
  }

  if (!pixelId) return { ok: false, reason: "no_pixel" };

  return { ok: true, pixelId, accessToken };
}
