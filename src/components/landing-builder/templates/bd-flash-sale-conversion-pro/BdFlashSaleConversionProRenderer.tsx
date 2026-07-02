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
import { FspTopbar } from "./FspTopbar";
import { FspHero } from "./FspHero";
import { FspOfferCompare } from "./FspOfferCompare";
import { FspProductRail } from "./FspProductRail";
import { FspWhyBuying } from "./FspWhyBuying";
import { FspReviewsWall } from "./FspReviewsWall";
import { FspStockUrgency } from "./FspStockUrgency";
import { FspOrderTerminal } from "./FspOrderTerminal";
import { FspLastPushCta } from "./FspLastPushCta";
import { FspStickyCtaRail } from "./FspStickyCtaRail";

/**
 * BD Flash Sale Conversion Pro (FSP) — premium BD F-commerce flash-sale
 * bespoke renderer.
 *
 * Section flow (mobile-first conversion rhythm):
 *   FLASH TOPBAR → HERO → OFFER COMPARE → PRODUCT RAIL →
 *   WHY BUYING → CUSTOMER REVIEWS → STOCK URGENCY → ORDER TERMINAL →
 *   LAST PUSH CTA
 *
 * Surface alternation:
 *   ignite/dark (topbar) → ember (hero) → arena (offer compare) →
 *   canvas (product rail) → ember (why buying) → paper (reviews) →
 *   ignite (stock urgency) → arena (checkout) → inkwell (last push)
 *
 * sourceKey routing (stable for the EN/BN translate endpoint):
 *   flash-topbar · hero · offer-compare · product-rail · why-buying ·
 *   customer-reviews · stock-urgency · checkout · last-push
 *
 * Unknown blocks fall through to the generic block list so tenants can
 * mix in extra sections without breaking the bespoke composition.
 */
export function BdFlashSaleConversionProRenderer({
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

  const locale = pageLocaleProp ?? theme.defaultLocale ?? "bn";
  const hasCheckout = blocks.some(
    (b) => b.type === "checkout" && b.sourceKey === "checkout",
  );

  const rendered = blocks.map((block) => {
    const sk = block.sourceKey;
    let inner: ReactNode = null;
    let useAnchor = false;

    if (block.type === "logo-strip" && sk === "flash-topbar") {
      useAnchor = true;
      inner = <FspTopbar block={block} settings={settings} locale={locale} />;
    } else if (block.type === "hero" && sk === "hero") {
      useAnchor = true;
      inner = (
        <FspHero
          block={block}
          product={product}
          checkoutAnchorId={checkoutAnchorId}
          locale={locale}
          preview={preview}
          previewViewport={previewViewport}
        />
      );
    } else if (block.type === "metrics" && sk === "offer-compare") {
      useAnchor = true;
      inner = (
        <FspOfferCompare
          block={block}
          locale={locale}
          checkoutAnchorId={checkoutAnchorId}
          preview={preview}
          previewViewport={previewViewport}
        />
      );
    } else if (block.type === "package-grid" && sk === "product-rail") {
      useAnchor = true;
      inner = (
        <FspProductRail
          block={block}
          locale={locale}
          checkoutAnchorId={checkoutAnchorId}
          preview={preview}
          previewViewport={previewViewport}
        />
      );
    } else if (block.type === "feature-grid" && sk === "why-buying") {
      useAnchor = true;
      inner = (
        <FspWhyBuying
          block={block}
          locale={locale}
          preview={preview}
          previewViewport={previewViewport}
        />
      );
    } else if (block.type === "testimonials" && sk === "customer-reviews") {
      useAnchor = true;
      inner = (
        <FspReviewsWall
          block={block}
          locale={locale}
          preview={preview}
          previewViewport={previewViewport}
        />
      );
    } else if (block.type === "metrics" && sk === "stock-urgency") {
      useAnchor = true;
      inner = (
        <FspStockUrgency
          block={block}
          locale={locale}
          checkoutAnchorId={checkoutAnchorId}
          preview={preview}
          previewViewport={previewViewport}
        />
      );
    } else if (block.type === "checkout" && sk === "checkout") {
      useAnchor = true;
      inner = (
        <FspOrderTerminal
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
        />
      );
    } else if (block.type === "cta" && sk === "last-push") {
      useAnchor = true;
      inner = (
        <FspLastPushCta
          block={block}
          checkoutAnchorId={checkoutAnchorId}
          whatsappNumber={settings.whatsappNumber}
          locale={locale}
        />
      );
    } else {
      inner = renderGenericBlock(block, ctx);
    }

    const anchored = useAnchor
      ? wrapLpScrollAnchor(block as LandingBlock, inner)
      : inner;

    return (
      <BlockHighlightWrap
        key={block.id}
        blockId={block.id}
        blockType={block.type}
        highlight={highlight}
      >
        {anchored}
      </BlockHighlightWrap>
    );
  });

  return (
    <div className="min-w-0 overflow-x-hidden">
      {rendered}
      {hasCheckout ? (
        <FspStickyCtaRail
          product={product}
          checkoutAnchorId={checkoutAnchorId}
          locale={locale}
          previewViewport={previewViewport}
        />
      ) : null}
    </div>
  );
}
