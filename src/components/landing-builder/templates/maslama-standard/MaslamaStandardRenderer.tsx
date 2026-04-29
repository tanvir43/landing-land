"use client";

import type { ReactNode } from "react";
import type { BespokeRendererProps } from "../registry";
import { renderGenericBlock, type GenericBlockContext } from "../../GenericBlockList";
import { BlockHighlightWrap } from "../../BlockHighlightWrap";
import type { LandingThemeLocale } from "@/lib/landing-blocks";
import { MaslamaStickyOrderBar } from "./MaslamaStickyOrderBar";

/**
 * Bespoke "Maslama Standard" renderer: delegates all blocks to the
 * generic pipeline (scroll anchors, package-grid, section-nav) and adds
 * a mobile sticky order bar.
 */
export function MaslamaStandardRenderer({
  blocks,
  product,
  settings,
  landingPageId,
  theme,
  preview,
  previewViewport,
  checkoutAnchorId,
  isDark,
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
    isDark,
    cartOpen,
    setCartOpen,
    cart,
    setCart,
    highlight,
  };

  const locale: LandingThemeLocale = pageLocaleProp ?? theme.defaultLocale ?? "en";

  const rendered: ReactNode[] = [];
  blocks.forEach((block) => {
    const el = renderGenericBlock(block, ctx);
    rendered.push(
      <BlockHighlightWrap
        key={block.id}
        blockId={block.id}
        blockType={block.type}
        highlight={highlight}
      >
        {el}
      </BlockHighlightWrap>,
    );
  });

  return (
    <>
      {rendered}
      <MaslamaStickyOrderBar
        product={product}
        checkoutAnchorId={checkoutAnchorId}
        locale={locale}
      />
    </>
  );
}
