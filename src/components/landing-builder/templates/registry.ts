import type { ComponentType, Dispatch, SetStateAction } from "react";
import type { TaalPataliFunnelConfig } from "@/lib/taal-patali-funnel-config";
import type { MaslamasLoittaShopFunnelConfig } from "@/lib/maslamas-loitta-shop-funnel-config";
import type {
  AnnouncementBar,
  LandingBlock,
  LandingTheme,
} from "@/lib/landing-blocks";
import type {
  CartLine,
  LandingProduct,
  LandingSettings,
} from "@/components/landing/types";
import type { BlockHighlight } from "../BlockHighlightWrap";
import { MinimalFastCommerceRenderer } from "./minimal-fast-commerce/MinimalFastCommerceRenderer";
import { FlashDealFunnelRenderer } from "./flash-deal-funnel/FlashDealFunnelRenderer";
import { StoryLedTrustCommerceRenderer } from "./story-led-trust-commerce/StoryLedTrustCommerceRenderer";
import { SpiceMarketRenderer } from "./spice-market/SpiceMarketRenderer";
import { SaasAuroraRenderer } from "./saas-aurora/SaasAuroraRenderer";
import { MaslamaStandardRenderer } from "./maslama-standard/MaslamaStandardRenderer";
import { TaalPataliStepBespokeRenderer } from "./bd-taal-patali-funnel/TaalPataliStepBespokeRenderer";
import { MaslamasLoittaShopStepBespokeRenderer } from "./bd-maslamas-loitta-shop-funnel/MaslamasLoittaShopStepBespokeRenderer";
import { StructuredTrustCommerceRenderer } from "./structured-trust-commerce/StructuredTrustCommerceRenderer";
import { StoryCommerceExperienceRenderer } from "./story-commerce-experience/StoryCommerceExperienceRenderer";
import { ConversionStoryFunnelRenderer } from "./conversion-story-funnel/ConversionStoryFunnelRenderer";
import { LuxuryBrandCommerceRenderer } from "./luxury-brand-commerce/LuxuryBrandCommerceRenderer";
import { BdOrganicCommerceEliteRenderer } from "./bd-organic-commerce-elite/BdOrganicCommerceEliteRenderer";
import { BdFlashSaleConversionProRenderer } from "./bd-flash-sale-conversion-pro/BdFlashSaleConversionProRenderer";
import { BdTrustedBrandStoryCommerceRenderer } from "./bd-trusted-brand-story-commerce/BdTrustedBrandStoryCommerceRenderer";
import { BdVideoSalesFunnelEliteRenderer } from "./bd-video-sales-funnel-elite/BdVideoSalesFunnelEliteRenderer";
import { EducationalBookCommerceRenderer } from "./educational-book-commerce/EducationalBookCommerceRenderer";

/**
 * Props passed to a bespoke template renderer. These mirror what
 * `LandingPageView` already owns so a bespoke renderer can reproduce the
 * full page body (hero, sections, checkout) while the outer view keeps
 * rendering the shared shell: announcement bar, theme CSS variables,
 * and the footer.
 *
 * Cart state is threaded in so that the bespoke renderer — or any
 * generic block it falls back to via `renderGenericBlock` — shares one
 * cart with the rest of the page (sticky order bars, inline checkout).
 */
export type BespokeRendererProps = {
  blocks: LandingBlock[];
  product: LandingProduct;
  settings: LandingSettings;
  landingPageId: string;
  theme: LandingTheme;
  announcementBar: AnnouncementBar | null;
  preview?: boolean;
  previewViewport?: "mobile" | "desktop";
  checkoutAnchorId: string | null;
  isDark: boolean;
  /**
   * Active page copy locale (from `LandingPage.locale`), not only the
   * theme default. Lets bespoke layouts pick `--lp-leading-*` and hero
   * density without guessing from `theme.defaultLocale`.
   */
  locale?: "en" | "bn";
  cartOpen: boolean;
  setCartOpen: Dispatch<SetStateAction<boolean>>;
  cart: CartLine[];
  setCart: Dispatch<SetStateAction<CartLine[]>>;
  /**
   * Opt-in editor focus-linking. When present, the renderer should
   * wrap each rendered block with `BlockHighlightWrap` so hover/click
   * in the preview mirrors into the admin Blocks list and vice versa.
   */
  highlight?: BlockHighlight;
  /**
   * Parsed `LandingPage.funnelConfig` for bespoke step funnels
   * (`bd-taal-patali-funnel`, `bd-maslamas-loitta-shop-funnel`, …).
   */
  funnelConfig?: TaalPataliFunnelConfig | MaslamasLoittaShopFunnelConfig | null;
  /**
   * When the landing editor focuses a funnel settings section, the bespoke
   * preview highlights the matching region (bespoke step funnels).
   */
  funnelEditorSection?: string | null;
};

export type BespokeRenderer = ComponentType<BespokeRendererProps>;

/**
 * Registry of bespoke template renderers, keyed by `LandingPage.templateId`.
 *
 * When a page's `templateId` resolves to an entry here, `LandingPageView`
 * delegates the page body to that renderer instead of the generic block
 * loop. Pages with no `templateId` (or whose template isn't registered)
 * keep rendering via the generic loop, unchanged.
 *
 * Keep this object a plain record so additional bespoke templates can be
 * registered by importing them in this module without any other wiring.
 */
export const bespokeRenderers: Record<string, BespokeRenderer> = {
  "bd-flash-sale-conversion-pro": BdFlashSaleConversionProRenderer,
  "bd-trusted-brand-story-commerce": BdTrustedBrandStoryCommerceRenderer,
  "bd-video-sales-funnel-elite": BdVideoSalesFunnelEliteRenderer,
  "bd-organic-commerce-elite": BdOrganicCommerceEliteRenderer,
  "minimal-fast-commerce": MinimalFastCommerceRenderer,
  "flash-deal-funnel": FlashDealFunnelRenderer,
  "story-led-trust-commerce": StoryLedTrustCommerceRenderer,
  "structured-trust-commerce": StructuredTrustCommerceRenderer,
  "story-commerce-experience": StoryCommerceExperienceRenderer,
  "conversion-story-funnel": ConversionStoryFunnelRenderer,
  "luxury-brand-commerce": LuxuryBrandCommerceRenderer,
  "food-spice-market": SpiceMarketRenderer,
  "saas-aurora-product-led": SaasAuroraRenderer,
  "food-maslama-standard": MaslamaStandardRenderer,
  "bd-taal-patali-funnel": TaalPataliStepBespokeRenderer,
  "bd-maslamas-loitta-shop-funnel": MaslamasLoittaShopStepBespokeRenderer,
  "educational-book-commerce": EducationalBookCommerceRenderer,
};

/**
 * Templates that ship their own full chrome (header/footer). The shared
 * `LandingPageView` shell skips the default top strip + footer for these.
 */
export const FULL_BLEED_BESPOKE_TEMPLATE_IDS = new Set<string>([
  "bd-taal-patali-funnel",
  "bd-maslamas-loitta-shop-funnel",
]);

export function getBespokeRenderer(
  templateId: string | null | undefined,
): BespokeRenderer | null {
  if (!templateId) return null;
  return bespokeRenderers[templateId] ?? null;
}
