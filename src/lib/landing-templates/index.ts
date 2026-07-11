import type { LandingBlock } from "@/lib/landing-blocks";
import {
  canUseTemplate,
  type PremiumUnlockableTenant,
  type TemplateGateContext,
} from "./access";
import { resolveTemplateAccess } from "@/lib/template-access-plan";
import bdTrustedBrandStoryCommerce from "./catalog/bd-trusted-brand-story-commerce";
import bdVideoSalesFunnelElite from "./catalog/bd-video-sales-funnel-elite";
import bdFlashSaleConversionPro from "./catalog/bd-flash-sale-conversion-pro";
import bdFoodEmerald from "./catalog/bd-food-emerald";
import bdOrganicCommerceElite from "./catalog/bd-organic-commerce-elite";
import beautyBlush from "./catalog/beauty-blush";
import beautyGlowPearl from "./catalog/beauty-glow-pearl";
import electronicsNeon from "./catalog/electronics-neon";
import fashionLuxeGold from "./catalog/fashion-luxe-gold";
import fashionNoir from "./catalog/fashion-noir";
import foodSpiceMarket from "./catalog/food-spice-market";
import genericAurora from "./catalog/generic-aurora";
import foodMaslamaStandard from "./catalog/food-maslama-standard";
import bdTaalPataliFunnel from "./catalog/bd-taal-patali-funnel";
import bdMaslamasLoittaShopFunnel from "./catalog/bd-maslamas-loitta-shop-funnel";
import archetypeFunnelOffer from "./catalog/archetype-funnel-offer";
import archetypeStoreCampaign from "./catalog/archetype-store-campaign";
import archetypeStoryFaq from "./catalog/archetype-story-faq";
import minimalFastCommerce from "./catalog/minimal-fast-commerce";
import flashDealFunnel from "./catalog/flash-deal-funnel";
import storyLedTrustCommerce from "./catalog/story-led-trust-commerce";
import structuredTrustCommerce from "./catalog/structured-trust-commerce";
import storyCommerceExperience from "./catalog/story-commerce-experience";
import conversionStoryFunnel from "./catalog/conversion-story-funnel";
import luxuryBrandCommerce from "./catalog/luxury-brand-commerce";
import minimalMono from "./catalog/minimal-mono";
import servicesAzure from "./catalog/services-azure";
import saasAuroraProductLed from "./catalog/saas-aurora-product-led";
import educationalBookCommerce from "./catalog/educational-book-commerce";
import kidsBrainDevelopment from "./catalog/kids-brain-development";
import { defaultCheckoutBlockForLocale } from "./default-checkout";
import type {
  LandingLocale,
  LandingTemplate,
  LandingTemplateCategory,
  LandingTemplateSummary,
  LandingTemplateTier,
} from "./types";
import { getTemplateProductPlan } from "./product-plan";
import { themeVariantSummariesForApi } from "@/lib/landing-theme-variants";
import { commerceCategorySkinsForTemplate } from "@/lib/landing-category-skins";

export { defaultCheckoutBlockForLocale };

/**
 * Full, append-only catalog of built-in landing-page templates. Order matters
 * — this is also the order the gallery renders. Put newer / promoted
 * templates at the top and never reorder existing ids (they're referenced
 * from the database via `LandingPage.templateId`).
 */
export const ALL_TEMPLATES: readonly LandingTemplate[] = [
  kidsBrainDevelopment,
  educationalBookCommerce,
  bdVideoSalesFunnelElite,
  bdTrustedBrandStoryCommerce,
  bdFlashSaleConversionPro,
  bdOrganicCommerceElite,
  luxuryBrandCommerce,
  minimalFastCommerce,
  flashDealFunnel,
  storyLedTrustCommerce,
  structuredTrustCommerce,
  storyCommerceExperience,
  conversionStoryFunnel,
  bdTaalPataliFunnel,
  bdMaslamasLoittaShopFunnel,
  foodMaslamaStandard,
  archetypeFunnelOffer,
  archetypeStoreCampaign,
  archetypeStoryFaq,
  saasAuroraProductLed,
  minimalMono,
  bdFoodEmerald,
  fashionNoir,
  beautyBlush,
  servicesAzure,
  electronicsNeon,
  foodSpiceMarket,
  fashionLuxeGold,
  beautyGlowPearl,
  genericAurora,
] as const;

/**
 * Index for O(1) template lookups. Exposed so API routes and tests can
 * resolve a templateId without scanning `ALL_TEMPLATES`.
 */
const TEMPLATES_BY_ID: Readonly<Record<string, LandingTemplate>> = Object.freeze(
  Object.fromEntries(ALL_TEMPLATES.map((t) => [t.id, t])),
);

/** Returns the template matching `id`, or `undefined` if none exists. */
export function getTemplateById(id: string): LandingTemplate | undefined {
  if (!id) return undefined;
  return TEMPLATES_BY_ID[id];
}

/** Returns templates in a given category, preserving registry order. */
export function getTemplatesByCategory(
  category: LandingTemplateCategory,
): LandingTemplate[] {
  return ALL_TEMPLATES.filter((t) => t.category === category);
}

/** Returns templates of a given tier, preserving registry order. */
export function getTemplatesByTier(tier: LandingTemplateTier): LandingTemplate[] {
  return ALL_TEMPLATES.filter((t) => t.tier === tier);
}

