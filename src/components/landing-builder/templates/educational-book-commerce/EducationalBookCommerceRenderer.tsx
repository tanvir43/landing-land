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
import { EbcBookPreview } from "./EbcBookPreview";
import { EbcCheckoutBand } from "./EbcCheckoutBand";
import { EbcFaq } from "./EbcFaq";
import { EbcSectionShell } from "./EbcSectionShell";
import {
  EBC_SOURCE_KEYS,
  ebcStubSectionTitle,
  type EbcSourceKey,
} from "./ebc-utils";

type EbcStubSectionProps = {
  sourceKey: EbcSourceKey | string;
  block: LandingBlock;
  locale: "en" | "bn";
  toneIndex: number;
};

/**
 * Placeholder surface until remaining bespoke sections replace each stub.
 * Shows block heading when present so admin preview mirrors block data.
 */
function EbcStubSection({ sourceKey, block, locale, toneIndex }: EbcStubSectionProps) {
  const title = ebcStubSectionTitle(sourceKey, locale);
  const heading =
    "heading" in block && typeof block.heading === "string" ? block.heading.trim() : "";

  return (
    <EbcSectionShell toneIndex={toneIndex}>
      <div className="mx-auto w-full max-w-3xl px-4 sm:px-6">
        <p className="text-xs font-medium uppercase tracking-wide text-[var(--lp-muted)]">
          {title}
        </p>
        {heading ? (
          <h2 className="mt-2 text-xl font-semibold text-[var(--lp-text)] sm:text-2xl">
            {heading}
          </h2>
        ) : null}
        <p className="mt-3 text-sm text-[var(--lp-muted)]">
          {locale === "bn"
            ? "এই সেকশন শীঘ্রই যুক্ত হবে।"
            : "This section is coming soon."}
        </p>
      </div>
    </EbcSectionShell>
  );
}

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
  if (block.type === "faq" && sk === EBC_SOURCE_KEYS.faq) return true;
  if (block.type === "checkout" && sk === EBC_SOURCE_KEYS.checkout) return true;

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
 * Educational Book Commerce — bespoke renderer shell.
 *
 * Section flow (MVP):
 *   HERO → BENEFITS → BOOK PREVIEW → FAQ → CHECKOUT
 *
 * `sourceKey` routing:
 *   hero · benefits · preview (alias book-preview) · faq · checkout
 *
 * Unknown blocks fall through to the generic block list (e.g. trust metrics, CTA).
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
      } else {
        inner = (
          <EbcStubSection
            sourceKey={sourceKey}
            block={block}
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
      >
        {anchored}
      </BlockHighlightWrap>
    );
  });

  return <>{rendered}</>;
}
