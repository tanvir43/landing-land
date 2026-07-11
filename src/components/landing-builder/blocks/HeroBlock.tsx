"use client";

import type { LandingBlock, HeroBannerHeight } from "@/lib/landing-blocks";
import type { LandingImageObjectFit, LandingImageObjectPosition } from "@/lib/landing-image-display";
import type { LandingProduct } from "@/components/landing/types";
import { landingImageObjectClassName } from "@/lib/landing-image-display";
import { OptimizedImage } from "@/components/landing-builder/OptimizedImage";
import { LANDING_MEDIA_PLACEHOLDER_PATH } from "@/lib/landing-media-placeholder";
import { blockCtaButtonStyle } from "@/lib/cta-button-style";
import { heroBannerOverlayClass } from "@/lib/hero-banner";
import { toVideoEmbedSrc } from "@/lib/video-embed";
import type { LandingMediaSlotId } from "@/lib/landing-media-slots";
import { EditableText } from "@/components/landing-builder/edit/EditableText";
import { EditableMediaSlot } from "@/components/landing-builder/edit/EditableMediaSlot";
import { LandingProductPrice } from "@/components/landing-builder/LandingProductPrice";

function stackedHeroBannerSlot(bannerHeight?: HeroBannerHeight): LandingMediaSlotId {
  return bannerHeight === "lg" ? "commerce.hero.bannerTall" : "commerce.hero.banner";
}

function HeroVideoSection({
  embedSrc,
  preview,
  videoEnabled,
  videoUrl,
}: {
  embedSrc: string | null;
  preview?: boolean;
  videoEnabled?: boolean;
  videoUrl?: string;
}) {
  if (embedSrc) {
    return (
      <section className="border-y border-[var(--lp-border)] bg-neutral-950">
        <div className="mx-auto max-w-5xl px-4 py-8 sm:py-10">
          <div className="relative aspect-video w-full overflow-hidden rounded-xl bg-black shadow-lg">
            <iframe
              src={embedSrc}
              className="absolute inset-0 h-full w-full"
              title="Product video"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              allowFullScreen
              loading="lazy"
            />
          </div>
        </div>
      </section>
    );
  }
  if (preview && videoEnabled && videoUrl?.trim()) {
    return (
      <section className="border-y border-amber-200/60 bg-amber-50/80 px-4 py-3 text-center text-xs text-amber-900">
        Video URL could not be embedded. Use a standard YouTube or Vimeo link.
      </section>
    );
  }
  if (preview && videoEnabled) {
    return (
      <section className="border-y border-[var(--lp-border)] bg-[var(--lp-surface-alt)] px-4 py-3 text-center text-xs text-[var(--lp-muted)]">
        Add a YouTube or Vimeo URL to show the video section.
      </section>
    );
  }
  return null;
}

function HeroImageSection({
  imageUrl,
  imageSectionEnabled,
  imageSizes,
  objectFit,
  objectPosition,
}: {
  imageUrl?: string;
  imageSectionEnabled?: boolean;
  imageSizes: string;
  objectFit?: LandingImageObjectFit;
  objectPosition?: LandingImageObjectPosition;
}) {
  const trimmed = imageUrl?.trim();
  const imgClass = landingImageObjectClassName(objectFit, objectPosition);
  if (trimmed) {
    return (
      <section className="border-y border-[var(--lp-border)] bg-[var(--lp-surface-alt)]">
        <div className="mx-auto max-w-5xl px-4 py-8 sm:py-10">
          <div className="relative aspect-[16/10] w-full overflow-hidden rounded-xl bg-[var(--lp-surface-alt)] shadow-lg">
            <OptimizedImage
              src={trimmed}
              alt=""
              fill
              className={imgClass}
              sizes={imageSizes}
              quality={90}
              loading="lazy"
            />
          </div>
        </div>
      </section>
    );
  }
  if (imageSectionEnabled) {
    return (
      <section className="border-y border-[var(--lp-border)] bg-[var(--lp-surface-alt)]">
        <div className="mx-auto max-w-5xl px-4 py-8 sm:py-10">
          <div className="relative aspect-[16/10] w-full overflow-hidden rounded-xl bg-[var(--lp-surface-alt)] shadow-lg">
            <OptimizedImage
              src={LANDING_MEDIA_PLACEHOLDER_PATH}
              alt=""
              fill
              className="object-cover object-center opacity-[0.68]"
              sizes={imageSizes}
              quality={85}
              loading="lazy"
            />
          </div>
        </div>
      </section>
    );
  }
  return null;
}

