import { prisma } from "@/lib/prisma";
import { ALL_THEMES_FREE } from "@/lib/flags";
import type { PremiumUnlockableTenant } from "@/lib/landing-templates/access";
import { isTenantPremiumUnlocked } from "@/lib/landing-templates/access";
import type { LandingTemplate } from "@/lib/landing-templates/types";

export async function tenantOwnsTemplate(
  tenantId: string | null | undefined,
  templateId: string,
): Promise<boolean> {
  if (!tenantId) return false;
  const row = await prisma.tenantTemplateEntitlement.findUnique({
    where: { tenantId_templateId: { tenantId, templateId } },
    select: { id: true },
  });
  return Boolean(row);
}

export async function listTenantTemplateIds(tenantId: string): Promise<string[]> {
  const rows = await prisma.tenantTemplateEntitlement.findMany({
    where: { tenantId },
    select: { templateId: true },
    orderBy: { purchasedAt: "desc" },
  });
  return rows.map((r) => r.templateId);
}

/**
 * Tenant may use a template when globally free, tenant-wide premium unlock,
 * template tier is free, or they purchased this template.
 */
export async function tenantCanUseTemplateWithEntitlements(
  tenant: PremiumUnlockableTenant | null | undefined,
  tenantId: string | null | undefined,
  template: LandingTemplate,
): Promise<boolean> {
  if (ALL_THEMES_FREE) return true;
  if (template.tier === "free") return true;
  if (isTenantPremiumUnlocked(tenant)) return true;
  if (!tenantId) return false;
  return tenantOwnsTemplate(tenantId, template.id);
}

export async function grantTemplateEntitlement(
  tenantId: string,
  templateId: string,
): Promise<{ created: boolean }> {
  const existing = await prisma.tenantTemplateEntitlement.findUnique({
    where: { tenantId_templateId: { tenantId, templateId } },
    select: { id: true },
  });
  if (existing) return { created: false };

  await prisma.tenantTemplateEntitlement.create({
    data: { tenantId, templateId },
  });
  return { created: true };
}
