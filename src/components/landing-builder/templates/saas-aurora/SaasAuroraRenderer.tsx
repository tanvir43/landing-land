"use client";

import type { ReactNode } from "react";
import { useReducedMotion } from "framer-motion";
import type { BespokeRendererProps } from "../registry";
import {
  renderGenericBlock,
  type GenericBlockContext,
} from "../../GenericBlockList";
import { BlockHighlightWrap } from "../../BlockHighlightWrap";
import { AuroraHero } from "./AuroraHero";
import { AuroraLogoStrip } from "./AuroraLogoStrip";
import { AuroraFeatures } from "./AuroraFeatures";
import { AuroraMetrics } from "./AuroraMetrics";
import { AuroraIntegrations } from "./AuroraIntegrations";
import { AuroraComparison } from "./AuroraComparison";
import { AuroraFaq } from "./AuroraFaq";
import { AuroraCta } from "./AuroraCta";
import { auroraAnimateEntrance } from "./_motion";
import { CommerceStickyRail } from "../../CommerceStickyRail";

/**
 * Bespoke "SaaS Aurora" product-led layout. Dispatches template-seeded
 * blocks by `sourceKey` to section components; everything else (e.g.
 * user-added checkout, image-text, testimonials) uses the generic
 * renderer so the editor stays fully composable.
 */
export function SaasAuroraRenderer({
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
  const locale = pageLocaleProp ?? theme.defaultLocale ?? "en";
  const reduced = useReducedMotion();
  const animateEntrance = auroraAnimateEntrance(preview, reduced, previewViewport);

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

  const heroIdx = blocks.findIndex(
    (b) => b.type === "hero" && (b.sourceKey === "hero" || !b.sourceKey),
  );

  const rendered: ReactNode[] = [];
  blocks.forEach((block, idx) => {
    const sk = block.sourceKey;
    let el: ReactNode = null;

    if (block.type === "hero" && idx === heroIdx) {
      el = (
        <AuroraHero
          key={block.id}
          block={block}
          checkoutAnchorId={checkoutAnchorId}
          locale={locale}
        />
      );
    } else if (block.type === "logo-strip" && sk === "logo-strip") {
      el = (
        <AuroraLogoStrip
          key={block.id}
          block={block}
          locale={locale}
          animateEntrance={animateEntrance}
        />
      );
    } else if (block.type === "feature-grid" && sk === "features") {
      el = (
        <AuroraFeatures
          key={block.id}
          block={block}
          locale={locale}
          animateEntrance={animateEntrance}
        />
      );
    } else if (block.type === "metrics" && sk === "metrics") {
      el = (
        <AuroraMetrics
          key={block.id}
          block={block}
          locale={locale}
          animateEntrance={animateEntrance}
        />
      );
    } else if (block.type === "integrations" && sk === "integrations") {
      el = (
        <AuroraIntegrations
          key={block.id}
          block={block}
          locale={locale}
          animateEntrance={animateEntrance}
        />
      );
    } else if (block.type === "comparison" && sk === "comparison") {
      el = (
        <AuroraComparison
          key={block.id}
          block={block}
          locale={locale}
          animateEntrance={animateEntrance}
        />
      );
    } else if (block.type === "faq" && sk === "faq") {
      el = (
        <AuroraFaq
          key={block.id}
          block={block}
          locale={locale}
          animateEntrance={animateEntrance}
        />
      );
    } else if (block.type === "cta" && sk === "cta") {
      el = (
        <AuroraCta
          key={block.id}
          block={block}
          checkoutAnchorId={checkoutAnchorId}
          locale={locale}
          animateEntrance={animateEntrance}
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
        blockLayout={block.blockLayout}
        styles={block.styles}
          hiddenTextFields={block.hiddenTextFields}
      >
        {el}
      </BlockHighlightWrap>,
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
        ctaLabel={locale === "bn" ? "শুরু করুন" : "Get started"}
      />
    </>
  );
}
