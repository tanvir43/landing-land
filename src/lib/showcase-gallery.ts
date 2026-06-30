import { prisma } from "@/lib/prisma";
import { getOrCreateSiteSettings } from "@/lib/settings";
import { buildPublishedLandingLiveUrl } from "@/lib/published-landing-url";

/** One curated entry persisted on `SiteSettings.showcaseGallery`. */
export type ShowcaseGalleryItem = {
  tenantSlug: string;
  landingSlug: string;
};

/** A resolved gallery card rendered on the public homepage. */
export type ShowcaseGalleryCard = {
  tenantSlug: string;
  landingSlug: string;
  title: string;
  tenantName: string;
  /** Same-origin URL used as the live preview iframe source. */
  previewHref: string;
  /** Public URL opened in a new tab when the card is clicked. */
  liveHref: string;
};

export function parseShowcaseGallery(raw: unknown): ShowcaseGalleryItem[] {
  if (!Array.isArray(raw)) return [];
  const out: ShowcaseGalleryItem[] = [];
  for (const entry of raw) {
    if (!entry || typeof entry !== "object") continue;
    const tenantSlug = String((entry as Record<string, unknown>).tenantSlug ?? "")
      .trim()
      .toLowerCase();
    const landingSlug = String((entry as Record<string, unknown>).landingSlug ?? "")
      .trim()
      .toLowerCase();
    if (!tenantSlug || !landingSlug) continue;
    out.push({ tenantSlug, landingSlug });
  }
  return out;
}

/**
 * Resolves the curated homepage gallery into renderable cards. Skips entries whose
 * tenant or published landing page no longer exists. Returns an empty array when
 * nothing is configured (the public section should then hide itself).
 */
export async function getShowcaseGalleryCards(): Promise<ShowcaseGalleryCard[]> {
  const s = await getOrCreateSiteSettings();
  const items = parseShowcaseGallery(s.showcaseGallery);
  if (items.length === 0) return [];

  const cards: ShowcaseGalleryCard[] = [];
  for (const item of items) {
    const tenant = await prisma.tenant.findUnique({
      where: { slug: item.tenantSlug },
      select: { id: true, name: true },
    });
    if (!tenant) continue;

    const page = await prisma.landingPage.findFirst({
      where: { tenantId: tenant.id, slug: item.landingSlug, isPublished: true },
      select: { title: true },
    });
    if (!page) continue;

    const liveHref = await buildPublishedLandingLiveUrl(tenant.id, item.landingSlug);

    cards.push({
      tenantSlug: item.tenantSlug,
      landingSlug: item.landingSlug,
      title: page.title,
      tenantName: tenant.name,
      previewHref: `/landing/${encodeURIComponent(item.landingSlug)}?tenant=${encodeURIComponent(item.tenantSlug)}&from=sniporder&preview=1`,
      liveHref,
    });
  }
  return cards;
}
