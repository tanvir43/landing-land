import type { LandingTemplate, LandingTemplateProductPlan } from "./types";

/**
 * Commercial / packaging line for the admin "templates by plan" catalog.
 * Independent of `LandingTemplate.tier` (free vs premium unlock).
 *
 * Display order on the plan-catalog admin page.
 */
export const LANDING_TEMPLATE_PRODUCT_PLAN_ORDER: readonly LandingTemplateProductPlan[] = [
  "regular",
  "standard",
  "premium",
] as const;

const LABELS: Record<LandingTemplateProductPlan, { en: string; bn: string }> = {
  regular: { en: "Regular", bn: "রেগুলার" },
  standard: { en: "Standard", bn: "স্ট্যান্ডার্ড" },
  premium: { en: "Premium", bn: "প্রিমিয়াম" },
};

export function landingTemplateProductPlanLabel(
  plan: LandingTemplateProductPlan,
  locale: "en" | "bn",
): string {
  return LABELS[plan][locale];
}

/**
 * Which plan row each built-in template belongs to in the catalog UI.
 * When adding a new template id, append it here so the plan page stays complete.
 */
export const TEMPLATE_PRODUCT_PLAN_BY_ID: Readonly<Record<string, LandingTemplateProductPlan>> =
  Object.freeze({
    /** Regular line: fast / starter presets we ship with the Regular story */
    "minimal-fast-commerce": "regular",
    "flash-deal-funnel": "regular",
    "story-led-trust-commerce": "regular",
    "minimal-mono": "regular",
    "generic-aurora": "regular",
    "kids-brain-development": "regular",
    /** Standard line: solid defaults + BD funnels + campaign skins */
    "bd-taal-patali-funnel": "standard",
    "bd-maslamas-loitta-shop-funnel": "standard",
    "bd-food-emerald": "standard",
    "fashion-noir": "standard",
    "beauty-blush": "standard",
    "services-azure": "standard",
    "electronics-neon": "standard",
    "food-spice-market": "standard",
    "beauty-glow-pearl": "standard",
    "saas-aurora-product-led": "standard",
    "structured-trust-commerce": "standard",
    "story-commerce-experience": "standard",
    "conversion-story-funnel": "standard",
    /** Premium line: archetypes + flagship presets */
    "bd-video-sales-funnel-elite": "premium",
    "bd-flash-sale-conversion-pro": "premium",
    "bd-trusted-brand-story-commerce": "premium",
    "bd-organic-commerce-elite": "premium",
    "luxury-brand-commerce": "premium",
    "food-maslama-standard": "premium",
    "archetype-funnel-offer": "premium",
    "archetype-store-campaign": "premium",
    "archetype-story-faq": "premium",
    "fashion-luxe-gold": "premium",
  });

export function getTemplateProductPlan(template: LandingTemplate): LandingTemplateProductPlan {
  if (template.productPlan) return template.productPlan;
  const mapped = TEMPLATE_PRODUCT_PLAN_BY_ID[template.id];
  if (mapped) return mapped;
  if (template.tier === "premium") return "premium";
  return "standard";
}
