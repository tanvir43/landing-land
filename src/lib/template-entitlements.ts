import { prisma } from "@/lib/prisma";
import { ALL_THEMES_FREE } from "@/lib/flags";
import { getTemplateById } from "@/lib/landing-templates";
import type { PremiumUnlockableTenant } from "@/lib/landing-templates/access";
import { isTenantPremiumUnlocked } from "@/lib/landing-templates/access";
import type { LandingTemplate, LandingTemplateProductPlan } from "@/lib/landing-templates/types";
import { isProductPlan, shouldUpgradeProductPlan } from "@/lib/template-video-upload-access";
import {
  isTemplateEntitlementExpired,
  templateExpiresAt,
} from "@/lib/template-entitlement-expiry";

export type TenantThemeEntitlement = {
  templateId: string;
  productPlan: LandingTemplateProductPlan | null;
  purchasedAt: Date;
  expiresAt: Date;
  expired: boolean;
  isActive: boolean;
};

function mapEntitlementRow(row: {
  templateId: string;
  productPlan: string | null;
  purchasedAt: Date;
  isActive: boolean;
}): TenantThemeEntitlement {
  const productPlan =
    row.productPlan && isProductPlan(row.productPlan) ? row.productPlan : null;
  const expiresAt = templateExpiresAt(row.purchasedAt);
  return {
    templateId: row.templateId,
    productPlan,
    purchasedAt: row.purchasedAt,
    expiresAt,
    expired: isTemplateEntitlementExpired(row.purchasedAt),
    isActive: row.isActive,
  };
}

export async function getTenantTemplateEntitlement(
  tenantId: string | null | undefined,
  templateId: string,
): Promise<TenantThemeEntitlement | null> {
  if (!tenantId) return null;
  const row = await prisma.tenantTemplateEntitlement.findUnique({
    where: { tenantId_templateId: { tenantId, templateId } },
    select: { templateId: true, productPlan: true, purchasedAt: true, isActive: true },
  });
  if (!row) return null;
  return mapEntitlementRow(row);
}

export async function listTenantTemplateEntitlements(
  tenantId: string,
): Promise<TenantThemeEntitlement[]> {
  const rows = await prisma.tenantTemplateEntitlement.findMany({
    where: { tenantId },
    select: { templateId: true, productPlan: true, purchasedAt: true, isActive: true },
    orderBy: { purchasedAt: "desc" },
  });
  return rows.map(mapEntitlementRow);
}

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

/** Active, non-expired purchased theme the tenant can use right now. */
export async function tenantCanUsePurchasedTemplate(
  tenantId: string | null | undefined,
  templateId: string,
): Promise<boolean> {
  const entitlement = await getTenantTemplateEntitlement(tenantId, templateId);
  return Boolean(entitlement?.isActive && !entitlement.expired);
}

export async function getTenantTemplateEntitlementPlan(
  tenantId: string | null | undefined,
  templateId: string,
): Promise<LandingTemplateProductPlan | null> {
  if (!tenantId) return null;
  const row = await prisma.tenantTemplateEntitlement.findUnique({
    where: { tenantId_templateId: { tenantId, templateId } },
    select: { productPlan: true },
  });
  if (!row?.productPlan || !isProductPlan(row.productPlan)) return null;
  return row.productPlan;
}

export async function listTenantTemplateIds(tenantId: string): Promise<string[]> {
  const rows = await listTenantTemplateEntitlements(tenantId);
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
  return tenantCanUsePurchasedTemplate(tenantId, template.id);
}

export type PublishedThemeBlockReason = "expired" | "inactive" | "not_licensed";

export type PublishedThemeAccess =
  | { allowed: true }
  | { allowed: false; reason: PublishedThemeBlockReason };

/**
 * Whether a tenant's published landing page for `templateId` may be served live.
 * Expired or deactivated purchases always block, even when `ALL_THEMES_FREE` is on.
 */
export async function getPublishedThemeAccess(
  tenantId: string | null | undefined,
  templateId: string | null | undefined,
): Promise<PublishedThemeAccess> {
  if (!tenantId || !templateId) return { allowed: true };

  const entitlement = await getTenantTemplateEntitlement(tenantId, templateId);
  if (entitlement) {
    if (!entitlement.isActive) return { allowed: false, reason: "inactive" };
    if (entitlement.expired) return { allowed: false, reason: "expired" };
    return { allowed: true };
  }

  const template = getTemplateById(templateId);
  if (!template) return { allowed: true };
  if (ALL_THEMES_FREE) return { allowed: true };
  if (template.tier === "free") return { allowed: true };

  const tenant = await prisma.tenant.findUnique({
    where: { id: tenantId },
    select: { premiumThemesUnlocked: true, premiumUnlockedAt: true },
  });
  if (isTenantPremiumUnlocked(tenant)) return { allowed: true };

  return { allowed: false, reason: "not_licensed" };
}

