import { prisma } from "@/lib/prisma";
import type { Prisma } from "@/generated/prisma/client";
import { getTemplateById } from "@/lib/landing-templates";
import { getOrCreateSiteSettings } from "@/lib/settings";
import { buildPublishedLandingLiveUrl } from "@/lib/published-landing-url";

/** Legacy curated entry: a published tenant landing page. */
export type ShowcaseGalleryLandingItem = {
  tenantSlug: string;
  landingSlug: string;
};

/** Preferred curated entry: a catalog template preview. */
export type ShowcaseGalleryTemplateItem = {
  templateId: string;
};

/** One curated entry persisted on `SiteSettings.showcaseGallery`. */
export type ShowcaseGalleryItem = ShowcaseGalleryLandingItem | ShowcaseGalleryTemplateItem;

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

export function isShowcaseGalleryTemplateItem(
  item: ShowcaseGalleryItem,
): item is ShowcaseGalleryTemplateItem {
  return "templateId" in item;
}

export function isShowcaseGalleryLandingItem(
  item: ShowcaseGalleryItem,
): item is ShowcaseGalleryLandingItem {
  return "tenantSlug" in item && "landingSlug" in item;
}

export function showcaseGalleryItemKey(item: ShowcaseGalleryItem): string {
  if (isShowcaseGalleryTemplateItem(item)) return `template:${item.templateId}`;
  return `landing:${item.tenantSlug}/${item.landingSlug}`;
}

export function parseShowcaseGallery(raw: unknown): ShowcaseGalleryItem[] {
  if (!Array.isArray(raw)) return [];
  const out: ShowcaseGalleryItem[] = [];
  const seen = new Set<string>();
  for (const entry of raw) {
    if (!entry || typeof entry !== "object") continue;
    const src = entry as Record<string, unknown>;
    const templateId = String(src.templateId ?? "").trim();
    if (templateId) {
      const item: ShowcaseGalleryTemplateItem = { templateId };
      const key = showcaseGalleryItemKey(item);
      if (seen.has(key)) continue;
      seen.add(key);
      out.push(item);
      continue;
    }
    const tenantSlug = String(src.tenantSlug ?? "")
      .trim()
      .toLowerCase();
    const landingSlug = String(src.landingSlug ?? "")
      .trim()
      .toLowerCase();
    if (!tenantSlug || !landingSlug) continue;
    const item: ShowcaseGalleryLandingItem = { tenantSlug, landingSlug };
    const key = showcaseGalleryItemKey(item);
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(item);
  }
  return out;
}

/**
 * Whether this catalog template is already represented in the curated gallery
 * (direct template entry, or a legacy landing that uses the template).
 */
export async function isTemplateInShowcaseGallery(templateId: string): Promise<boolean> {
  const id = templateId.trim();
  if (!id) return false;
  const s = await getOrCreateSiteSettings();
  const items = parseShowcaseGallery(s.showcaseGallery);
  if (items.some((item) => isShowcaseGalleryTemplateItem(item) && item.templateId === id)) {
    return true;
  }

  const landingItems = items.filter(isShowcaseGalleryLandingItem);
  if (landingItems.length === 0) return false;

  for (const item of landingItems) {
    const tenant = await prisma.tenant.findUnique({
      where: { slug: item.tenantSlug },
      select: { id: true },
    });
    if (!tenant) continue;
    const page = await prisma.landingPage.findFirst({
      where: {
        tenantId: tenant.id,
        slug: item.landingSlug,
        isPublished: true,
        templateId: id,
      },
      select: { id: true },
    });
    if (page) return true;
  }
  return false;
}

/**
 * Add or remove a catalog template from the homepage gallery. When adding,
 * stores a `{ templateId }` entry (appended). When removing, drops matching
 * template entries and any legacy landing entries that use the same template.
 */
export async function setTemplateInShowcaseGallery(
  templateId: string,
  inGallery: boolean,
): Promise<{ gallery: ShowcaseGalleryItem[]; inGallery: boolean }> {
  const id = templateId.trim();
  if (!id || !getTemplateById(id)) {
    throw new Error("Unknown template");
  }

  const current = await getOrCreateSiteSettings();
  const gallery = parseShowcaseGallery(current.showcaseGallery);

  let next: ShowcaseGalleryItem[];
  if (inGallery) {
    const withoutSameTemplate = await filterOutTemplateRefs(gallery, id);
    next = [...withoutSameTemplate, { templateId: id }];
  } else {
    next = await filterOutTemplateRefs(gallery, id);
  }

  const updated = await prisma.siteSettings.update({
    where: { id: "site" },
    data: { showcaseGallery: next as unknown as Prisma.InputJsonValue },
    select: { showcaseGallery: true },
  });

  return {
    gallery: parseShowcaseGallery(updated.showcaseGallery),
    inGallery,
  };
}

