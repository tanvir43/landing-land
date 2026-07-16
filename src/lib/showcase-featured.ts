import {
  parseMarketingHomepageCopy,
  resolveMarketingHomepageCopy,
  type MarketingHomepageCopy,
} from "@/lib/marketing-homepage-copy";
import {
  resolveMarketingHomepageDocument,
  type MarketingHomepageDocument,
} from "@/lib/marketing-homepage-layout";
import { prisma } from "@/lib/prisma";
import { getOrCreateSiteSettings } from "@/lib/settings";


/** Persisted JSON overrides on `SiteSettings.showcaseMarketing` (subset used by featured form). */
export type ShowcaseMarketingJson = Partial<
  Pick<
    MarketingHomepageCopy,
    | "sectionEyebrow"
    | "headline"
    | "body"
    | "visitStorefrontCta"
    | "cardEyebrow"
    | "cardTitle"
    | "cardSubtitle"
  >
> & {
  heroExampleLinkText?: string;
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
  const copy = parseMarketingHomepageCopy(raw);
  const src =
    raw && typeof raw === "object" && !Array.isArray(raw)
      ? (raw as Record<string, unknown>)
      : {};
  const heroExampleLinkText =
    typeof src.heroExampleLinkText === "string" && src.heroExampleLinkText.trim()
      ? src.heroExampleLinkText.trim()
      : undefined;
  return {
    sectionEyebrow: copy.sectionEyebrow,
    headline: copy.headline,
    body: copy.body,
    visitStorefrontCta: copy.visitStorefrontCta,
    cardEyebrow: copy.cardEyebrow,
    cardTitle: copy.cardTitle,
    cardSubtitle: copy.cardSubtitle,
    ...(heroExampleLinkText ? { heroExampleLinkText } : {}),
  };
}

async function resolveShowcaseDisplayName(): Promise<{
  tenantSlug: string;
  landingSlug: string;
  displayName: string;
  marketingRaw: unknown;
}> {
  const s = await getOrCreateSiteSettings();
  const tenantSlug = (s.showcaseTenantSlug ?? "").trim() || "maslama";
  const landingSlug = (s.showcaseLandingSlug ?? "").trim() || "chocolategur";
  const tenant = await prisma.tenant.findUnique({
    where: { slug: tenantSlug },
    select: { name: true },
  });
  return {
    tenantSlug,
    landingSlug,
    displayName: tenant?.name ?? tenantSlug,
    marketingRaw: s.showcaseMarketing,
  };
}

/**
 * Resolves copy and links for the public Sniporder marketing homepage featured storefront section.
 */
export async function getShowcaseFeaturedPublicConfig(): Promise<ShowcaseFeaturedPublicConfig> {
  const { tenantSlug, landingSlug, displayName, marketingRaw } =
    await resolveShowcaseDisplayName();
  const copy = resolveMarketingHomepageCopy(marketingRaw, displayName);
  const marketing = parseShowcaseMarketing(marketingRaw);

  const exampleHref = `/landing/${encodeURIComponent(landingSlug)}?tenant=${encodeURIComponent(tenantSlug)}&from=sniporder`;

  return {
    exampleHref,
    sectionEyebrow: copy.sectionEyebrow,
    headline: copy.headline,
    body: copy.body,
    heroExampleLinkText: marketing.heroExampleLinkText ?? "See a live example",
    visitStorefrontCta: copy.visitStorefrontCta,
    cardEyebrow: copy.cardEyebrow,
    cardTitle: copy.cardTitle,
    cardSubtitle: copy.cardSubtitle,
  };
}

/** Full resolved marketing homepage copy for `/` and the Settings inline editor. */
export async function getMarketingHomepageCopy(): Promise<{
  copy: MarketingHomepageCopy;
  displayName: string;
  exampleHref: string;
}> {
  const { tenantSlug, landingSlug, displayName, marketingRaw } =
    await resolveShowcaseDisplayName();
  return {
    copy: resolveMarketingHomepageCopy(marketingRaw, displayName),
    displayName,
    exampleHref: `/landing/${encodeURIComponent(landingSlug)}?tenant=${encodeURIComponent(tenantSlug)}&from=sniporder`,
  };
}

/** Copy + layout (nav, hidden sections/fields, dynamic lists). */
export async function getMarketingHomepageDocument(): Promise<
  MarketingHomepageDocument & { exampleHref: string }
> {
  const { tenantSlug, landingSlug, displayName, marketingRaw } =
    await resolveShowcaseDisplayName();
  const doc = resolveMarketingHomepageDocument(marketingRaw, displayName);
  return {
    ...doc,
    exampleHref: `/landing/${encodeURIComponent(landingSlug)}?tenant=${encodeURIComponent(tenantSlug)}&from=sniporder`,
  };
}
