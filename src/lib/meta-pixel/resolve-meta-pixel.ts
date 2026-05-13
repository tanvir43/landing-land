import type { LandingTracking } from "@/lib/landing-blocks";
import type { TenantTrackingSettings } from "@/lib/tenant-tracking-settings";
import type { ResolvedLandingMetaPixel } from "./types";

function trimId(s: string | undefined | null): string | null {
  if (!s) return null;
  const t = s.trim();
  if (!t || !/^\d{5,20}$/.test(t)) return null;
  return t;
}

/**
 * Resolves the Meta Pixel id for a published landing:
 * - Tenant `metaPixelEnabled` must be true for any browser pixel.
 * - If the page uses a custom pixel id, that wins when non-empty; otherwise tenant default.
 * - Legacy `fbPixelId` on the page is treated like a custom id when `useCustomMetaPixel` was never set.
 */
export function resolveLandingMetaPixel(
  tenant: TenantTrackingSettings,
  page: LandingTracking,
): ResolvedLandingMetaPixel {
  if (tenant.metaPixelEnabled !== true) {
    return { active: false, pixelId: null };
  }

  const tenantDefault = trimId(tenant.defaultMetaPixelId ?? null);
  const legacyFb = trimId(page.fbPixelId ?? null);
  const explicitCustom = trimId(page.customMetaPixelId ?? null);

  let useCustom = page.useCustomMetaPixel === true;
  if (page.useCustomMetaPixel !== true && page.useCustomMetaPixel !== false && legacyFb) {
    useCustom = true;
  }

  const customId = explicitCustom ?? (useCustom && legacyFb ? legacyFb : null);

  let pixelId: string | null = null;
  if (useCustom && customId) {
    pixelId = customId;
  } else {
    pixelId = tenantDefault;
  }

  if (!pixelId) {
    return { active: false, pixelId: null };
  }
  return { active: true, pixelId };
}