async function filterOutTemplateRefs(
  gallery: ShowcaseGalleryItem[],
  templateId: string,
): Promise<ShowcaseGalleryItem[]> {
  const kept: ShowcaseGalleryItem[] = [];
  for (const item of gallery) {
    if (isShowcaseGalleryTemplateItem(item)) {
      if (item.templateId !== templateId) kept.push(item);
      continue;
    }
    const tenant = await prisma.tenant.findUnique({
      where: { slug: item.tenantSlug },
      select: { id: true },
    });
    if (!tenant) {
      kept.push(item);
      continue;
    }
    const page = await prisma.landingPage.findFirst({
      where: {
        tenantId: tenant.id,
        slug: item.landingSlug,
        templateId,
      },
      select: { id: true },
    });
    if (!page) kept.push(item);
  }
  return kept;
}

/**
 * Resolves the curated homepage gallery into renderable cards. Skips entries whose
 * tenant, published landing, or template no longer exists. Returns an empty array when
 * nothing is configured (the public section should then hide itself).
 */
export async function getShowcaseGalleryCards(): Promise<ShowcaseGalleryCard[]> {
  const s = await getOrCreateSiteSettings();
  const items = parseShowcaseGallery(s.showcaseGallery);
  if (items.length === 0) return [];

  const cards: ShowcaseGalleryCard[] = [];
  for (const item of items) {
    if (isShowcaseGalleryTemplateItem(item)) {
      const card = await resolveTemplateGalleryCard(item.templateId);
      if (card) cards.push(card);
      continue;
    }

    const tenant = await prisma.tenant.findUnique({
      where: { slug: item.tenantSlug },
      select: { id: true, name: true },
    });
    if (!tenant) continue;

    const page = await prisma.landingPage.findFirst({
      where: { tenantId: tenant.id, slug: item.landingSlug, isPublished: true },
      select: { title: true, templateId: true },
    });
    if (!page) continue;

    const liveHref = await buildPublishedLandingLiveUrl(tenant.id, item.landingSlug);
    const templateId = page.templateId?.trim() || null;
    const template = templateId ? getTemplateById(templateId) : undefined;
    /** Built-in template demo — avoids tenant product/block mismatches in the slider. */
    const previewHref = template
      ? `/templates/${encodeURIComponent(template.id)}/preview`
      : `/landing/${encodeURIComponent(item.landingSlug)}?tenant=${encodeURIComponent(item.tenantSlug)}&from=sniporder&preview=1`;

    cards.push({
      tenantSlug: item.tenantSlug,
      landingSlug: item.landingSlug,
      title: template?.name ?? page.title,
      tenantName: tenant.name,
      previewHref,
      liveHref,
    });
  }
  return cards;
}

async function resolveTemplateGalleryCard(
  templateId: string,
): Promise<ShowcaseGalleryCard | null> {
  const template = getTemplateById(templateId);
  if (!template) return null;

  const previewHref = `/templates/${encodeURIComponent(template.id)}/preview`;

  const page = await prisma.landingPage.findFirst({
    where: { templateId: template.id, isPublished: true, tenantId: { not: null } },
    orderBy: { updatedAt: "desc" },
    select: {
      slug: true,
      title: true,
      tenantId: true,
      tenant: { select: { slug: true, name: true } },
    },
  });

  if (page?.tenantId && page.tenant) {
    const liveHref = await buildPublishedLandingLiveUrl(page.tenantId, page.slug);
    return {
      tenantSlug: page.tenant.slug,
      landingSlug: page.slug,
      title: template.name,
      tenantName: page.tenant.name,
      previewHref,
      liveHref,
    };
  }

  return {
    tenantSlug: "template",
    landingSlug: template.id,
    title: template.name,
    tenantName: "Sniporder",
    previewHref,
    liveHref: previewHref,
  };
}
