import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";
import { requireSuperAdmin } from "@/lib/api-helpers";
import { prisma } from "@/lib/prisma";
import { serializeSettings } from "@/lib/serialize";
import { getOrCreateSiteSettings } from "@/lib/settings";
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

function normalizeShowcaseMarketing(body: unknown): Prisma.InputJsonValue {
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
        trustBadge1: String(body.trustBadge1 ?? ""),
        trustBadge2: String(body.trustBadge2 ?? ""),
        trustBadge3: String(body.trustBadge3 ?? ""),
        footerNote: body.footerNote != null ? String(body.footerNote) : null,
        footerCompanyName: String(body.footerCompanyName ?? "Maslama"),
        footerAddress: String(
          body.footerAddress ??
            "House-4, Kawlar, New Airport, Uttara, 1229 Dhaka, Bangladesh",
        ),
        footerContactHeading: String(body.footerContactHeading ?? "Contact"),
        footerStoreLabel: String(body.footerStoreLabel ?? "Main store:"),
        footerStoreUrl: String(body.footerStoreUrl ?? "https://maslama.shop"),
        footerStoreLinkText: String(body.footerStoreLinkText ?? "maslama.shop"),
        footerCopyrightLine:
          body.footerCopyrightLine != null && String(body.footerCopyrightLine).trim() !== ""
            ? String(body.footerCopyrightLine)
            : null,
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
          showcaseMarketing: normalizeShowcaseMarketing(body.showcaseMarketing),
        }),
      },
    });
    return NextResponse.json(serializeSettings(settings));
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: "Failed to save settings" }, { status: 500 });
  }
}
