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
import { LbcCinematicHero } from "./LbcCinematicHero";
import { LbcBrandPhilosophy } from "./LbcBrandPhilosophy";
import { LbcProductShowcase } from "./LbcProductShowcase";
import { LbcSignatureExperience } from "./LbcSignatureExperience";
import { LbcCraftsmanship } from "./LbcCraftsmanship";
import { LbcEditorialProof } from "./LbcEditorialProof";
import { LbcCollectionOffer } from "./LbcCollectionOffer";
import { LbcEliteCheckout } from "./LbcEliteCheckout";
import { LbcAtelierClose } from "./LbcAtelierClose";
import { LbcAtelierRail } from "./LbcAtelierRail";

/**
 * Luxury Brand Commerce — Premium flagship cinematic showroom commerce.
 * DISCOVERY → DESIRE → TRUST → ATMOSPHERE → ADMIRATION → OFFER → CONFIDENCE → CHECKOUT
 */
export function LuxuryBrandCommerceRenderer({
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

  const rendered = blocks.map((block) => {
    const sk = block.sourceKey;
    let inner: ReactNode = null;
    let useAnchor = false;

    if (block.type === "hero" && sk === "hero") {
      useAnchor = true;
      inner = (
        <LbcCinematicHero
          block={block}
          checkoutAnchorId={checkoutAnchorId}
          locale={locale}
          previewViewport={previewViewport}
        />
      );
    } else if (block.type === "image-text" && "body" in block && sk === "brand-philosophy") {
      useAnchor = true;
      inner = (
        <LbcBrandPhilosophy block={block} locale={locale} previewViewport={previewViewport} />
      );
    } else if (block.type === "package-grid" && sk === "product-showcase") {
      useAnchor = true;
      inner = <LbcProductShowcase block={block} locale={locale} />;
    } else if (block.type === "image-text" && "body" in block && sk === "signature-experience") {
      useAnchor = true;
      inner = <LbcSignatureExperience block={block} locale={locale} />;
    } else if (block.type === "feature-grid" && sk === "craftsmanship") {
      useAnchor = true;
      inner = (
        <LbcCraftsmanship
          block={block}
          locale={locale}
          previewViewport={previewViewport}
        />
      );
    } else if (block.type === "testimonials" && sk === "editorial-proof") {
      useAnchor = true;
      inner = (
        <LbcEditorialProof block={block} locale={locale} previewViewport={previewViewport} />
      );
    } else if (block.type === "package-grid" && sk === "collection-offer") {
      useAnchor = true;
      inner = <LbcCollectionOffer block={block} locale={locale} />;
    } else if (block.type === "checkout" && sk === "checkout") {
      useAnchor = true;
      inner = (
        <LbcEliteCheckout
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
    } else if (block.type === "cta" && sk === "atelier-close") {
      inner = (
        <LbcAtelierClose block={block} checkoutAnchorId={checkoutAnchorId} locale={locale} />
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
      >
        {anchored}
      </BlockHighlightWrap>
    );
  });

  return (
    <div className="min-w-0 overflow-x-hidden">
      {rendered}
      <LbcAtelierRail
        product={product}
        checkoutAnchorId={checkoutAnchorId}
        locale={locale}
        previewViewport={previewViewport}
      />
    </div>
  );
}
