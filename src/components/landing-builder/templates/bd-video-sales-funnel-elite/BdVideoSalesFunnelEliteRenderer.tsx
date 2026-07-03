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
import { VsfTopbar } from "./VsfTopbar";
import { VsfVideoHero } from "./VsfVideoHero";
import { VsfProblemSolution } from "./VsfProblemSolution";
import { VsfDemoShowcase } from "./VsfDemoShowcase";
import { VsfWhyWorks } from "./VsfWhyWorks";
import { VsfProofReels } from "./VsfProofReels";
import { VsfOfferUrgency } from "./VsfOfferUrgency";
import { VsfOrderTerminal } from "./VsfOrderTerminal";
import { VsfLastPush } from "./VsfLastPush";
import { VsfStickyRail } from "./VsfStickyRail";

/**
 * BD Video Sales Funnel Elite (VSF) — premium video-commerce bespoke renderer.
 *
 * HOOK → DEMONSTRATE → PROVE → SIMPLIFY → CONVERT
 *
 * sourceKey contract:
 *   video-topbar · hero · problem-pain · solution-win · demo-showcase ·
 *   why-works · customer-proof · offer-urgency · checkout · last-push
 */
export function BdVideoSalesFunnelEliteRenderer({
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

  const solutionBlock = blocks.find(
    (b): b is Extract<LandingBlock, { type: "image-text" }> =>
      b.type === "image-text" && b.sourceKey === "solution-win",
  );

  const rendered = blocks.map((block) => {
    const sk = block.sourceKey;
    let inner: ReactNode = null;
    let useAnchor = false;

    if (sk === "solution-win") {
      return null;
    }

    if (block.type === "logo-strip" && sk === "video-topbar") {
      useAnchor = true;
      inner = <VsfTopbar block={block} settings={settings} locale={locale} />;
    } else if (block.type === "hero" && sk === "hero") {
      useAnchor = true;
      inner = (
        <VsfVideoHero
          block={block}
          checkoutAnchorId={checkoutAnchorId}
          locale={locale}
          previewViewport={previewViewport}
        />
      );
    } else if (block.type === "image-text" && sk === "problem-pain") {
      useAnchor = true;
      inner = (
        <VsfProblemSolution
          painBlock={block}
          solutionBlock={solutionBlock ?? null}
          locale={locale}
          checkoutAnchorId={checkoutAnchorId}
          preview={preview}
          previewViewport={previewViewport}
        />
      );
    } else if (block.type === "package-grid" && sk === "demo-showcase") {
      useAnchor = true;
      inner = (
        <VsfDemoShowcase
          block={block}
          locale={locale}
          checkoutAnchorId={checkoutAnchorId}
          preview={preview}
          previewViewport={previewViewport}
        />
      );
    } else if (block.type === "bullet-list" && sk === "why-works") {
      useAnchor = true;
      inner = (
        <VsfWhyWorks
          block={block}
          locale={locale}
          preview={preview}
          previewViewport={previewViewport}
        />
      );
    } else if (block.type === "testimonials" && sk === "customer-proof") {
      useAnchor = true;
      inner = (
        <VsfProofReels
          block={block}
          locale={locale}
          preview={preview}
          previewViewport={previewViewport}
        />
      );
    } else if (block.type === "metrics" && sk === "offer-urgency") {
      useAnchor = true;
      inner = (
        <VsfOfferUrgency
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
        <VsfOrderTerminal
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
        <VsfLastPush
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
      {rendered.filter((node) => node != null)}
      {hasCheckout ? (
        <VsfStickyRail
          product={product}
          checkoutAnchorId={checkoutAnchorId}
          locale={locale}
          previewViewport={previewViewport}
        />
      ) : null}
    </div>
  );
}