export function HeroBlock({
  block,
  checkoutAnchorId,
  preview,
  previewViewport,
  fallbackBannerUrl,
  product,
}: {
  block: Extract<LandingBlock, { type: "hero" }>;
  checkoutAnchorId: string | null;
  preview?: boolean;
  previewViewport?: "mobile" | "desktop";
  /** Used when the block has no `bannerUrl` (e.g. admin preview + product image). */
  fallbackBannerUrl?: string | null;
  product?: LandingProduct;
  /** @deprecated theme-aware tokens now drive dark mode; retained for call-site compatibility. */
  isDark?: boolean;
}) {
  const href = checkoutAnchorId ? `#checkout-${checkoutAnchorId}` : "#";
  const imageSizes =
    preview && previewViewport === "desktop"
      ? "768px"
      : preview
        ? "390px"
        : "100vw";

  const layout = block.layout ?? "overlay";
  const embedSrc =
    block.videoEnabled === true ? toVideoEmbedSrc(block.videoUrl) : null;

  const videoSection = (
    <HeroVideoSection
      embedSrc={embedSrc}
      preview={preview}
      videoEnabled={block.videoEnabled}
      videoUrl={block.videoUrl}
    />
  );

  const imageSection =
    block.imageSectionEnabled === true ? (
      <HeroImageSection
        imageUrl={block.imageSectionUrl}
        imageSectionEnabled={block.imageSectionEnabled}
        imageSizes={imageSizes}
        objectFit={block.imageSectionObjectFit}
        objectPosition={block.imageSectionObjectPosition}
      />
    ) : null;

  const ctaBtnStyle = blockCtaButtonStyle(block);
  const ctaClass = `inline-block rounded-xl px-6 py-3 text-sm font-bold shadow-lg transition hover:opacity-90 ${
    ctaBtnStyle ? "" : "bg-[var(--lp-accent)] text-[var(--lp-accent-ink)]"
  }`;

  const bannerSrc =
    block.bannerUrl?.trim() ||
    (typeof fallbackBannerUrl === "string" ? fallbackBannerUrl.trim() : "") ||
    null;

  const priceNode =
    block.showProductPrice === true && product && product.price > 0 ? (
      <LandingProductPrice
        product={product}
        className={
          layout === "overlay"
            ? "mt-4 font-display text-xl font-bold text-white sm:text-2xl [text-shadow:0_1px_12px_rgba(0,0,0,0.45)]"
            : "mt-4 font-display text-xl font-bold text-[var(--lp-primary)] sm:text-2xl"
        }
        compareClassName={
          layout === "overlay"
            ? "ml-2 text-base font-normal text-white/75 line-through [text-shadow:0_1px_8px_rgba(0,0,0,0.35)]"
            : "ml-2 text-base font-normal text-[var(--lp-muted)] line-through"
        }
      />
    ) : null;

  if (layout === "stacked") {
    return (
      <>
        <header className="relative w-full overflow-hidden">
          <EditableMediaSlot
            blockId={block.id}
            slot={stackedHeroBannerSlot(block.bannerHeight)}
            label="Hero banner"
            src={bannerSrc}
            alt=""
            priority
            className="w-full"
            objectFit={block.bannerObjectFit}
            objectPosition={block.bannerObjectPosition}
            urlPath="bannerUrl"
            imageIdPath="bannerTenantImageId"
            fitPath="bannerObjectFit"
            positionPath="bannerObjectPosition"
            currentImageId={block.bannerTenantImageId}
          />
          {imageSection}
          <div className="border-b border-[var(--lp-border)] bg-[var(--lp-surface)]">
            <div className="relative mx-auto max-w-5xl px-4 py-10 sm:py-14">
              <EditableText
                as="p"
                blockId={block.id}
                path="eyebrow"
                value={block.eyebrow}
                hideWhenEmpty
                placeholder="Eyebrow"
                ariaLabel="Hero eyebrow"
                className="text-sm font-medium uppercase tracking-[0.2em] text-[var(--lp-primary)]"
              />
              <EditableText
                as="h1"
                blockId={block.id}
                path="heading"
                value={block.heading}
                placeholder="Hero heading"
                ariaLabel="Hero heading"
                className="mt-3 break-words font-bengali text-3xl font-bold leading-tight text-[var(--lp-primary)] sm:text-4xl lg:text-5xl"
              />
              <EditableText
                as="p"
                blockId={block.id}
                path="sub"
                value={block.sub}
                hideWhenEmpty
                multiline
                placeholder="Supporting text"
                ariaLabel="Hero supporting text"
                className="mt-4 max-w-3xl break-words text-lg text-[var(--lp-muted)]"
              />
              {priceNode}
              <div className="mt-8">
                <a href={href} className={ctaClass} style={ctaBtnStyle}>
                  <EditableText
                    as="span"
                    blockId={block.id}
                    path="ctaLabel"
                    value={block.ctaLabel ?? "Order now"}
                    placeholder="Button label"
                    ariaLabel="Hero button label"
                  />
                </a>
              </div>
            </div>
          </div>
        </header>
        {videoSection}
      </>
    );
  }

  return (
    <>
      {imageSection}
      <header className="relative overflow-hidden">
        {bannerSrc ? (
          <div className="absolute inset-0">
            <OptimizedImage
              src={bannerSrc}
              alt=""
              fill
              className={landingImageObjectClassName(block.bannerObjectFit, block.bannerObjectPosition)}
              priority
              sizes={imageSizes}
              quality={90}
            />
            <div className={`absolute inset-0 ${heroBannerOverlayClass(block.overlay)}`} />
          </div>
        ) : (
          <div className="absolute inset-0">
            <OptimizedImage
              src={LANDING_MEDIA_PLACEHOLDER_PATH}
              alt=""
              fill
              className="object-cover object-center opacity-[0.72]"
              priority
              sizes={imageSizes}
              quality={85}
            />
            <div className={`absolute inset-0 ${heroBannerOverlayClass(block.overlay)}`} />
          </div>
        )}
        <div className="relative mx-auto max-w-5xl px-4 py-16 sm:py-24 lg:py-28">
          <EditableText
            as="p"
            blockId={block.id}
            path="eyebrow"
            value={block.eyebrow}
            hideWhenEmpty
            placeholder="Eyebrow"
            ariaLabel="Hero eyebrow"
            className="text-sm font-medium uppercase tracking-[0.2em] text-[var(--lp-accent)] [text-shadow:0_1px_12px_rgba(0,0,0,0.55)]"
          />
          <EditableText
            as="h1"
            blockId={block.id}
            path="heading"
            value={block.heading}
            placeholder="Hero heading"
            ariaLabel="Hero heading"
            className="mt-4 break-words font-bengali text-3xl font-bold leading-tight text-white sm:text-4xl lg:text-5xl [text-shadow:0_2px_28px_rgba(0,0,0,0.5)]"
          />
          <EditableText
            as="p"
            blockId={block.id}
            path="sub"
            value={block.sub}
            hideWhenEmpty
            multiline
            placeholder="Supporting text"
            ariaLabel="Hero supporting text"
            className="mt-4 max-w-xl break-words text-lg text-white/95 [text-shadow:0_1px_18px_rgba(0,0,0,0.45)]"
          />
          {priceNode}
          <div className="mt-8">
            <a href={href} className={ctaClass} style={ctaBtnStyle}>
              <EditableText
                as="span"
                blockId={block.id}
                path="ctaLabel"
                value={block.ctaLabel ?? "Order now"}
                placeholder="Button label"
                ariaLabel="Hero button label"
              />
            </a>
          </div>
        </div>
      </header>
      {videoSection}
    </>
  );
}
