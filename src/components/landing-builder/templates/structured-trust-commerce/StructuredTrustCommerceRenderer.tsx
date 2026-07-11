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
import { StcAuthorityHero } from "./StcAuthorityHero";
import { StcTrustMetricsBand } from "./StcTrustMetricsBand";
import { StcCredentialsFrame } from "./StcCredentialsFrame";
import { StcProofProductShowcase } from "./StcProofProductShowcase";
import { StcTestimonialGrid } from "./StcTestimonialGrid";
import { StcProofCompare } from "./StcProofCompare";
import { StcReassuranceFaq } from "./StcReassuranceFaq";
import { StcSecureCheckout } from "./StcSecureCheckout";
import { StcTrustFooterCta } from "./StcTrustFooterCta";
import { StcConfidenceRail } from "./StcConfidenceRail";

/**
 * Structured Trust Commerce (S1) — Standard-tier authority commerce for BD wellness / grocery.
 */
export function StructuredTrustCommerceRenderer({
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
  const hasCheckout = blocks.some((b) => b.type === "checkout" && b.sourceKey === "checkout");

  const rendered = blocks.map((block) => {
    const sk = block.sourceKey;
    let inner: ReactNode = null;
    let useAnchor = false;

    if (block.type === "hero" && sk === "hero") {
      useAnchor = true;
      inner = (
        <StcAuthorityHero
          block={block}
          checkoutAnchorId={checkoutAnchorId}
          locale={locale}
          previewViewport={previewViewport}
        />
      );
    } else if (
      block.type === "metrics" &&
      (sk === "trust-metrics" || sk === undefined || sk === "")
    ) {
      useAnchor = true;
      inner = (
        <StcTrustMetricsBand block={block} locale={locale} previewViewport={previewViewport} />
      );
    } else if (
      block.type === "logo-strip" &&
      (sk === "credentials" || sk === undefined || sk === "")
    ) {
      useAnchor = true;
      inner = (
        <StcCredentialsFrame block={block} locale={locale} previewViewport={previewViewport} />
      );
    } else if (block.type === "package-grid" && sk === "product-proof") {
      useAnchor = true;
      inner = <StcProofProductShowcase block={block} locale={locale} />;
    } else if (
      block.type === "testimonials" &&
      (sk === "testimonials" || sk === undefined || sk === "")
    ) {
      useAnchor = true;
      inner = (
        <StcTestimonialGrid block={block} locale={locale} previewViewport={previewViewport} />
      );
    } else if (block.type === "comparison" && sk === "proof-compare") {
      useAnchor = true;
      inner = <StcProofCompare block={block} locale={locale} />;
    } else if (block.type === "faq" && sk === "reassurance-faq") {
      useAnchor = true;
      inner = <StcReassuranceFaq block={block} locale={locale} />;
    } else if (block.type === "checkout" && sk === "checkout") {
      useAnchor = true;
      inner = (
        <StcSecureCheckout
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
    } else if (block.type === "cta" && sk === "trust-close") {
      useAnchor = true;
      inner = (
        <StcTrustFooterCta
          block={block}
          settings={settings}
          checkoutAnchorId={checkoutAnchorId}
          locale={locale}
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
    <>
      {rendered}
      {hasCheckout && previewViewport !== "desktop" ? (
        <StcConfidenceRail
          product={product}
          checkoutAnchorId={checkoutAnchorId}
          locale={locale}
          previewViewport={previewViewport}
        />
      ) : null}
    </>
  );
}
