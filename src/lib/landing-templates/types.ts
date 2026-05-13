import type { LandingBlock, LandingTheme } from "@/lib/landing-blocks";
import type { CommerceCategorySkinSummary } from "@/lib/landing-category-skins";

/**
 * Tier gates whether a tenant must unlock premium themes before using it.
 * - `"free"`: always available.
 * - `"premium"`: gated by `Tenant.premiumThemesUnlocked` (or the global
 *   `ALL_THEMES_FREE` override during rollout).
 */
export type LandingTemplateTier = "free" | "premium";

/**
 * Commercial plan line for the admin "templates by plan" view (Regular /
 * Standard / Premium). Optional on each catalog entry — when omitted,
 * `getTemplateProductPlan` in `product-plan.ts` resolves from the registry.
 */
export type LandingTemplateProductPlan = "regular" | "standard" | "premium";

/**
 * Layout / product-line bucket for the admin gallery (not industry vertical).
 * - `funnel-offer` … `bd-dtc-sectioned`: premium archetypes (one line per sample family).
 * - `bd-funnel-step`: long-scroll BD step funnels (bespoke renderer, not block-driven body).
 * - `classic-gallery`: legacy theme presets (same layout family, different skins) — tier stays free.
 * Keep this union in sync with `CATEGORY_CHIPS` in `TemplateGallery.tsx`.
 */
export type LandingTemplateCategory =
  | "funnel-offer"
  | "store-campaign"
  | "story-faq"
  | "bd-dtc-sectioned"
  | "bd-funnel-step"
  | "classic-gallery";

/**
 * Locale code for a template's copy. Templates ship both English (`"en"`)
 * and Bangla (`"bn"`) blocksets; the tenant picks one when creating the
 * landing page, and can swap later via the translate endpoint.
 */
export type LandingLocale = "en" | "bn";

/**
 * A full landing-page preset: theme (colors/bgStyle) + preset blocks
 * (typically hero + features + FAQ + CTA copy). Templates live in code,
 * not in the database — the only DB trace is `LandingPage.templateId`.
 *
 * When a tenant picks a template, the server copies `theme` and the
 * locale-specific blocks into the new page row (after regenerating block
 * ids) and stores the template's `id` as a soft reference.
 *
 * Block copy is bilingual: `blocksByLocale` holds one array per
 * supported locale, and `defaultLocale` picks the one the gallery
 * previews and applies by default.
 */
export type LandingTemplate = {
  /** Stable, URL-safe slug. Used as the soft DB reference. */
  id: string;
  /** Human-readable name shown on cards in the gallery (English only). */
  name: string;
  /** One-line pitch under the name on cards (English only). */
  description: string;
  tier: LandingTemplateTier;
  /**
   * Optional override for which plan row (Regular / Standard / Premium)
   * this template appears under on `/admin/landing-templates/by-plan`.
   */
  productPlan?: LandingTemplateProductPlan;
  category: LandingTemplateCategory;
  /**
   * Public URL for a thumbnail/preview (served from `/public`). The
   * registry points at files under `/templates/<id>.svg` seeded alongside
   * this module.
   */
  previewImage: string;
  /** Preset theme copied onto the new landing page. */
  theme: LandingTheme;
  /**
   * Per-locale block presets. Each entry's blocks are copied onto the new
   * landing page (ids regenerated at copy time) when its locale is selected.
   * Each block should carry a stable `sourceKey` so the translate endpoint
   * can pair a page's block with its counterpart in the other locale.
   */
  blocksByLocale: Record<LandingLocale, LandingBlock[]>;
  /**
   * Locale applied when a tenant picks this template without specifying
   * one (e.g. a BD-food template defaults to `"bn"`, a fashion template
   * defaults to `"en"`).
   */
  defaultLocale: LandingLocale;
};

/**
 * Catalog entry as returned by `GET /api/landing-templates`. Omits the
 * heavy `blocks` payload (fetched server-side when applying), but ships
 * the lightweight `theme` so the admin UI can render color swatches and
 * offer instant theme-apply without a second round-trip per template.
 */
export type LandingTemplateSummary = {
  id: string;
  name: string;
  description: string;
  /** Catalog tier from code registry (unchanged by overrides). */
  tier: LandingTemplateTier;
  /** Tier after platform + tenant template plan overrides (used for locking). */
  effectiveTier: LandingTemplateTier;
  /** Regular / Standard / Premium — catalog packaging row for admins. */
  productPlan: LandingTemplateProductPlan;
  category: LandingTemplateCategory;
  previewImage: string;
  /** True when this tenant cannot apply the template without unlocking. */
  locked: boolean;
  /** Locale preselected in the "new landing page" form. */
  defaultLocale: LandingLocale;
  /**
   * The template's preset theme (primary/accent colors, bgStyle, font).
   * Exposed so admins can preview the look by applying it to their
   * existing blocks without copying the template's block presets.
   */
  theme: LandingTheme;
  /**
   * Curated brand palettes for R1 / R2 / R3 — empty for other templates.
   */
  themeVariants: ThemeVariantSummary[];
  /**
   * Curated commerce vertical skins for R1 / R2 / R3 — same layout, category atmosphere.
   */
  commerceCategorySkins: CommerceCategorySkinSummary[];
};

export type ThemeVariantSummary = {
  id: string;
  label: string;
  labelBn: string;
  mood: string;
};
