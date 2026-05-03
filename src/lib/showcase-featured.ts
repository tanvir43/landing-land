import { prisma } from "@/lib/prisma";
import { getOrCreateSiteSettings } from "@/lib/settings";

/** Persisted JSON overrides on `SiteSettings.showcaseMarketing`. */
export type ShowcaseMarketingJson = {
  sectionEyebrow?: string;
  headline?: string;
  body?: string;
  heroExampleLinkText?: string;
  visitStorefrontCta?: string;
  cardEyebrow?: string;
  cardTitle?: string;
  cardSubtitle?: string;
};

export type ShowcaseFeaturedPublicConfig = {
  exampleHref: string;
  sectionEyebrow: string;
  headline: string;
  body: string;
  heroExampleLinkText: string;
  visitStorefrontCta: string;
  cardEyebrow: string;
  cardTitle: string;
  cardSubtitle: string;
};

export function parseShowcaseMarketing(raw: unknown): ShowcaseMarketingJson {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return {};
  return raw as ShowcaseMarketingJson;
}

/**
 * Resolves copy and links for the public Sniporder marketing homepage featured storefront section.
 */
export async function getShowcaseFeaturedPublicConfig(): Promise<ShowcaseFeaturedPublicConfig> {
  const s = await getOrCreateSiteSettings();
  const tenantSlug = (s.showcaseTenantSlug ?? "").trim() || "maslama";
  const landingSlug = (s.showcaseLandingSlug ?? "").trim() || "chocolategur";
  const marketing = parseShowcaseMarketing(s.showcaseMarketing);

  const tenant = await prisma.tenant.findUnique({
    where: { slug: tenantSlug },
    select: { name: true },
  });
  const displayName = tenant?.name ?? tenantSlug;

  const exampleHref = `/landing/${encodeURIComponent(landingSlug)}?tenant=${encodeURIComponent(tenantSlug)}&from=sniporder`;

  return {
    exampleHref,
    sectionEyebrow: marketing.sectionEyebrow ?? "A tenant already running on Sniporder",
    headline:
      marketing.headline ??
      `Meet ${displayName} — a live storefront powered by Sniporder`,
    body:
      marketing.body ??
      `Preview a real product landing — checkout, variants, and WhatsApp handoff — on the ${displayName} storefront.`,
    heroExampleLinkText: marketing.heroExampleLinkText ?? "See a live example",
    visitStorefrontCta:
      marketing.visitStorefrontCta ?? `Visit the ${displayName} storefront`,
    cardEyebrow: marketing.cardEyebrow ?? "Sniporder tenant",
    cardTitle: marketing.cardTitle ?? displayName,
    cardSubtitle:
      marketing.cardSubtitle ?? "Live product landing · COD checkout",
  };
}
