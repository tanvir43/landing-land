"use client";

import { useState } from "react";
import type { LandingBlock, LandingThemeLocale } from "@/lib/landing-blocks";
import type { LandingProduct } from "@/components/landing/types";
import { LandingMediaSlot } from "@/components/landing-builder/LandingMediaSlot";
import { BookPreviewLightbox } from "@/components/landing/BookPreviewLightbox";
import { EbcSectionShell } from "./EbcSectionShell";
import { ebcLeadingVar, ebcPreferCompactLayout } from "./ebc-utils";

type Block = Extract<LandingBlock, { type: "package-grid" }>;

/** Preview rail uses `images[1..]`; single-image products fall back to `[0]`. */
export function ebcPreviewImages(images: string[]): string[] {
  const urls = images.map((u) => (typeof u === "string" ? u.trim() : "")).filter(Boolean);
  if (urls.length === 0) return [];
  if (urls.length === 1) return urls;
  return urls.slice(1);
}

type EbcBookPreviewProps = {
  block: Block;
  product: LandingProduct;
  locale: LandingThemeLocale;
  toneIndex: number;
  previewViewport?: "mobile" | "desktop";
};

/**
 * S3 — Book preview: horizontal scroll-snap carousel from product images.
 * Tap any frame to open {@link BookPreviewLightbox}.
 */
export function EbcBookPreview({
  block,
  product,
  locale,
  toneIndex,
  previewViewport,
}: EbcBookPreviewProps) {
  const previewImages = ebcPreviewImages(product.images);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const leading = ebcLeadingVar(locale);
  const compact = ebcPreferCompactLayout(previewViewport);
  const productLabel = locale === "bn" ? product.name : product.nameEn || product.name;

  const swipeHint =
    locale === "bn" ? "সোয়াইপ করে আরও পৃষ্ঠা দেখুন →" : "Swipe to see more pages →";
  const tapHint =
    locale === "bn" ? "বড় করে দেখতে ছবিতে ট্যাপ করুন" : "Tap an image to enlarge";
  const emptyMsg =
    locale === "bn"
      ? "এখনও কোনো প্রিভিউ ছবি যুক্ত হয়নি।"
      : "No preview images have been added yet.";

  const heading = block.heading?.trim() ?? "";
  const subheading = block.subheading?.trim() ?? "";

  if (previewImages.length === 0) {
    return (
      <EbcSectionShell toneIndex={toneIndex}>
        <div className="mx-auto w-full max-w-3xl px-4 sm:px-6">
          {heading ? (
            <h2
              className="text-xl font-semibold text-[var(--lp-text)] sm:text-2xl"
              style={{ lineHeight: leading }}
            >
              {heading}
            </h2>
          ) : null}
          {subheading ? (
            <p
              className="mt-2 text-sm text-[var(--lp-muted)] sm:text-base"
              style={{ lineHeight: leading }}
            >
              {subheading}
            </p>
          ) : null}
          <p className="mt-4 text-sm text-[var(--lp-muted)]" style={{ lineHeight: leading }}>
            {emptyMsg}
          </p>
        </div>
      </EbcSectionShell>
    );
  }

  const frameWidth = compact
    ? "w-[min(17rem,78vw)]"
    : "w-[min(17rem,78vw)] sm:w-56 md:w-60";

  return (
    <>
      <EbcSectionShell toneIndex={toneIndex}>
        <div className="mx-auto w-full max-w-4xl min-w-0 px-4 sm:px-6" data-maslama-vc="book-preview">
          <div className="max-w-2xl">
            {heading ? (
              <h2
                className="text-xl font-semibold text-[var(--lp-text)] sm:text-2xl"
                style={{ lineHeight: leading }}
              >
                {heading}
              </h2>
            ) : null}
            {subheading ? (
              <p
                className={`text-sm text-[var(--lp-muted)] sm:text-base ${heading ? "mt-2" : ""}`}
                style={{ lineHeight: leading }}
              >
                {subheading}
              </p>
            ) : null}
          </div>

          <div
            className={`${heading || subheading ? "mt-6 sm:mt-8" : ""} -mx-4 overflow-x-auto overscroll-x-contain px-4 touch-pan-x [-webkit-overflow-scrolling:touch] [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden`}
          >
            <ul
              className="flex snap-x snap-mandatory gap-3 pb-2 sm:gap-4"
              role="list"
              aria-label={locale === "bn" ? "বইয়ের প্রিভিউ ছবি" : "Book preview images"}
            >
              {previewImages.map((src, i) => {
                const alt =
                  locale === "bn"
                    ? `${productLabel} — প্রিভিউ ${i + 1}`
                    : `${productLabel} — preview ${i + 1}`;
                const enlargeLabel =
                  locale === "bn"
                    ? `${alt} বড় করে দেখুন`
                    : `Enlarge ${alt}`;

                return (
                  <li key={`${src}-${i}`} className={`${frameWidth} shrink-0 snap-center`}>
                    <button
                      type="button"
                      onClick={() => setLightboxIndex(i)}
                      className="group block w-full rounded-[var(--lp-radius-md)] text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--lp-primary)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--lp-surface)]"
                      aria-label={enlargeLabel}
                    >
                      <LandingMediaSlot
                        slot="ebc.preview.frame"
                        src={src}
                        alt={alt}
                        priority={i === 0}
                        loading={i === 0 ? undefined : "lazy"}
                        className="w-full transition group-hover:brightness-[1.02] group-active:scale-[0.99]"
                      />
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>

          <div className="mt-2 space-y-0.5 text-center">
            {previewImages.length > 1 ? (
              <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--lp-muted)]">
                {swipeHint}
              </p>
            ) : null}
            <p className="text-xs text-[var(--lp-muted)]">{tapHint}</p>
          </div>
        </div>
      </EbcSectionShell>

      <BookPreviewLightbox
        images={previewImages}
        initialIndex={lightboxIndex ?? 0}
        open={lightboxIndex !== null}
        onClose={() => setLightboxIndex(null)}
        productName={productLabel}
        locale={locale}
      />
    </>
  );
}
