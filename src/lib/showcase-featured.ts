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
    sectionEyebrow:
      marketing.sectionEyebrow ?? "Sniporder-এ ইতিমধ্যে চলমান একটি আসল টেন্যান্ট",
    headline:
      marketing.headline ??
      `${displayName} — এই প্ল্যাটফর্মেই লাইভ একটি স্টোরফ্রন্ট`,
    body:
      marketing.body ??
      `${displayName} শুধু ডেমো নয়—Sniporder-এ চলা একটি আসল ব্যবসা। একই ল্যান্ডিং পেজ, COD চেকআউট ও WhatsApp হ্যান্ডঅফ আপনিও ব্যবহার করতে পারেন।`,
    heroExampleLinkText: marketing.heroExampleLinkText ?? "See a live example",
    visitStorefrontCta:
      marketing.visitStorefrontCta ?? `${displayName} স্টোরফ্রন্ট দেখুন`,
    cardEyebrow: marketing.cardEyebrow ?? "লাইভ টেন্যান্ট · Sniporder",
    cardTitle: marketing.cardTitle ?? displayName,
    cardSubtitle:
      marketing.cardSubtitle ?? "আসল প্রোডাক্ট ল্যান্ডিং · COD · WhatsApp",
  };
}
