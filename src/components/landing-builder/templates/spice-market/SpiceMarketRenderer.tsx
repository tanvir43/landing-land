"use client";

import type { ReactNode } from "react";
import type { BespokeRendererProps } from "../registry";
import {
  renderGenericBlock,
  type GenericBlockContext,
} from "../../GenericBlockList";
import { BlockHighlightWrap } from "../../BlockHighlightWrap";
import { SpiceHero } from "./SpiceHero";
import { StoryStrip } from "./StoryStrip";
import { PromiseGrid } from "./PromiseGrid";
import { SpiceUsecases } from "./SpiceUsecases";
import { SpiceTestimonials } from "./SpiceTestimonials";
import { SpiceFaq } from "./SpiceFaq";
import { SpiceCta } from "./SpiceCta";
import { StickyOrderBar } from "./StickyOrderBar";

/**
 * Bespoke "Spice Market" renderer.
 *
 * Walks the page's `blocks` in order and dispatches each block to its
 * heritage-editorial counterpart based on `block.sourceKey`. Blocks
 * that don't match a known sourceKey (e.g. user-added image-text,
 * bullet-list, checkout, or anything without a sourceKey) fall through
 * to `renderGenericBlock` so the admin editor stays fully functional —
 * rearranging blocks, adding new blocks, and editing copy all continue
 * to work even after a page opts into this template.
 *
 * A non-editable "Story strip" is inserted right after the hero to
 * give the layout its signature heritage rhythm. A mobile-only sticky
 * order bar is rendered at the end and pinned to the viewport.
 */
export function SpiceMarketRenderer({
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

  const locale = pageLocaleProp ?? theme.defaultLocale ?? "en";

  // Identify the first hero block so we can insert the story strip
  // directly after it. If no hero exists, the strip goes at the top
  // so the bespoke treatment still has its heritage cue near the fold.
  const heroIdx = blocks.findIndex(
    (b) => b.type === "hero" && (b.sourceKey === "hero" || !b.sourceKey),
  );

  const rendered: ReactNode[] = [];
  blocks.forEach((block, idx) => {
    let el: ReactNode = null;
    const sk = block.sourceKey;

    if (block.type === "hero" && idx === heroIdx) {
      el = (
        <SpiceHero
          key={block.id}
          block={block}
          checkoutAnchorId={checkoutAnchorId}
          locale={locale}
        />
      );
    } else if (block.type === "feature-grid" && sk === "features") {
      el = <PromiseGrid key={block.id} block={block} />;
    } else if (block.type === "usecases" && sk === "usecases") {
      el = <SpiceUsecases key={block.id} block={block} />;
    } else if (block.type === "testimonials" && sk === "testimonials") {
      el = <SpiceTestimonials key={block.id} block={block} />;
    } else if (block.type === "faq" && sk === "faq") {
      el = <SpiceFaq key={block.id} block={block} />;
    } else if (block.type === "cta" && sk === "cta") {
      el = (
        <SpiceCta
          key={block.id}
          block={block}
          checkoutAnchorId={checkoutAnchorId}
        />
      );
    } else {
      el = renderGenericBlock(block, ctx);
    }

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

    if (idx === heroIdx) {
      rendered.push(<StoryStrip key="spice-story-strip" locale={locale} />);
    }
  });

  if (heroIdx === -1) {
    rendered.unshift(<StoryStrip key="spice-story-strip" locale={locale} />);
  }

  return (
    <>
      {rendered}
      <StickyOrderBar
        product={product}
        checkoutAnchorId={checkoutAnchorId}
        locale={locale}
      />
    </>
  );
}
