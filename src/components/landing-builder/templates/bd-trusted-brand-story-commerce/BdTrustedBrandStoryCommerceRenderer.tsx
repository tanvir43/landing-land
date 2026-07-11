"use client";

import { useState, useEffect, useCallback, type ReactNode } from "react";
import type { BespokeRendererProps } from "../registry";
import type { LandingBlock } from "@/lib/landing-blocks";
import {
  renderGenericBlock,
  wrapLpScrollAnchor,
  type GenericBlockContext,
} from "../../GenericBlockList";
import { BlockHighlightWrap } from "../../BlockHighlightWrap";
import { TbsTrustTopbar } from "./TbsTrustTopbar";
import { TbsBrandHero } from "./TbsBrandHero";
import { TbsBrandStory } from "./TbsBrandStory";
import { TbsProductShowcase } from "./TbsProductShowcase";
import { TbsWhyTrust } from "./TbsWhyTrust";
import { TbsReviewShowcase } from "./TbsReviewShowcase";
import { TbsQualityGuarantee } from "./TbsQualityGuarantee";
import { TbsOrderTerminal } from "./TbsOrderTerminal";
import { TbsStickyTrustRail } from "./TbsStickyTrustRail";
import { syncDefaultVariantPrice } from "@/lib/landing-product-deal-copy";
import { packBlockItemAt } from "@/lib/pack-variant-sync";
import { tbsProductForPackSelection } from "./tbs-utils";

/**
 * BD Trusted Brand Story Commerce (TBS) — premium BD trust + brand story
 * bespoke renderer.
 *
 * Scroll arc: INTRODUCE → PROVE → SHOW → REASSURE → CONVERT
 *
 * sourceKey routing (stable for EN/BN translate):
 *   trust-topbar · hero · brand-story · product-showcase · why-trust ·
 *   customer-reviews · quality-guarantee · checkout
 */
export function BdTrustedBrandStoryCommerceRenderer({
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
      b.type === "package-grid" && b.sourceKey === "product-showcase",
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
        tbsProductForPackSelection(product, item, index, productRailBlock.items, locale),
      );
    },
    [productRailBlock, product, locale],
  );

  const rendered = blocks.map((block) => {
    const sk = block.sourceKey;
    let inner: ReactNode = null;
    let useAnchor = false;

    if (block.type === "logo-strip" && sk === "trust-topbar") {
      useAnchor = true;
      inner = <TbsTrustTopbar block={block} locale={locale} />;
    } else if (block.type === "hero" && sk === "hero") {
      useAnchor = true;
      inner = (
        <TbsBrandHero
          block={block}
          checkoutAnchorId={checkoutAnchorId}
          locale={locale}
          previewViewport={previewViewport}
        />
      );
    } else if (block.type === "image-text" && "body" in block && sk === "brand-story") {
      useAnchor = true;
      inner = (
        <TbsBrandStory
          block={block}
          locale={locale}
          previewViewport={previewViewport}
        />
      );
    } else if (block.type === "package-grid" && sk === "product-showcase") {
      useAnchor = true;
      inner = (
        <TbsProductShowcase
          block={block}
          product={product}
          locale={locale}
          checkoutAnchorId={checkoutAnchorId}
          onPackOrder={handlePackOrder}
          preview={preview}
          previewViewport={previewViewport}
        />
      );
    } else if (block.type === "feature-grid" && sk === "why-trust") {
      useAnchor = true;
      inner = (
        <TbsWhyTrust
          block={block}
          locale={locale}
          preview={preview}
          previewViewport={previewViewport}
        />
      );
    } else if (block.type === "testimonials" && sk === "customer-reviews") {
      useAnchor = true;
      inner = (
        <TbsReviewShowcase
          block={block}
          locale={locale}
          preview={preview}
          previewViewport={previewViewport}
        />
      );
    } else if (block.type === "metrics" && sk === "quality-guarantee") {
      useAnchor = true;
      inner = (
        <TbsQualityGuarantee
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
        <TbsOrderTerminal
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
        <TbsStickyTrustRail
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
