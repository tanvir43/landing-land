import { prisma } from "@/lib/prisma";
import { parseTemplateAccessOverrides, extractTenantTemplateAccess } from "@/lib/template-access-plan";
import type { TemplateGateContext } from "@/lib/landing-templates/access";

/**
 * Loads platform `SiteSettings.templateAccessPlan` + tenant `settings.templateAccess`
 * for template tier resolution.
 */
export async function loadTemplateGateContext(
  tenantId: string,
): Promise<{ gate: TemplateGateContext; tenant: { premiumThemesUnlocked: boolean } } | null> {
  const [site, tenant] = await Promise.all([
    prisma.siteSettings.findUnique({
      where: { id: "site" },
      select: { templateAccessPlan: true },
    }),
    prisma.tenant.findUnique({
      where: { id: tenantId },
      select: { premiumThemesUnlocked: true, settings: true, plan: true },
    }),
  ]);
  if (!tenant) return null;
  const platformOverrides = parseTemplateAccessOverrides(site?.templateAccessPlan);
  const tenantOverrides = extractTenantTemplateAccess(tenant.settings);
  const tenantPlan = typeof tenant.plan === "string" && tenant.plan.trim() ? tenant.plan.trim() : "free";
  return {
    gate: { tenantPlan, platformOverrides, tenantOverrides },
    tenant: { premiumThemesUnlocked: tenant.premiumThemesUnlocked === true },
  };
}
