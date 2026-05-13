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
import { SltrEditorialHero } from "./SltrEditorialHero";
import { SltrStoryChapter } from "./SltrStoryChapter";
import { SltrSourcingList } from "./SltrSourcingList";
import { SltrEditorialShowcase } from "./SltrEditorialShowcase";
import { SltrProofJournal } from "./SltrProofJournal";
import { SltrReactionsEditorial } from "./SltrReactionsEditorial";
import { SltrCalmCheckout } from "./SltrCalmCheckout";
import { SltrQuietClosing } from "./SltrQuietClosing";

/**
 * Story-Led Trust Commerce (R3) — editorial / documentary commerce for
 * premium BD F‑commerce: warm surfaces, asymmetric pacing, calm conversion.
 */
export function StoryLedTrustCommerceRenderer({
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

  let originChapterIndex = 0;

  const rendered = blocks.map((block) => {
    const sk = block.sourceKey;
    let inner: ReactNode = null;
    let useAnchor = false;

    if (block.type === "hero" && sk === "hero") {
      useAnchor = true;
      inner = (
        <SltrEditorialHero
          block={block}
          checkoutAnchorId={checkoutAnchorId}
          locale={locale}
          previewViewport={previewViewport}
        />
      );
    } else if (block.type === "image-text" && sk === "origin") {
      useAnchor = true;
      inner = (
        <SltrStoryChapter block={block} locale={locale} chapterIndex={originChapterIndex++} />
      );
    } else if (block.type === "bullet-list" && sk === "sourcing") {
      useAnchor = true;
      inner = <SltrSourcingList block={block} locale={locale} />;
    } else if (block.type === "package-grid" && sk === "showcase") {
      useAnchor = true;
      inner = <SltrEditorialShowcase block={block} locale={locale} />;
    } else if (block.type === "metrics" && sk === "proof") {
      useAnchor = true;
      inner = <SltrProofJournal block={block} locale={locale} />;
    } else if (block.type === "testimonials" && sk === "reactions") {
      useAnchor = true;
      inner = <SltrReactionsEditorial block={block} locale={locale} />;
    } else if (block.type === "checkout" && sk === "checkout") {
      useAnchor = true;
      inner = (
        <SltrCalmCheckout
          block={block}
          product={product}
          settings={settings}
          landingPageId={landingPageId}
          preview={preview}
          cartOpen={cartOpen}
          setCartOpen={setCartOpen}
          cart={cart}
          setCart={setCart}
        />
      );
    } else if (block.type === "cta" && sk === "reassurance") {
      useAnchor = true;
      inner = (
        <SltrQuietClosing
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
      >
        {anchored}
      </BlockHighlightWrap>
    );
  });

  return <>{rendered}</>;
}
