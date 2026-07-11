"use client";

import { useCallback, useEffect, useState, type ReactNode } from "react";
import type { BespokeRendererProps } from "../registry";
import type { LandingBlock } from "@/lib/landing-blocks";
import {
  renderGenericBlock,
  wrapLpScrollAnchor,
  type GenericBlockContext,
} from "../../GenericBlockList";
import { BlockHighlightWrap } from "../../BlockHighlightWrap";
import { BoceTrustStrip } from "./BoceTrustStrip";
import { BoceFreshHero } from "./BoceFreshHero";
import { BoceFreshnessSourcing } from "./BoceFreshnessSourcing";
import { BoceProductShowcaseRail } from "./BoceProductShowcaseRail";
import { BoceAppetiteBenefits } from "./BoceAppetiteBenefits";
import { BoceFreshProofWall } from "./BoceFreshProofWall";
import { BoceHarvestUrgency } from "./BoceHarvestUrgency";
import { BoceOrderTerminal } from "./BoceOrderTerminal";
import { BoceFinalAssurance } from "./BoceFinalAssurance";
import { BoceStickyOrderRail } from "./BoceStickyOrderRail";
import { syncDefaultVariantPrice } from "@/lib/landing-product-deal-copy";
import { packBlockItemAt } from "@/lib/pack-variant-sync";
import { boceProductForPackSelection } from "./boce-utils";

/**
 * BD Organic Commerce Elite (BOCE) — premium BD organic / food F-commerce
 * bespoke renderer.
 *
 * Section flow (mobile-first conversion rhythm):
 *   TRUST STRIP → HERO → FRESHNESS / SOURCING → PRODUCT RAIL →
 *   APPETITE BENEFITS → FRESH PROOF → HARVEST URGENCY → CHECKOUT →
 *   FINAL ASSURANCE
 *
 * sourceKey routing (kept stable for the EN/BN translate endpoint):
 *   trust-strip · hero · freshness-source · product-rail ·
 *   appetite-benefits · fresh-proof · harvest-urgency · checkout ·
 *   final-assurance
 *
 * Unknown blocks fall through to the generic block list so tenants can
 * mix in extra sections without breaking the bespoke composition.
 */
export function BdOrganicCommerceEliteRenderer({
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

  const heroBlock = blocks.find(
    (b): b is Extract<LandingBlock, { type: "hero" }> =>
      b.type === "hero" && b.sourceKey === "hero",
  );

  const productRailBlock = blocks.find(
    (b): b is Extract<LandingBlock, { type: "package-grid" }> =>
      b.type === "package-grid" && b.sourceKey === "product-rail",
  );

  const [checkoutProduct, setCheckoutProduct] = useState(product);

  useEffect(() => {
    setCheckoutProduct(syncDefaultVariantPrice(product));
  }, [product]);

  const handlePackOrder = useCallback(
    (index: number) => {
      if (!productRailBlock) return;
      const item = packBlockItemAt(productRailBlock.items, index, product, locale);
      if (!item.title && !item.body && !product.variants[index]) return;
      setCheckoutProduct(
        boceProductForPackSelection(product, item, index, productRailBlock.items, locale),
      );
    },
    [productRailBlock, product, locale],
  );

  const rendered = blocks.map((block) => {
    const sk = block.sourceKey;
    let inner: ReactNode = null;
    let useAnchor = false;

    if (block.type === "logo-strip" && sk === "trust-strip") {
      useAnchor = true;
      inner = <BoceTrustStrip block={block} locale={locale} />;
    } else if (block.type === "hero" && sk === "hero") {
      useAnchor = true;
      inner = (
        <BoceFreshHero
          block={block}
          product={product}
          checkoutAnchorId={checkoutAnchorId}
          locale={locale}
          preview={preview}
          previewViewport={previewViewport}
        />
      );
    } else if (block.type === "image-text" && "body" in block && sk === "freshness-source") {
      useAnchor = true;
      inner = (
        <BoceFreshnessSourcing
          block={block}
          locale={locale}
          preview={preview}
          previewViewport={previewViewport}
        />
      );
    } else if (block.type === "package-grid" && sk === "product-rail") {
      useAnchor = true;
      inner = (
        <BoceProductShowcaseRail
          block={block}
          product={product}
          locale={locale}
          checkoutAnchorId={checkoutAnchorId}
          onPackOrder={handlePackOrder}
          preview={preview}
          previewViewport={previewViewport}
        />
      );
    } else if (block.type === "feature-grid" && sk === "appetite-benefits") {
      useAnchor = true;
      inner = (
        <BoceAppetiteBenefits
          block={block}
          locale={locale}
          preview={preview}
          previewViewport={previewViewport}
        />
      );
    } else if (block.type === "testimonials" && sk === "fresh-proof") {
      useAnchor = true;
      inner = (
        <BoceFreshProofWall
          block={block}
          locale={locale}
          preview={preview}
          previewViewport={previewViewport}
        />
      );
    } else if (block.type === "metrics" && sk === "harvest-urgency") {
      useAnchor = true;
      inner = (
        <BoceHarvestUrgency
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
        <BoceOrderTerminal
          block={block}
          product={checkoutProduct}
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
    } else if (block.type === "cta" && sk === "final-assurance") {
      useAnchor = true;
      inner = (
        <BoceFinalAssurance
          block={block}
          settings={settings}
          checkoutAnchorId={checkoutAnchorId}
          locale={locale}
          preview={preview}
          previewViewport={previewViewport}
        />
      );
    } else {
      inner = renderGenericBlock(block, ctx);
    }

    const anchored = useAnchor ? wrapLpScrollAnchor(block as LandingBlock, inner) : inner;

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
      {hasCheckout ? (
        <BoceStickyOrderRail
          heroBlock={heroBlock ?? null}
          product={checkoutProduct}
          checkoutAnchorId={checkoutAnchorId}
          locale={locale}
          previewViewport={previewViewport}
        />
      ) : null}
    </div>
  );
}
