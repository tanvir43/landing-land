import { prisma } from "@/lib/prisma";
import { getOrCreateSiteSettings } from "@/lib/settings";
import { getTemplateById } from "@/lib/landing-templates";

export type TemplateCatalogLandingTarget = {
  landingPageId: string;
  tenantId: string;
};

/**
 * Resolves the admin landing-page row that backs a public `/templates` catalog
 * entry. Prefers the showcase tenant (`SiteSettings.showcaseTenantSlug`),
 * then a slug that matches the template id, then the most recently updated page.
 */
export async function resolveTemplateCatalogLandingPage(
  templateId: string,
): Promise<TemplateCatalogLandingTarget | null> {
  if (!getTemplateById(templateId)) return null;

  const settings = await getOrCreateSiteSettings();
  const showcaseSlug = (settings.showcaseTenantSlug ?? "").trim() || "maslama";

  const showcaseTenant = await prisma.tenant.findUnique({
    where: { slug: showcaseSlug },
    select: { id: true },
  });

  const pages = await prisma.landingPage.findMany({
    where: { templateId },
    select: { id: true, slug: true, tenantId: true, updatedAt: true },
    orderBy: { updatedAt: "desc" },
  });

  if (pages.length === 0) return null;

  const inShowcase = showcaseTenant
    ? pages.filter((p) => p.tenantId === showcaseTenant.id)
    : [];
  const pool = inShowcase.length > 0 ? inShowcase : pages;

  const slugMatch = pool.find((p) => p.slug === templateId);
  const chosen = slugMatch ?? pool[0]!;

  if (!chosen.tenantId) return null;

  return {
    landingPageId: chosen.id,
    tenantId: chosen.tenantId,
  };
}

/** Showcase tenant used for template catalog demo landing pages. */
export async function getTemplateCatalogAdminTenantId(): Promise<string | null> {
  const settings = await getOrCreateSiteSettings();
  const showcaseSlug = (settings.showcaseTenantSlug ?? "").trim() || "maslama";
  const tenant = await prisma.tenant.findUnique({
    where: { slug: showcaseSlug },
    select: { id: true },
  });
  return tenant?.id ?? null;
}
