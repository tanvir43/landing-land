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
import { EbcHero } from "./EbcHero";
import { EbcBenefits } from "./EbcBenefits";
import { EbcBookPreview } from "./EbcBookPreview";
import { EbcTrustBand } from "./EbcTrustBand";
import { EbcCheckoutBand } from "./EbcCheckoutBand";
import { EbcFaq } from "./EbcFaq";
import { EbcClosingCta } from "./EbcClosingCta";
import { EBC_SOURCE_KEYS } from "./ebc-utils";

function isEbcRoutedBlock(block: LandingBlock): block is LandingBlock & { sourceKey: string } {
  const sk =
    "sourceKey" in block && typeof block.sourceKey === "string" ? block.sourceKey.trim() : "";
  if (!sk) return false;

  if (block.type === "hero" && sk === EBC_SOURCE_KEYS.hero) return true;
  if (block.type === "feature-grid" && sk === EBC_SOURCE_KEYS.benefits) return true;
  if (
    block.type === "package-grid" &&
    (sk === EBC_SOURCE_KEYS.preview || sk === EBC_SOURCE_KEYS.bookPreview)
  ) {
    return true;
  }
  if (block.type === "metrics" && sk === EBC_SOURCE_KEYS.trust) return true;
  if (block.type === "faq" && sk === EBC_SOURCE_KEYS.faq) return true;
  if (block.type === "checkout" && sk === EBC_SOURCE_KEYS.checkout) return true;
  if (block.type === "cta" && sk === EBC_SOURCE_KEYS.cta) return true;

  return false;
}

function ebcSourceKeyForBlock(block: LandingBlock): string {
  const sk =
    "sourceKey" in block && typeof block.sourceKey === "string" ? block.sourceKey.trim() : "";
  if (
    block.type === "package-grid" &&
    (sk === EBC_SOURCE_KEYS.preview || sk === EBC_SOURCE_KEYS.bookPreview)
  ) {
    return EBC_SOURCE_KEYS.preview;
  }
  return sk;
}

/**
 * Educational Book Commerce — bespoke renderer.
 *
 * Section flow:
 *   HERO → BENEFITS → BOOK PREVIEW → TRUST → FAQ → CHECKOUT → CLOSING CTA
 *
 * Unknown blocks fall through to the generic block list.
 */
export function EducationalBookCommerceRenderer({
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
  let surfaceToneIdx = 0;

  const rendered = blocks.map((block) => {
    let inner: ReactNode = null;
    let useAnchor = false;

    if (isEbcRoutedBlock(block)) {
      useAnchor = true;
      const sourceKey = ebcSourceKeyForBlock(block);

      if (block.type === "hero" && sourceKey === EBC_SOURCE_KEYS.hero) {
        inner = (
          <EbcHero
            block={block}
            product={product}
            checkoutAnchorId={checkoutAnchorId}
            locale={locale}
            toneIndex={surfaceToneIdx++}
            previewViewport={previewViewport}
          />
        );
      } else if (block.type === "feature-grid" && sourceKey === EBC_SOURCE_KEYS.benefits) {
        inner = (
          <EbcBenefits block={block} locale={locale} toneIndex={surfaceToneIdx++} />
        );
      } else if (
        block.type === "package-grid" &&
        (sourceKey === EBC_SOURCE_KEYS.preview || sourceKey === EBC_SOURCE_KEYS.bookPreview)
      ) {
        inner = (
          <EbcBookPreview
            block={block}
            product={product}
            locale={locale}
            toneIndex={surfaceToneIdx++}
            previewViewport={previewViewport}
          />
        );
      } else if (block.type === "metrics" && sourceKey === EBC_SOURCE_KEYS.trust) {
        inner = (
          <EbcTrustBand block={block} locale={locale} toneIndex={surfaceToneIdx++} />
        );
      } else if (block.type === "faq" && sourceKey === EBC_SOURCE_KEYS.faq) {
        inner = (
          <EbcFaq
            block={block}
            locale={locale}
            toneIndex={surfaceToneIdx++}
            previewViewport={previewViewport}
          />
        );
      } else if (block.type === "checkout" && sourceKey === EBC_SOURCE_KEYS.checkout) {
        inner = (
          <EbcCheckoutBand
            block={block}
            product={product}
            settings={settings}
            landingPageId={landingPageId}
            locale={locale}
            toneIndex={surfaceToneIdx++}
            preview={preview}
          />
        );
      } else if (block.type === "cta" && sourceKey === EBC_SOURCE_KEYS.cta) {
        inner = (
          <EbcClosingCta
            block={block}
            checkoutAnchorId={checkoutAnchorId}
            locale={locale}
            toneIndex={surfaceToneIdx++}
          />
        );
      }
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

  return <>{rendered}</>;
}
