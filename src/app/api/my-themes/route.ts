import { NextResponse } from "next/server";

import { requireTenantScopedAdmin } from "@/lib/api-helpers";
import { ALL_TEMPLATES, getTemplateProductPlan } from "@/lib/landing-templates";
import type { LandingTemplateProductPlan } from "@/lib/landing-templates/types";
import { listTenantTemplateEntitlements } from "@/lib/template-entitlements";
import { getOrCreateSiteSettings } from "@/lib/settings";
import {
  resolveTemplateCatalogPrice,
  splitTemplatePricingStorage,
} from "@/lib/template-pricing";
import {
  parseTemplateProductPlanOverrides,
  resolveCatalogTemplatePlan,
} from "@/lib/template-product-plan-overrides";

export const dynamic = "force-dynamic";

/**
 * GET /api/my-themes
 * Lists templates the active tenant has purchased/unlocked.
 */
export async function GET() {
  const { tenantId, response } = await requireTenantScopedAdmin();
  if (!tenantId) return response!;

  const [entitlements, settings] = await Promise.all([
    listTenantTemplateEntitlements(tenantId),
    getOrCreateSiteSettings(),
  ]);

  const pricingRaw = (settings as { templatePricing?: unknown }).templatePricing;
  const { overrides, planDefaults } = splitTemplatePricingStorage(pricingRaw);
  const planOverrides = parseTemplateProductPlanOverrides(
    (settings as { templateProductPlanOverrides?: unknown }).templateProductPlanOverrides,
  );

  const entitlementByTemplateId = new Map(entitlements.map((e) => [e.templateId, e]));
  const ownedSet = new Set(entitlements.map((e) => e.templateId));
  const templates = ALL_TEMPLATES.filter((t) => ownedSet.has(t.id)).map((t) => {
    const entitlement = entitlementByTemplateId.get(t.id);
    const plan = resolveCatalogTemplatePlan(t, planOverrides);
    const renewPlan: LandingTemplateProductPlan | null =
      entitlement?.productPlan ?? plan;
    const priceEntry = resolveTemplateCatalogPrice(
      t.id,
      renewPlan ?? plan,
      overrides,
      planDefaults,
    );
    return {
      id: t.id,
      name: t.name,
      description: t.description,
      plan,
      entitlementPlan: entitlement?.productPlan ?? null,
      defaultPlan: getTemplateProductPlan(t),
      previewHref: `/templates/${encodeURIComponent(t.id)}/preview`,
      price: priceEntry?.price ?? null,
      compareAtPrice: priceEntry?.compareAtPrice ?? null,
      expired: entitlement?.expired ?? false,
      isActive: entitlement?.isActive ?? true,
      purchasedAt: entitlement?.purchasedAt.toISOString() ?? null,
      expiresAt: entitlement?.expiresAt.toISOString() ?? null,
    };
  });

  return NextResponse.json({ templates });
}
