import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";
import { requireSuperAdmin } from "@/lib/api-helpers";
import { prisma } from "@/lib/prisma";
import { serializeSettings } from "@/lib/serialize";
import { getOrCreateSiteSettings } from "@/lib/settings";
import {
  normalizeTemplatePricing,
  purgeStaleTemplatePricingOverrides,
  serializeTemplatePricingStorage,
  splitTemplatePricingStorage,
} from "@/lib/template-pricing";
import { ALL_TEMPLATES } from "@/lib/landing-templates";
import type { LandingTemplateProductPlan } from "@/lib/landing-templates/types";
import {
  parseTemplateProductPlanOverrides,
  resolveCatalogTemplatePlan,
} from "@/lib/template-product-plan-overrides";
import type { Prisma } from "@/generated/prisma/client";

const SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

async function validateShowcaseSelection(
  tenantSlug: string,
  landingSlug: string,
): Promise<string | null> {
  if (!SLUG_RE.test(tenantSlug)) {
    return "Tenant slug must be lowercase letters, numbers, and hyphens only.";
  }
  if (!SLUG_RE.test(landingSlug)) {
    return "Landing slug must be lowercase letters, numbers, and hyphens only.";
  }
  const tenant = await prisma.tenant.findUnique({ where: { slug: tenantSlug } });
  if (!tenant) {
    return `Tenant "${tenantSlug}" was not found.`;
  }
  const page = await prisma.landingPage.findFirst({
    where: { tenantId: tenant.id, slug: landingSlug, isPublished: true },
  });
  if (!page) {
    return `No published landing at /landing/${landingSlug} for that tenant. Publish a page or pick another slug.`;
  }
  return null;
}

type GalleryEntry =
  | { tenantSlug: string; landingSlug: string }
  | { templateId: string };

/**
 * Validates and normalizes the curated homepage gallery. Entries are either a
 * catalog `{ templateId }` or a published `{ tenantSlug, landingSlug }`.
 * Duplicates are dropped, order preserved.
 */
async function normalizeShowcaseGallery(
  raw: unknown,
): Promise<{ value: GalleryEntry[] } | { error: string }> {
  if (!Array.isArray(raw)) {
    return { error: "showcaseGallery must be an array." };
  }
  const seen = new Set<string>();
  const out: GalleryEntry[] = [];
  for (const entry of raw) {
    if (!entry || typeof entry !== "object" || Array.isArray(entry)) {
      return { error: "Each gallery item must be an object." };
    }
    const src = entry as Record<string, unknown>;
    const templateId = String(src.templateId ?? "").trim();
    if (templateId) {
      if (!ALL_TEMPLATES.some((t) => t.id === templateId)) {
        return { error: `Unknown template "${templateId}".` };
      }
      const key = `template:${templateId}`;
      if (seen.has(key)) continue;
      seen.add(key);
      out.push({ templateId });
      continue;
    }
    const tenantSlug = String(src.tenantSlug ?? "").trim().toLowerCase();
    const landingSlug = String(src.landingSlug ?? "").trim().toLowerCase();
    const vErr = await validateShowcaseSelection(tenantSlug, landingSlug);
    if (vErr) return { error: vErr };
    const key = `landing:${tenantSlug}/${landingSlug}`;
    if (seen.has(key)) continue;
    seen.add(key);
    out.push({ tenantSlug, landingSlug });
  }
  return { value: out };
}

function normalizeShowcaseMarketing(body: unknown): Record<string, string> {
  if (body == null || typeof body !== "object" || Array.isArray(body)) {
    return {};
  }
  const src = body as Record<string, unknown>;
  const out: Record<string, string> = {};
  const keys = [
    "sectionEyebrow",
    "headline",
    "body",
    "heroExampleLinkText",
    "visitStorefrontCta",
    "cardEyebrow",
    "cardTitle",
    "cardSubtitle",
  ] as const;
  for (const k of keys) {
    const v = src[k];
    if (typeof v === "string" && v.trim() !== "") out[k] = v.trim();
  }
  return out;
}

/** Merge featured-form fields into existing marketing blob without wiping homepage copy. */
async function mergeShowcaseMarketingUpdate(
  patch: unknown,
): Promise<Prisma.InputJsonValue> {
  const nextFields = normalizeShowcaseMarketing(patch);
  const current = await getOrCreateSiteSettings();
  const existing =
    current.showcaseMarketing &&
    typeof current.showcaseMarketing === "object" &&
    !Array.isArray(current.showcaseMarketing)
      ? { ...(current.showcaseMarketing as Record<string, unknown>) }
      : {};
  const featuredKeys = new Set([
    "sectionEyebrow",
    "headline",
    "body",
    "heroExampleLinkText",
    "visitStorefrontCta",
    "cardEyebrow",
    "cardTitle",
    "cardSubtitle",
  ]);
  for (const key of featuredKeys) {
    delete existing[key];
  }
  // Keep `__layout` and other homepage editor keys intact.
  return { ...existing, ...nextFields } as Prisma.InputJsonValue;
}

