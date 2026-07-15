import { ALL_TEMPLATES, getTemplateProductPlan } from "@/lib/landing-templates";
import { getOrCreateSiteSettings } from "@/lib/settings";
import {
  resolveTemplateCatalogPrice,
  splitTemplatePricingStorage,
} from "@/lib/template-pricing";
import {
  parseTemplateProductPlanOverrides,
  resolveCatalogTemplatePlan,
} from "@/lib/template-product-plan-overrides";
import type { CatalogItem } from "@/components/templates/TemplateCatalog";
import { templateHasFullInlineEditor } from "@/lib/template-inline-editor";

/** Public marketing catalog: plans, prices, and preview links for every template. */
export async function getPublicTemplateCatalogItems(options?: {
  isSuperAdmin?: boolean;
}): Promise<CatalogItem[]> {
  const isSuperAdmin = Boolean(options?.isSuperAdmin);
  const settings = await getOrCreateSiteSettings();
  const pricingRaw = (settings as { templatePricing?: unknown }).templatePricing;
  const { overrides: pricingOverrides, planDefaults } = splitTemplatePricingStorage(pricingRaw);
  const planOverrides = parseTemplateProductPlanOverrides(
    (settings as { templateProductPlanOverrides?: unknown }).templateProductPlanOverrides,
  );

  return ALL_TEMPLATES.map((t) => {
    const plan = resolveCatalogTemplatePlan(t, planOverrides);
    const priceEntry = resolveTemplateCatalogPrice(t.id, plan, pricingOverrides, planDefaults);
    return {
      id: t.id,
      name: t.name,
      description: t.description,
      plan,
      defaultPlan: getTemplateProductPlan(t),
      previewHref: `/templates/${encodeURIComponent(t.id)}/preview`,
      catalogHref: isSuperAdmin
        ? `/admin/templates/${encodeURIComponent(t.id)}/pricing`
        : undefined,
      price: priceEntry?.price ?? null,
      compareAtPrice: priceEntry?.compareAtPrice ?? null,
      ...(isSuperAdmin ? { hasFullInlineEditor: templateHasFullInlineEditor(t.id) } : {}),
    };
  });
}
