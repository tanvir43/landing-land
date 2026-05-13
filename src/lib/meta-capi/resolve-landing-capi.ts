import { prisma } from "@/lib/prisma";
import { parseTracking } from "@/lib/landing-blocks";
import { readTenantTrackingJson } from "@/lib/tenant-tracking-settings";
import { resolveLandingMetaPixel } from "@/lib/meta-pixel/resolve-meta-pixel";

export type LandingCapiResolution =
  | { ok: true; pixelId: string; accessToken: string }
  | { ok: false; reason: "not_found" | "unpublished" | "no_pixel" | "no_token" };

/**
 * Resolves Meta Pixel id + tenant-stored Conversions API token for a published landing.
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
  const { metaConversionsAccessToken, ...tenantForPixel } = tenantJson;
  const tracking = parseTracking(page.tracking);
  const meta = resolveLandingMetaPixel(tenantForPixel, tracking);

  if (!meta.active || !meta.pixelId) return { ok: false, reason: "no_pixel" };
  const accessToken = metaConversionsAccessToken?.trim();
  if (!accessToken) return { ok: false, reason: "no_token" };

  return { ok: true, pixelId: meta.pixelId, accessToken };
}
