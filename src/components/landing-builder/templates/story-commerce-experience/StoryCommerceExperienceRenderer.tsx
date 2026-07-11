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
import { SceImmersiveHero } from "./SceImmersiveHero";
import { SceBrandStory } from "./SceBrandStory";
import { SceTrustPromise } from "./SceTrustPromise";
import { CommerceStickyRail } from "../../CommerceStickyRail";

/**
 * Story Commerce Experience (S2) — Standard-tier cinematic editorial commerce.
 */
export function StoryCommerceExperienceRenderer({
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
        <SceImmersiveHero
          block={block}
          checkoutAnchorId={checkoutAnchorId}
          locale={locale}
          previewViewport={previewViewport}
        />
      );
    } else if (block.type === "image-text" && "body" in block && sk === "brand-story") {
      useAnchor = true;
      inner = (
        <SceBrandStory block={block} locale={locale} previewViewport={previewViewport} />
      );
    } else if (block.type === "logo-strip" && sk === "trust-promise") {
      inner = (
        <SceTrustPromise block={block} locale={locale} previewViewport={previewViewport} />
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
      <CommerceStickyRail
        product={product}
        checkoutAnchorId={checkoutAnchorId}
        locale={locale}
        previewViewport={previewViewport}
        ctaLabel={locale === "bn" ? "অর্ডার করুন" : "Order now"}
      />
    </>
  );
}