export async function grantTemplateEntitlement(
  tenantId: string,
  templateId: string,
  productPlan?: LandingTemplateProductPlan | null,
  payment?: { method: string; transactionId: string },
): Promise<{ created: boolean; upgraded: boolean; productPlan: LandingTemplateProductPlan | null }> {
  const existing = await prisma.tenantTemplateEntitlement.findUnique({
    where: { tenantId_templateId: { tenantId, templateId } },
    select: { id: true, productPlan: true },
  });

  const normalizedPlan =
    productPlan && isProductPlan(productPlan) ? productPlan : null;

  if (existing) {
    const currentPlan =
      existing.productPlan && isProductPlan(existing.productPlan)
        ? existing.productPlan
        : null;

    if (normalizedPlan && shouldUpgradeProductPlan(currentPlan, normalizedPlan)) {
      await prisma.tenantTemplateEntitlement.update({
        where: { id: existing.id },
        data: {
          productPlan: normalizedPlan,
          ...(payment
            ? {
                paymentMethod: payment.method,
                paymentTrxId: payment.transactionId.trim(),
                paymentUpdatedAt: new Date(),
              }
            : {}),
        },
      });
      return { created: false, upgraded: true, productPlan: normalizedPlan };
    }

    return { created: false, upgraded: false, productPlan: currentPlan };
  }

  await prisma.tenantTemplateEntitlement.create({
    data: {
      tenantId,
      templateId,
      ...(normalizedPlan ? { productPlan: normalizedPlan } : {}),
      ...(payment
        ? {
            paymentMethod: payment.method,
            paymentTrxId: payment.transactionId.trim(),
            paymentUpdatedAt: new Date(),
          }
        : {}),
    },
  });
  return { created: true, upgraded: false, productPlan: normalizedPlan };
}

/** Extend a theme subscription by resetting `purchasedAt` to now. */
export async function renewTemplateEntitlement(
  tenantId: string,
  templateId: string,
  productPlan?: LandingTemplateProductPlan | null,
  payment?: { method: string; transactionId: string },
): Promise<{
  renewed: boolean;
  productPlan: LandingTemplateProductPlan | null;
  purchasedAt: Date;
  expiresAt: Date;
}> {
  const existing = await prisma.tenantTemplateEntitlement.findUnique({
    where: { tenantId_templateId: { tenantId, templateId } },
    select: { id: true, productPlan: true },
  });
  if (!existing) {
    throw new Error("Theme not owned");
  }

  const currentPlan =
    existing.productPlan && isProductPlan(existing.productPlan)
      ? existing.productPlan
      : null;
  const normalizedPlan =
    productPlan && isProductPlan(productPlan) ? productPlan : null;
  const nextPlan =
    normalizedPlan && shouldUpgradeProductPlan(currentPlan, normalizedPlan)
      ? normalizedPlan
      : currentPlan;

  const purchasedAt = new Date();
  await prisma.tenantTemplateEntitlement.update({
    where: { id: existing.id },
    data: {
      purchasedAt,
      isActive: true,
      ...(nextPlan ? { productPlan: nextPlan } : {}),
      ...(payment
        ? {
            paymentMethod: payment.method,
            paymentTrxId: payment.transactionId.trim(),
            paymentUpdatedAt: new Date(),
          }
        : {}),
    },
  });

  return {
    renewed: true,
    productPlan: nextPlan,
    purchasedAt,
    expiresAt: templateExpiresAt(purchasedAt),
  };
}
export async function listAllTenantTemplatePurchases(): Promise<
  Array<{
    id: string;
    tenantId: string;
    tenant: { name: string; slug: string };
    templateId: string;
    productPlan: string | null;
    purchasedAt: Date;
    isActive: boolean;
    paymentMethod: string | null;
    paymentTrxId: string | null;
    paymentUpdatedAt: Date | null;
  }>
> {
  return prisma.tenantTemplateEntitlement.findMany({
    orderBy: { purchasedAt: "desc" },
    select: {
      id: true,
      tenantId: true,
      templateId: true,
      productPlan: true,
      purchasedAt: true,
      isActive: true,
      paymentMethod: true,
      paymentTrxId: true,
      paymentUpdatedAt: true,
      tenant: { select: { name: true, slug: true } },
    },
  });
}

export async function setTenantTemplateEntitlementActive(
  entitlementId: string,
  isActive: boolean,
): Promise<void> {
  await updateTenantTemplateEntitlement(entitlementId, { isActive });
}

export async function updateTenantTemplateEntitlement(
  entitlementId: string,
  data: {
    isActive?: boolean;
    purchasedAt?: Date;
    productPlan?: LandingTemplateProductPlan | null;
  },
): Promise<TenantThemeEntitlement & { id: string }> {
  const updateData: {
    isActive?: boolean;
    purchasedAt?: Date;
    productPlan?: string | null;
  } = {};

  if (data.isActive !== undefined) updateData.isActive = data.isActive;
  if (data.purchasedAt !== undefined) updateData.purchasedAt = data.purchasedAt;
  if (data.productPlan !== undefined) {
    updateData.productPlan =
      data.productPlan && isProductPlan(data.productPlan) ? data.productPlan : null;
  }

  if (Object.keys(updateData).length === 0) {
    throw new Error("No fields to update");
  }

  const row = await prisma.tenantTemplateEntitlement.update({
    where: { id: entitlementId },
    select: { id: true, templateId: true, productPlan: true, purchasedAt: true, isActive: true },
    data: updateData,
  });

  return { id: row.id, ...mapEntitlementRow(row) };
}
