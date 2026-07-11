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
import { MfcSectionShell } from "./MfcSectionShell";
import { MfcHero } from "./MfcHero";
import { MfcTrustRail } from "./MfcTrustRail";
import { MfcShowcaseRail } from "./MfcShowcaseRail";
import { MfcQuickBenefits } from "./MfcQuickBenefits";
import { MfcCheckoutSection } from "./MfcCheckoutSection";
import { MfcCtaBand } from "./MfcCtaBand";
import { StickyCommerceRail } from "./StickyCommerceRail";

function wrapMfcSurface(toneIndex: number, node: ReactNode, fill = false): ReactNode {
  return (
    <MfcSectionShell toneIndex={toneIndex} fill={fill}>
      {node}
    </MfcSectionShell>
  );
}

/**
 * Minimal Fast Commerce — bespoke dispatch with generic fallback for editor flexibility.
 */
export function MinimalFastCommerceRenderer({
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
  const hasShowcase = blocks.some((b) => b.type === "package-grid" && b.sourceKey === "showcase");

  let surfaceToneIdx = 0;

  const rendered = blocks.map((block) => {
    const sk = block.sourceKey;
    let inner: ReactNode = null;
    let usedMfcSurface = false;

    if (block.type === "hero" && sk === "hero") {
      usedMfcSurface = true;
      inner = wrapMfcSurface(
        surfaceToneIdx++,
        <MfcHero
          block={block}
          checkoutAnchorId={checkoutAnchorId}
          locale={locale}
          hasShowcase={hasShowcase}
          previewViewport={previewViewport}
        />,
      );
    } else if (
      (block.type === "metrics" || block.type === "logo-strip") &&
      sk === "trust"
    ) {
      usedMfcSurface = true;
      inner = wrapMfcSurface(surfaceToneIdx++, <MfcTrustRail block={block} />);
    } else if (block.type === "package-grid" && sk === "showcase") {
      usedMfcSurface = true;
      inner = wrapMfcSurface(surfaceToneIdx++, <MfcShowcaseRail block={block} />);
    } else if (block.type === "bullet-list" && sk === "benefits") {
      usedMfcSurface = true;
      inner = wrapMfcSurface(
        surfaceToneIdx++,
        <MfcQuickBenefits block={block} previewViewport={previewViewport} />,
      );
    } else if (block.type === "checkout" && sk === "checkout") {
      usedMfcSurface = true;
      inner = wrapMfcSurface(
        surfaceToneIdx++,
        <MfcCheckoutSection
          block={block}
          product={product}
          settings={settings}
          landingPageId={landingPageId}
          preview={preview}
          cartOpen={cartOpen}
          setCartOpen={setCartOpen}
          cart={cart}
          setCart={setCart}
        />,
      );
    } else if (block.type === "cta" && sk === "cta") {
      usedMfcSurface = true;
      inner = wrapMfcSurface(
        surfaceToneIdx++,
        <MfcCtaBand block={block} checkoutAnchorId={checkoutAnchorId} />,
      );
    } else {
      inner = renderGenericBlock(block, ctx);
    }

    const anchored = usedMfcSurface ? wrapLpScrollAnchor(block as LandingBlock, inner) : inner;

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
      <StickyCommerceRail
        product={product}
        checkoutAnchorId={checkoutAnchorId}
        locale={locale}
        previewViewport={previewViewport}
      />
    </>
  );
}