/**
 * Produce the public summary list for a tenant (used by
 * `GET /api/landing-templates`). Attaches the `locked` flag per template
 * based on the tenant's unlock state. Templates marked `hidden` for this
 * tenant are omitted entirely.
 */
export function getCatalogForTenant(
  tenant: PremiumUnlockableTenant | null | undefined,
  gate?: TemplateGateContext | null,
): LandingTemplateSummary[] {
  const list: LandingTemplateSummary[] = [];
  for (const t of ALL_TEMPLATES) {
    const resolved = gate
      ? resolveTemplateAccess(t, gate.tenantPlan, gate.tenantOverrides, gate.platformOverrides)
      : { hidden: false as const, effectiveTier: t.tier };
    if (resolved.hidden) continue;
    list.push({
      id: t.id,
      name: t.name,
      description: t.description,
      tier: t.tier,
      effectiveTier: resolved.effectiveTier,
      productPlan: getTemplateProductPlan(t),
      category: t.category,
      previewImage: t.previewImage,
      locked: !canUseTemplate(tenant, t, gate),
      defaultLocale: t.defaultLocale,
      theme: t.theme,
      themeVariants: themeVariantSummariesForApi(t.id),
      commerceCategorySkins: commerceCategorySkinsForTemplate(t.id),
    });
  }
  return list;
}

/** Cheap unique-id generator used when copying a template's blocks. */
function randomBlockId(): string {
  return `blk_${Math.random().toString(36).slice(2, 11)}`;
}

/**
 * Return a deep-enough copy of a template's `locale` blocks with fresh ids,
 * ready to persist as `LandingPage.blocks`. We clone each block object so
 * editing the new page never mutates the registry literal.
 *
 * Each cloned block inherits the source block's `sourceKey` (via spread) so
 * the translate endpoint can later pair it up with its counterpart in the
 * other-locale blockset. Block `id`s are regenerated; `sourceKey`s are
 * preserved verbatim.
 *
 * If the requested `locale` has no blockset in this template (shouldn't
 * happen for in-registry templates, but keeps this robust), we fall back
 * to the template's `defaultLocale`. Nested arrays
 * (e.g. `feature-grid.items`) are mapped element-by-element so nested
 * objects are fresh too — this matters because the registry values are
 * frozen-by-convention (module-level constants).
 */
export function cloneTemplateBlocks(
  template: LandingTemplate,
  locale: LandingLocale,
): LandingBlock[] {
  const source =
    template.blocksByLocale[locale] ??
    template.blocksByLocale[template.defaultLocale] ??
    [];
  const cloned = source.map((b): LandingBlock => {
    const nextId = randomBlockId();
    switch (b.type) {
      case "hero":
        return { ...b, id: nextId };
      case "feature-grid":
        return { ...b, id: nextId, items: b.items.map((it) => ({ ...it })) };
      case "package-grid":
        return { ...b, id: nextId, items: b.items.map((it) => ({ ...it })) };
      case "section-nav":
        return { ...b, id: nextId, items: b.items.map((it) => ({ ...it })) };
      case "image-text":
        return {
          ...b,
          id: nextId,
          ...("items" in b && b.items ? { items: b.items.map((it) => ({ ...it })) } : {}),
        };
      case "video":
        return { ...b, id: nextId };
      case "bullet-list":
        return { ...b, id: nextId, items: [...b.items] };
      case "usecases":
        return { ...b, id: nextId, items: b.items.map((it) => ({ ...it })) };
      case "testimonials":
        return { ...b, id: nextId, items: b.items.map((it) => ({ ...it })) };
      case "faq":
        return { ...b, id: nextId, items: b.items.map((it) => ({ ...it })) };
      case "cta":
        return { ...b, id: nextId };
      case "checkout":
        return { ...b, id: nextId };
      case "logo-strip":
        return { ...b, id: nextId, items: b.items.map((it) => ({ ...it })) };
      case "metrics":
        return { ...b, id: nextId, items: b.items.map((it) => ({ ...it })) };
      case "integrations":
        return {
          ...b,
          id: nextId,
          ...(b.categories ? { categories: [...b.categories] } : {}),
          items: b.items.map((it) => ({ ...it })),
        };
      case "comparison":
        return {
          ...b,
          id: nextId,
          columns: b.columns.map((c) => ({ ...c })),
          rows: b.rows.map((r) => ({ ...r, values: [...r.values] })),
        };
      case "product-price":
        return { ...b, id: nextId };
    }
  });

  if (cloned.some((b) => b.type === "checkout")) {
    return cloned;
  }

  const checkout = defaultCheckoutBlockForLocale(locale);
  return [...cloned, { ...checkout, id: randomBlockId() }];
}

export type {
  LandingLocale,
  LandingTemplate,
  LandingTemplateCategory,
  LandingTemplateProductPlan,
  LandingTemplateSummary,
  LandingTemplateTier,
  ThemeVariantSummary,
} from "./types";
export {
  getTemplateProductPlan,
  LANDING_TEMPLATE_PRODUCT_PLAN_ORDER,
  landingTemplateProductPlanLabel,
} from "./product-plan";
export {
  assertCanUseTemplate,
  canUseTemplate,
  isTenantPremiumUnlocked,
} from "./access";
export type { AssertTemplateResult, PremiumUnlockableTenant, TemplateGateContext } from "./access";