export async function GET() {
  const settings = await getOrCreateSiteSettings();
  return NextResponse.json(serializeSettings(settings));
}

export async function PUT(request: Request) {
  const { session, response } = await requireSuperAdmin();
  if (!session) return response;

  try {
    const body = await request.json();

    const isShowcaseUpdate =
      body.showcaseTenantSlug !== undefined ||
      body.showcaseLandingSlug !== undefined ||
      body.showcaseMarketing !== undefined;

    if (isShowcaseUpdate) {
      const current = await getOrCreateSiteSettings();
      const nextTenant = (
        body.showcaseTenantSlug !== undefined
          ? String(body.showcaseTenantSlug)
          : current.showcaseTenantSlug
      )
        .trim()
        .toLowerCase();
      const nextLanding = (
        body.showcaseLandingSlug !== undefined
          ? String(body.showcaseLandingSlug)
          : current.showcaseLandingSlug
      )
        .trim()
        .toLowerCase();
      const vErr = await validateShowcaseSelection(nextTenant, nextLanding);
      if (vErr) {
        return NextResponse.json({ error: vErr }, { status: 400 });
      }
    }

    let normalizedGallery: GalleryEntry[] | undefined;
    if (body.showcaseGallery !== undefined) {
      const result = await normalizeShowcaseGallery(body.showcaseGallery);
      if ("error" in result) {
        return NextResponse.json({ error: result.error }, { status: 400 });
      }
      normalizedGallery = result.value;
    }

    let normalizedPricing: Record<string, unknown> | undefined;
    if (body.templatePricing !== undefined) {
      const result = normalizeTemplatePricing(body.templatePricing);
      if ("error" in result) {
        return NextResponse.json({ error: result.error }, { status: 400 });
      }

      const site = await prisma.siteSettings.findUnique({
        where: { id: "site" },
        select: { templateProductPlanOverrides: true },
      });
      const planOverrides = parseTemplateProductPlanOverrides(
        site?.templateProductPlanOverrides,
      );
      const templatePlans: Record<string, LandingTemplateProductPlan | null> = {};
      for (const t of ALL_TEMPLATES) {
        templatePlans[t.id] = resolveCatalogTemplatePlan(t, planOverrides);
      }

      const { overrides, planDefaults } = splitTemplatePricingStorage(result.value);
      const cleaned = purgeStaleTemplatePricingOverrides(
        overrides,
        planDefaults,
        templatePlans,
      );
      normalizedPricing = serializeTemplatePricingStorage(cleaned, planDefaults);
    }

    const settings = await prisma.siteSettings.upsert({
      where: { id: "site" },
      create: {
        id: "site",
        heroTitle: String(body.heroTitle ?? "Welcome to Maslama"),
        heroSubtitle: String(body.heroSubtitle ?? ""),
        heroCtaText: String(body.heroCtaText ?? "Order Now"),
        heroBannerUrl: body.heroBannerUrl ? String(body.heroBannerUrl) : null,
        whatsappNumber: String(body.whatsappNumber ?? ""),
        phoneNumber: String(body.phoneNumber ?? ""),
        deliveryChargeDefault: Number(body.deliveryChargeDefault ?? 60),
        deliveryZonesEnabled:
          body.deliveryZonesEnabled != null ? Boolean(body.deliveryZonesEnabled) : true,
        deliveryChargeInside: Math.max(0, Number(body.deliveryChargeInside ?? 60)),
        deliveryChargeOutside: Math.max(0, Number(body.deliveryChargeOutside ?? 120)),
        deliveryZoneInsideLabel:
          body.deliveryZoneInsideLabel != null && String(body.deliveryZoneInsideLabel).trim() !== ""
            ? String(body.deliveryZoneInsideLabel).trim()
            : "ঢাকার ভিতরে",
        deliveryZoneOutsideLabel:
          body.deliveryZoneOutsideLabel != null && String(body.deliveryZoneOutsideLabel).trim() !== ""
            ? String(body.deliveryZoneOutsideLabel).trim()
            : "ঢাকার বাহিরে",
        trustBadge1: String(body.trustBadge1 ?? ""),
        trustBadge2: String(body.trustBadge2 ?? ""),
        trustBadge3: String(body.trustBadge3 ?? ""),
        footerNote: body.footerNote != null ? String(body.footerNote) : null,
        footerCompanyName: String(body.footerCompanyName ?? "SnipOrder"),
        footerAddress: String(body.footerAddress ?? "Dhaka, Bangladesh"),
        footerContactHeading: String(body.footerContactHeading ?? "Contact"),
        footerStoreLabel: String(body.footerStoreLabel ?? "Main store:"),
        footerStoreUrl: String(body.footerStoreUrl ?? "https://www.sniporder.com"),
        footerStoreLinkText: String(body.footerStoreLinkText ?? "www.sniporder.com"),
        footerCopyrightLine:
          body.footerCopyrightLine != null && String(body.footerCopyrightLine).trim() !== ""
            ? String(body.footerCopyrightLine)
            : "© 2026 SnipOrder. All rights reserved",
      },
      update: {
        ...(body.heroTitle != null && { heroTitle: String(body.heroTitle) }),
        ...(body.heroSubtitle != null && { heroSubtitle: String(body.heroSubtitle) }),
        ...(body.heroCtaText != null && { heroCtaText: String(body.heroCtaText) }),
        ...(body.heroBannerUrl !== undefined && {
          heroBannerUrl: body.heroBannerUrl ? String(body.heroBannerUrl) : null,
        }),
        ...(body.whatsappNumber != null && {
          whatsappNumber: String(body.whatsappNumber),
        }),
        ...(body.phoneNumber != null && { phoneNumber: String(body.phoneNumber) }),
        ...(body.deliveryChargeDefault != null && {
          deliveryChargeDefault: Number(body.deliveryChargeDefault),
        }),
        ...(body.deliveryZonesEnabled != null && {
          deliveryZonesEnabled: Boolean(body.deliveryZonesEnabled),
        }),
        ...(body.deliveryChargeInside != null && {
          deliveryChargeInside: Math.max(0, Number(body.deliveryChargeInside)),
        }),
        ...(body.deliveryChargeOutside != null && {
          deliveryChargeOutside: Math.max(0, Number(body.deliveryChargeOutside)),
        }),
        ...(body.deliveryZoneInsideLabel != null &&
          String(body.deliveryZoneInsideLabel).trim() !== "" && {
            deliveryZoneInsideLabel: String(body.deliveryZoneInsideLabel).trim(),
          }),
        ...(body.deliveryZoneOutsideLabel != null &&
          String(body.deliveryZoneOutsideLabel).trim() !== "" && {
            deliveryZoneOutsideLabel: String(body.deliveryZoneOutsideLabel).trim(),
          }),
        ...(body.trustBadge1 != null && { trustBadge1: String(body.trustBadge1) }),
        ...(body.trustBadge2 != null && { trustBadge2: String(body.trustBadge2) }),
        ...(body.trustBadge3 != null && { trustBadge3: String(body.trustBadge3) }),
        ...(body.footerNote !== undefined && {
          footerNote: body.footerNote ? String(body.footerNote) : null,
        }),
        ...(body.footerCompanyName != null && {
          footerCompanyName: String(body.footerCompanyName),
        }),
        ...(body.footerAddress != null && { footerAddress: String(body.footerAddress) }),
        ...(body.footerContactHeading != null && {
          footerContactHeading: String(body.footerContactHeading),
        }),
        ...(body.footerStoreLabel != null && { footerStoreLabel: String(body.footerStoreLabel) }),
        ...(body.footerStoreUrl != null && { footerStoreUrl: String(body.footerStoreUrl) }),
        ...(body.footerStoreLinkText != null && {
          footerStoreLinkText: String(body.footerStoreLinkText),
        }),
        ...(body.footerCopyrightLine !== undefined && {
          footerCopyrightLine:
            body.footerCopyrightLine && String(body.footerCopyrightLine).trim() !== ""
              ? String(body.footerCopyrightLine)
              : null,
        }),
        ...(body.showcaseTenantSlug !== undefined && {
          showcaseTenantSlug: String(body.showcaseTenantSlug).trim().toLowerCase() || "maslama",
        }),
        ...(body.showcaseLandingSlug !== undefined && {
          showcaseLandingSlug: String(body.showcaseLandingSlug).trim().toLowerCase() || "chocolategur",
        }),
        ...(body.showcaseMarketing !== undefined && {
          showcaseMarketing: await mergeShowcaseMarketingUpdate(body.showcaseMarketing),
        }),
        ...(normalizedGallery !== undefined && {
          showcaseGallery: normalizedGallery as unknown as Prisma.InputJsonValue,
        }),
        ...(normalizedPricing !== undefined && {
          templatePricing: normalizedPricing as unknown as Prisma.InputJsonValue,
        }),
      },
    });
    return NextResponse.json(serializeSettings(settings));
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: "Failed to save settings" }, { status: 500 });
  }
}
