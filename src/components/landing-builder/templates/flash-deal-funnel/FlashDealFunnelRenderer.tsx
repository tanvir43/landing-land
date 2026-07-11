"use client";

import type { ReactNode } from "react";
import type { BespokeRendererProps } from "../registry";
import type { LandingBlock } from "@/lib/landing-blocks";
import {
  renderGenericBlock,
  wrapLpScrollAnchor,
  type GenericBlockContext,
} from "../../GenericBlockList";
import { BlockHighlightWrap } from "../../BlockHighlightWrap";
import { FdfSectionShell, type FdfSectionVariant } from "./FdfSectionShell";
import { FdfPromoHero } from "./FdfPromoHero";
import { FdfUrgencyStrip } from "./FdfUrgencyStrip";
import { FdfOfferCompare } from "./FdfOfferCompare";
import { FdfBundleShowcase } from "./FdfBundleShowcase";
import { FdfSocialProof } from "./FdfSocialProof";
import { FdfProblemSolution } from "./FdfProblemSolution";
import { FdfOfferLadder } from "./FdfOfferLadder";
import { FdfTrustClose } from "./FdfTrustClose";
import { FdfCheckoutSection } from "./FdfCheckoutSection";
import { FdfLastPushCta } from "./FdfLastPushCta";
import { FlashDealStickyRail } from "./FlashDealStickyRail";

function wrapSurface(variant: FdfSectionVariant, node: ReactNode): ReactNode {
  return <FdfSectionShell variant={variant}>{node}</FdfSectionShell>;
}

/**
 * Flash Deal Funnel — conversion-heavy promo layout distinct from Minimal Fast Commerce.
 */
export function FlashDealFunnelRenderer({
  blocks,
  product,
  settings,
  landingPageId,
  theme,
  preview,
  previewViewport,
  checkoutAnchorId,
  locale: pageLocaleProp,
  cartOpen,
  setCartOpen,
  cart,
  setCart,
  highlight,
}: BespokeRendererProps) {
  const ctx: GenericBlockContext = {
    product,
    settings,
    theme,
    landingPageId,
    checkoutAnchorId,
    preview,
    previewViewport,
    isDark: theme.bgStyle === "dark",
    cartOpen,
    setCartOpen,
    cart,
    setCart,
    highlight,
  };

  const locale = pageLocaleProp ?? theme.defaultLocale ?? "en";
  const hasBundles = blocks.some((b) => b.type === "package-grid" && b.sourceKey === "bundles");

  const rendered = blocks.map((block) => {
    const sk = block.sourceKey;
    let inner: ReactNode = null;
    let usedSurface = false;

    if (block.type === "hero" && sk === "hero") {
      inner = (
        <FdfPromoHero
          block={block}
          checkoutAnchorId={checkoutAnchorId}
          locale={locale}
          hasBundles={hasBundles}
          previewViewport={previewViewport}
        />
      );
    } else if (block.type === "metrics" && sk === "urgency-strip") {
      inner = <FdfUrgencyStrip block={block} />;
    } else if (block.type === "comparison" && sk === "offer-compare") {
      usedSurface = true;
      inner = wrapSurface("base", <FdfOfferCompare block={block} locale={locale} />);
    } else if (block.type === "package-grid" && sk === "bundles") {
      usedSurface = true;
      inner = wrapSurface("inset", <FdfBundleShowcase block={block} locale={locale} />);
    } else if (block.type === "testimonials" && sk === "social-proof") {
      usedSurface = true;
      inner = wrapSurface(
        "proof",
        <FdfSocialProof block={block} locale={locale} previewViewport={previewViewport} />,
      );
    } else if (block.type === "image-text" && "body" in block && sk === "problem-solution") {
      usedSurface = true;
      inner = wrapSurface("warm", <FdfProblemSolution block={block} locale={locale} />);
    } else if (block.type === "usecases" && sk === "offer-ladder") {
      usedSurface = true;
      inner = wrapSurface("base", <FdfOfferLadder block={block} />);
    } else if (block.type === "metrics" && sk === "trust-close") {
      usedSurface = true;
      inner = wrapSurface("inset", <FdfTrustClose block={block} />);
    } else if (block.type === "checkout" && sk === "checkout") {
      usedSurface = true;
      inner = wrapSurface(
        "base",
        <FdfCheckoutSection
          block={block}
          product={product}
          settings={settings}
          landingPageId={landingPageId}
          preview={preview}
          cartOpen={cartOpen}
          setCartOpen={setCartOpen}
          cart={cart}
          setCart={setCart}
          locale={locale}
        />,
      );
    } else if (block.type === "cta" && sk === "last-push") {
      usedSurface = true;
      inner = wrapSurface("warm", <FdfLastPushCta block={block} checkoutAnchorId={checkoutAnchorId} />);
    } else {
      inner = renderGenericBlock(block, ctx);
    }

    const anchored =
      inner != null && (usedSurface || sk === "hero" || sk === "urgency-strip")
        ? wrapLpScrollAnchor(block as LandingBlock, inner)
        : inner;

    return (
      <BlockHighlightWrap
        key={block.id}
        blockId={block.id}
        blockType={block.type}
        highlight={highlight}
        blockLayout={block.blockLayout}
        styles={block.styles}
          hiddenTextFields={block.hiddenTextFields}
      >
        {anchored}
      </BlockHighlightWrap>
    );
  });

  return (
    <div className="min-w-0 overflow-x-hidden">
      {rendered}
      <FlashDealStickyRail
        product={product}
        checkoutAnchorId={checkoutAnchorId}
        locale={locale}
        previewViewport={previewViewport}
      />
    </div>
  );
}
