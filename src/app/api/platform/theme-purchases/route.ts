import { NextResponse } from "next/server";

import { requireSuperAdmin } from "@/lib/api-helpers";
import { ALL_TEMPLATES } from "@/lib/landing-templates";
import { getTemplateProductPlan } from "@/lib/landing-templates";
import type { LandingTemplateProductPlan } from "@/lib/landing-templates/types";
import { getOrCreateSiteSettings } from "@/lib/settings";
import { isTemplateEntitlementExpired, templateExpiresAt } from "@/lib/template-entitlement-expiry";
import { listAllTenantTemplatePurchases } from "@/lib/template-entitlements";
import { isProductPlan } from "@/lib/template-video-upload-access";
import {
  resolveTemplateCatalogPrice,
  splitTemplatePricingStorage,
} from "@/lib/template-pricing";
import {
  parseTemplateProductPlanOverrides,
  resolveCatalogTemplatePlan,
} from "@/lib/template-product-plan-overrides";

export const dynamic = "force-dynamic";

export async function GET() {
  const { session, response } = await requireSuperAdmin();
  if (!session) return response;

  try {
    const [rows, settings] = await Promise.all([
      listAllTenantTemplatePurchases(),
      getOrCreateSiteSettings(),
    ]);

    const templateById = new Map(ALL_TEMPLATES.map((t) => [t.id, t]));
    const pricingRaw = (settings as { templatePricing?: unknown }).templatePricing;
    const { overrides, planDefaults } = splitTemplatePricingStorage(pricingRaw);
    const planOverrides = parseTemplateProductPlanOverrides(
      (settings as { templateProductPlanOverrides?: unknown }).templateProductPlanOverrides,
    );

    const purchases = rows.map((row) => {
      const template = templateById.get(row.templateId);
      const catalogPlan = template
        ? resolveCatalogTemplatePlan(template, planOverrides)
        : null;
      const productPlan: LandingTemplateProductPlan | null =
        row.productPlan && isProductPlan(row.productPlan) ? row.productPlan : null;
      const pricePlan = productPlan ?? catalogPlan;
      const priceEntry = resolveTemplateCatalogPrice(
        row.templateId,
        pricePlan,
        overrides,
        planDefaults,
      );
      const expiresAt = templateExpiresAt(row.purchasedAt);

      return {
        id: row.id,
        tenantId: row.tenantId,
        tenantName: row.tenant.name,
        tenantSlug: row.tenant.slug,
        templateId: row.templateId,
        templateName: template?.name ?? row.templateId,
        previewImage: template?.previewImage ?? null,
        previewHref: `/templates/${encodeURIComponent(row.templateId)}/preview`,
        productPlan,
        defaultPlan: template ? getTemplateProductPlan(template) : null,
        catalogPlan,
        price: priceEntry?.price ?? null,
        compareAtPrice: priceEntry?.compareAtPrice ?? null,
        purchasedAt: row.purchasedAt.toISOString(),
        expiresAt: expiresAt.toISOString(),
        expired: isTemplateEntitlementExpired(row.purchasedAt),
        isActive: row.isActive,
        paymentMethod: row.paymentMethod,
        paymentTrxId: row.paymentTrxId,
        paymentUpdatedAt: row.paymentUpdatedAt?.toISOString() ?? null,
      };
    });

    return NextResponse.json({ purchases });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: "Failed to load theme purchases" }, { status: 500 });
  }
}
