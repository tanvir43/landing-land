import { NextResponse } from "next/server";

import { requireTenantScopedAdmin } from "@/lib/api-helpers";
import { ALL_TEMPLATES, getTemplateProductPlan } from "@/lib/landing-templates";
import { listTenantTemplateIds } from "@/lib/template-entitlements";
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

  const [ownedIds, settings] = await Promise.all([
    listTenantTemplateIds(tenantId),
    getOrCreateSiteSettings(),
  ]);

  const pricingRaw = (settings as { templatePricing?: unknown }).templatePricing;
  const { overrides, planDefaults } = splitTemplatePricingStorage(pricingRaw);
  const planOverrides = parseTemplateProductPlanOverrides(
    (settings as { templateProductPlanOverrides?: unknown }).templateProductPlanOverrides,
  );

  const ownedSet = new Set(ownedIds);
  const templates = ALL_TEMPLATES.filter((t) => ownedSet.has(t.id)).map((t) => {
    const plan = resolveCatalogTemplatePlan(t, planOverrides);
    const priceEntry = resolveTemplateCatalogPrice(t.id, plan, overrides, planDefaults);
    return {
      id: t.id,
      name: t.name,
      description: t.description,
      plan,
      defaultPlan: getTemplateProductPlan(t),
      previewHref: `/templates/${encodeURIComponent(t.id)}/preview`,
      price: priceEntry?.price ?? null,
      compareAtPrice: priceEntry?.compareAtPrice ?? null,
    };
  });

  return NextResponse.json({ templates });
}
