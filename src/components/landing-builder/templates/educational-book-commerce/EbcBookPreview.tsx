"use client";

import { useMemo, useState } from "react";
import type { LandingBlock, LandingThemeLocale } from "@/lib/landing-blocks";
import type { LandingProduct } from "@/components/landing/types";
import { EditableText } from "@/components/landing-builder/edit/EditableText";
import { EditableMediaSlot } from "@/components/landing-builder/edit/EditableMediaSlot";
import { EditableProductImage } from "@/components/landing-builder/edit/EditableProductImage";
import {
  AddItemButton,
  RemoveItemButton,
} from "@/components/landing-builder/edit/EditableItemControls";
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
 * S3 — Book preview: horizontal scroll-snap carousel from block items or product images.
 * Tap any frame to open {@link BookPreviewLightbox}.
 */
export function EbcBookPreview({
  block,
  product,
  locale,
  toneIndex,
  previewViewport,
}: EbcBookPreviewProps) {
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const leading = ebcLeadingVar(locale);
  const compact = ebcPreferCompactLayout(previewViewport);
  const productLabel = locale === "bn" ? product.name : product.nameEn || product.name;

  const useBlockItems = block.items.length > 0;
  const productPreviewImages = ebcPreviewImages(product.images);

  const lightboxUrls = useMemo(() => {
    if (block.items.length > 0) {
      return block.items
        .map((item) => item.imageUrl?.trim() || "")
        .filter(Boolean);
    }
    return productPreviewImages;
  }, [block.items, productPreviewImages]);

  const swipeHintDefault =
    locale === "bn" ? "সোয়াইপ করে আরও পৃষ্ঠা দেখুন →" : "Swipe to see more pages →";
  const tapHintDefault =
    locale === "bn" ? "বড় করে দেখতে ছবিতে ট্যাপ করুন" : "Tap an image to enlarge";
  const swipeHint = block.badgeLabel?.trim() || swipeHintDefault;
  const tapHint = block.ctaLabel?.trim() || tapHintDefault;
  const emptyMsg =
    locale === "bn"
      ? "এখনও কোনো প্রিভিউ ছবি যুক্ত হয়নি।"
      : "No preview images have been added yet.";

  const headingNode = (
    <>
      <EditableText
        as="h2"
        blockId={block.id}
        path="heading"
        value={block.heading}
        hideWhenEmpty
        placeholder="Section heading"
        ariaLabel="Book preview heading"
        className="text-xl font-semibold text-[var(--lp-text)] sm:text-2xl"
        style={{ lineHeight: leading }}
      />
      <EditableText
        as="p"
        blockId={block.id}
        path="subheading"
        value={block.subheading}
        hideWhenEmpty
        placeholder="Subheading"
        ariaLabel="Book preview subheading"
        className={`text-sm text-[var(--lp-muted)] sm:text-base ${block.heading?.trim() ? "mt-2" : ""}`}
        style={{ lineHeight: leading }}
      />
    </>
  );

  if (lightboxUrls.length === 0) {
    return (
      <EbcSectionShell toneIndex={toneIndex}>
        <div className="mx-auto w-full max-w-3xl px-4 sm:px-6">
          {headingNode}
          <p
            className={`text-sm text-[var(--lp-muted)] ${block.heading?.trim() || block.subheading?.trim() ? "mt-4" : ""}`}
            style={{ lineHeight: leading }}
          >
            {emptyMsg}
          </p>
          {useBlockItems ? (
            <div className="mt-6 flex justify-center">
              <AddItemButton
                blockId={block.id}
                arrayPath="items"
                item={{ title: "Chapter", body: "Preview page", imageUrl: "" }}
                label="Add preview page"
              />
            </div>
          ) : null}
        </div>
      </EbcSectionShell>
    );
  }

  const frameWidth = compact
    ? "w-[min(17rem,78vw)]"
    : "w-[min(17rem,78vw)] sm:w-56 md:w-60";

  const hasHeading = Boolean(block.heading?.trim() || block.subheading?.trim());

  return (
    <>
      <EbcSectionShell toneIndex={toneIndex}>
        <div className="mx-auto w-full max-w-4xl min-w-0 px-4 sm:px-6" data-maslama-vc="book-preview">
          <div className="max-w-2xl">{headingNode}</div>

          <div
            className={`${hasHeading ? "mt-6 sm:mt-8" : ""} -mx-4 overflow-x-auto overscroll-x-contain px-4 touch-pan-x [-webkit-overflow-scrolling:touch] [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden`}
          >
            <ul
              className="flex snap-x snap-mandatory gap-3 pb-2 sm:gap-4"
              role="list"
              aria-label={locale === "bn" ? "বইয়ের প্রিভিউ ছবি" : "Book preview images"}
            >
              {useBlockItems
                ? block.items.map((item, i) => {
                    const src = item.imageUrl?.trim() || null;
                    const alt =
                      locale === "bn"
                        ? `${productLabel} — প্রিভিউ ${i + 1}`
                        : `${productLabel} — preview ${i + 1}`;
                    const enlargeLabel =
                      locale === "bn" ? `${alt} বড় করে দেখুন` : `Enlarge ${alt}`;

                    return (
                      <li key={i} className={`relative ${frameWidth} shrink-0 snap-center`}>
                        <RemoveItemButton blockId={block.id} arrayPath="items" index={i} />
                        <button
                          type="button"
                          onClick={() => setLightboxIndex(i)}
                          className="group block w-full rounded-[var(--lp-radius-md)] text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--lp-primary)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--lp-surface)]"
                          aria-label={enlargeLabel}
                        >
                          <EditableMediaSlot
                            blockId={block.id}
                            slot="ebc.preview.frame"
                            label={`Preview page ${i + 1}`}
                            src={src}
                            alt={alt}
                            priority={i === 0}
                            loading={i === 0 ? undefined : "lazy"}
                            className="w-full transition group-hover:brightness-[1.02] group-active:scale-[0.99]"
                            objectFit={item.imageObjectFit}
                            objectPosition={item.imageObjectPosition}
                            urlPath={`items.${i}.imageUrl`}
                            imageIdPath={`items.${i}.imageTenantImageId`}
                            fitPath={`items.${i}.imageObjectFit`}
                            positionPath={`items.${i}.imageObjectPosition`}
                            currentImageId={item.imageTenantImageId}
                          />
                        </button>
                        <EditableText
                          as="p"
                          blockId={block.id}
                          path={`items.${i}.title`}
                          value={item.title}
                          placeholder="Chapter title"
                          ariaLabel={`Preview page ${i + 1} title`}
                          className="mt-2 text-center text-xs font-semibold text-[var(--lp-text)]"
                        />
                        <EditableText
                          as="p"
                          blockId={block.id}
                          path={`items.${i}.body`}
                          value={item.body}
                          hideWhenEmpty
                          placeholder="Chapter note"
                          ariaLabel={`Preview page ${i + 1} note`}
                          className="mt-0.5 text-center text-[11px] text-[var(--lp-muted)]"
                        />
                      </li>
                    );
                  })
                : productPreviewImages.map((src, i) => {
                    const alt =
                      locale === "bn"
                        ? `${productLabel} — প্রিভিউ ${i + 1}`
                        : `${productLabel} — preview ${i + 1}`;
                    const enlargeLabel =
                      locale === "bn" ? `${alt} বড় করে দেখুন` : `Enlarge ${alt}`;

                    return (
                      <li key={`${src}-${i}`} className={`${frameWidth} shrink-0 snap-center`}>
                        <button
                          type="button"
                          onClick={() => setLightboxIndex(i)}
                          className="group block w-full rounded-[var(--lp-radius-md)] text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--lp-primary)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--lp-surface)]"
                          aria-label={enlargeLabel}
                        >
                          <EditableProductImage
                            src={src}
                            alt={alt}
                            className="w-full transition group-hover:brightness-[1.02] group-active:scale-[0.99]"
                          />
                        </button>
                      </li>
                    );
                  })}
            </ul>
          </div>

          <div className="mt-2 space-y-0.5 text-center">
            {lightboxUrls.length > 1 ? (
              <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--lp-muted)]">
                <EditableText
                  as="span"
                  blockId={block.id}
                  path="badgeLabel"
                  value={swipeHint}
                  placeholder={swipeHintDefault}
                  ariaLabel="Swipe hint"
                />
              </p>
            ) : null}
            <p className="text-xs text-[var(--lp-muted)]">
              <EditableText
                as="span"
                blockId={block.id}
                path="ctaLabel"
                value={tapHint}
                placeholder={tapHintDefault}
                ariaLabel="Tap hint"
              />
            </p>
          </div>

          {useBlockItems ? (
            <div className="mt-6 flex justify-center">
              <AddItemButton
                blockId={block.id}
                arrayPath="items"
                item={{ title: "Chapter", body: "Preview page", imageUrl: "" }}
                label="Add preview page"
              />
            </div>
          ) : null}
        </div>
      </EbcSectionShell>

      <BookPreviewLightbox
        images={lightboxUrls}
        initialIndex={lightboxIndex ?? 0}
        open={lightboxIndex !== null}
        onClose={() => setLightboxIndex(null)}
        productName={productLabel}
        locale={locale}
      />
    </>
  );
}
