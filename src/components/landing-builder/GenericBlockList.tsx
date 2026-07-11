"use client";

import type { Dispatch, ReactNode, SetStateAction } from "react";
import type { LandingBlock, LandingTheme } from "@/lib/landing-blocks";
import type { CartLine, LandingProduct, LandingSettings } from "@/components/landing/types";
import { HeroBlock } from "./blocks/HeroBlock";
import { FeatureGridBlock } from "./blocks/FeatureGridBlock";
import { ImageTextBlock } from "./blocks/ImageTextBlock";
import { VideoBlock } from "./blocks/VideoBlock";
import { BulletListBlock } from "./blocks/BulletListBlock";
import { UseCasesBlock } from "./blocks/UseCasesBlock";
import { TestimonialsBlock } from "./blocks/TestimonialsBlock";
import { FaqBlock } from "./blocks/FaqBlock";
import { CtaBlock } from "./blocks/CtaBlock";
import { CheckoutBlock } from "./blocks/CheckoutBlock";
import { LogoStripBlock } from "./blocks/LogoStripBlock";
import { MetricsBlock } from "./blocks/MetricsBlock";
import { IntegrationsBlock } from "./blocks/IntegrationsBlock";
import { ComparisonBlock } from "./blocks/ComparisonBlock";
import { ProductPriceBlock } from "./blocks/ProductPriceBlock";
import { PackageGridBlock } from "./blocks/PackageGridBlock";
import { SectionNavBlock } from "./blocks/SectionNavBlock";
import { BlockHighlightWrap, type BlockHighlight } from "./BlockHighlightWrap";

/** Stable in-page anchors for blocks with `sourceKey` (not checkout / section-nav). */
export function wrapLpScrollAnchor(block: LandingBlock, node: ReactNode): ReactNode {
  if (node == null) return null;
  if (block.type === "checkout" || block.type === "section-nav") return node;
  const sk =
    "sourceKey" in block && typeof block.sourceKey === "string" ? block.sourceKey.trim() : "";
  const blockAnchorId = `lp-block-${block.id}`;
  // Always expose a block-id anchor so the section-nav picker can target any
  // section; keep the legacy source-key id when present.
  return (
    <section
      id={sk ? `lp-${sk}` : blockAnchorId}
      className="scroll-mt-24 sm:scroll-mt-28 flex min-h-full flex-1 flex-col"
    >
      {sk ? (
        <span id={blockAnchorId} aria-hidden className="block h-0 scroll-mt-24 sm:scroll-mt-28" />
      ) : null}
      {node}
    </section>
  );
}

export type GenericBlockContext = {
  product: LandingProduct;
  settings: LandingSettings;
  /** Page theme (CSS vars on shell); checkout uses order CTA tokens. */
  theme: LandingTheme;
  landingPageId: string;
  checkoutAnchorId: string | null;
  preview?: boolean;
  previewViewport?: "mobile" | "desktop";
  isDark: boolean;
  cartOpen: boolean;
  setCartOpen: Dispatch<SetStateAction<boolean>>;
  cart: CartLine[];
  setCart: Dispatch<SetStateAction<CartLine[]>>;
  /**
   * Opt-in editor focus-linking. When present, the generic block loop
   * wraps each rendered block with `BlockHighlightWrap` so the admin
   * editor can hover/click-link between the Blocks list and the live
   * preview. Absent on public pages.
   */
  highlight?: BlockHighlight;
};

/**
 * Render a single block using the generic block components. Exposed so
 * bespoke template renderers can delegate to the generic components for
 * block types they don't implement custom styling for (e.g. user-added
 * blocks).
 */
export function renderGenericBlock(block: LandingBlock, ctx: GenericBlockContext): ReactNode {
  let inner: ReactNode;
  switch (block.type) {
    case "hero":
      inner = (
        <div key={block.id} className="min-w-0 w-full" data-maslama-vc="hero">
          <HeroBlock
            block={block}
            checkoutAnchorId={ctx.checkoutAnchorId}
            preview={ctx.preview}
            previewViewport={ctx.previewViewport}
            isDark={ctx.isDark}
            fallbackBannerUrl={ctx.product.images[0] ?? null}
            product={ctx.product}
          />
        </div>
      );
      break;
    case "feature-grid":
      inner = <FeatureGridBlock key={block.id} block={block} />;
      break;
    case "package-grid":
      inner = (
        <div key={block.id} className="min-w-0 w-full" data-maslama-vc="package-grid">
          <PackageGridBlock block={block} product={ctx.product} locale={ctx.theme.defaultLocale ?? "bn"} />
        </div>
      );
      break;
    case "section-nav":
      inner = (
        <SectionNavBlock
          key={block.id}
          block={block}
          checkoutAnchorId={ctx.checkoutAnchorId}
        />
      );
      break;
    case "image-text":
      inner = <ImageTextBlock key={block.id} block={block} />;
      break;
    case "video":
      inner = (
        <div key={block.id} className="min-w-0 w-full" data-maslama-vc="video">
          <VideoBlock block={block} />
        </div>
      );
      break;
    case "bullet-list":
      inner = <BulletListBlock key={block.id} block={block} />;
      break;
    case "usecases":
      inner = <UseCasesBlock key={block.id} block={block} />;
      break;
    case "testimonials":
      inner = <TestimonialsBlock key={block.id} block={block} />;
      break;
    case "faq":
      inner = <FaqBlock key={block.id} block={block} />;
      break;
    case "cta":
      inner = (
        <CtaBlock key={block.id} block={block} checkoutAnchorId={ctx.checkoutAnchorId} product={ctx.product} />
      );
      break;
    case "checkout":
      inner = (
        <CheckoutBlock
          key={block.id}
          block={block}
          product={ctx.product}
          settings={ctx.settings}
          landingPageId={ctx.landingPageId}
          preview={ctx.preview}
          cartOpen={ctx.cartOpen}
          setCartOpen={ctx.setCartOpen}
          cart={ctx.cart}
          setCart={ctx.setCart}
        />
      );
      break;
    case "logo-strip":
      inner = <LogoStripBlock key={block.id} block={block} />;
      break;
    case "metrics":
      inner = <MetricsBlock key={block.id} block={block} />;
      break;
    case "integrations":
      inner = <IntegrationsBlock key={block.id} block={block} />;
      break;
    case "comparison":
      inner = <ComparisonBlock key={block.id} block={block} />;
      break;
    case "product-price":
      inner = (
        <div key={block.id} className="min-w-0 w-full" data-maslama-vc="product-price">
          <ProductPriceBlock block={block} product={ctx.product} />
        </div>
      );
      break;
    default:
      inner = null;
  }
  return wrapLpScrollAnchor(block, inner);
}

/**
 * Default block-loop used by non-bespoke templates and as a fallback
 * inside bespoke renderers for blocks they don't explicitly style.
 */
export function GenericBlockList({
  blocks,
  ctx,
}: {
  blocks: LandingBlock[];
  ctx: GenericBlockContext;
}) {
  return (
    <>
      {blocks.map((block) => (
        <BlockHighlightWrap
          key={block.id}
          blockId={block.id}
          blockType={block.type}
          highlight={ctx.highlight}
          blockLayout={block.blockLayout}
          styles={block.styles}
          hiddenTextFields={block.hiddenTextFields}
        >
          {renderGenericBlock(block, ctx)}
        </BlockHighlightWrap>
      ))}
    </>
  );
}
