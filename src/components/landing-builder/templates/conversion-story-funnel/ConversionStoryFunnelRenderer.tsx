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
import { CsfSectionShell } from "./CsfSectionShell";
import { CsfHookHero } from "./CsfHookHero";
import { CsfProblemAmplify } from "./CsfProblemAmplify";
import { CsfSolutionReveal } from "./CsfSolutionReveal";
import { CsfTransformationShowcase } from "./CsfTransformationShowcase";
import { CsfTrustMechanism } from "./CsfTrustMechanism";
import { CsfSocialProofLayer } from "./CsfSocialProofLayer";
import { CsfOfferStack } from "./CsfOfferStack";
import { CsfUrgencyLayer } from "./CsfUrgencyLayer";
import { CsfSecureCheckout } from "./CsfSecureCheckout";
import { CsfConversionRail } from "./CsfConversionRail";

function wrapTone(
  tone: Parameters<typeof CsfSectionShell>[0]["tone"],
  opts: { intense?: boolean; compact?: boolean },
  node: ReactNode,
): ReactNode {
  return (
    <CsfSectionShell tone={tone} intense={opts.intense} compact={opts.compact}>
      {node}
    </CsfSectionShell>
  );
}

/**
 * Conversion Story Funnel (S3) — Standard-tier premium direct-response story commerce.
 * PAIN → DESIRE → TRUST → SOLUTION → PROOF → OFFER → URGENCY → CHECKOUT
 */
export function ConversionStoryFunnelRenderer({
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
        <CsfHookHero
          block={block}
          checkoutAnchorId={checkoutAnchorId}
          locale={locale}
          previewViewport={previewViewport}
        />
      );
    } else if (block.type === "image-text" && "body" in block && sk === "problem-amplify") {
      useAnchor = true;
      inner = wrapTone("intense", { intense: true }, <CsfProblemAmplify block={block} locale={locale} />);
    } else if (block.type === "image-text" && "body" in block && sk === "solution-reveal") {
      useAnchor = true;
      inner = wrapTone("canvas", {}, (
        <CsfSolutionReveal block={block} checkoutAnchorId={checkoutAnchorId} locale={locale} />
      ));
    } else if (block.type === "comparison" && sk === "transformation") {
      useAnchor = true;
      inner = wrapTone("emotional", {}, <CsfTransformationShowcase block={block} locale={locale} />);
    } else if (block.type === "bullet-list" && sk === "trust-mechanism") {
      useAnchor = true;
      inner = wrapTone("educational", {}, <CsfTrustMechanism block={block} locale={locale} />);
    } else if (block.type === "testimonials" && sk === "social-proof") {
      useAnchor = true;
      inner = wrapTone(
        "veil",
        {},
        <CsfSocialProofLayer block={block} locale={locale} previewViewport={previewViewport} />,
      );
    } else if (block.type === "package-grid" && sk === "offer-stack") {
      useAnchor = true;
      inner = wrapTone("decisive", {}, <CsfOfferStack block={block} locale={locale} />);
    } else if (block.type === "metrics" && sk === "urgency-layer") {
      useAnchor = true;
      inner = wrapTone("decisive", { compact: true }, <CsfUrgencyLayer block={block} locale={locale} />);
    } else if (block.type === "checkout" && sk === "checkout") {
      useAnchor = true;
      inner = wrapTone("secure", {}, (
        <CsfSecureCheckout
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
      ));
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
    <div className="min-w-0 overflow-x-hidden">
      {rendered}
      <CsfConversionRail
        product={product}
        checkoutAnchorId={checkoutAnchorId}
        locale={locale}
        previewViewport={previewViewport}
      />
    </div>
  );
}
