"use client";

import type { LandingBlock, LandingThemeLocale } from "@/lib/landing-blocks";
import { landingImageObjectClassName } from "@/lib/landing-image-display";
import { OptimizedImage } from "@/components/landing-builder/OptimizedImage";

type HeroBlock = Extract<LandingBlock, { type: "hero" }>;

function checkoutHref(checkoutAnchorId: string | null): string {
  return checkoutAnchorId ? `#checkout-${checkoutAnchorId}` : "#";
}

/**
 * Compact asymmetric hero — never the generic centered overlay stack.
 */
export function MfcHero({
  block,
  checkoutAnchorId,
  locale,
  hasShowcase,
  previewViewport,
}: {
  block: HeroBlock;
  checkoutAnchorId: string | null;
  locale: LandingThemeLocale;
  hasShowcase: boolean;
  /** When `"mobile"`, keep full-width hero copy in the admin preview even if the browser viewport is wide (media queries still match `md`). */
  previewViewport?: "mobile" | "desktop";
}) {
  const mobilePreview = previewViewport === "mobile";
  const leading = locale === "bn" ? "var(--lp-leading-bn)" : "var(--lp-leading-en)";
  const href = checkoutHref(checkoutAnchorId);
  const ctaLabel = block.ctaLabel?.trim() || (locale === "bn" ? "অর্ডার করুন" : "Order now");
  const banner = block.bannerUrl?.trim();
  const imageSectionUrl = block.imageSectionUrl?.trim();
  const splitProduct =
    Boolean(banner) &&
    Boolean(block.imageSectionEnabled) &&
    Boolean(imageSectionUrl) &&
    !block.videoEnabled;

  const bannerFit = landingImageObjectClassName(block.bannerObjectFit, block.bannerObjectPosition);
  const sectionFit = landingImageObjectClassName(
    block.imageSectionObjectFit,
    block.imageSectionObjectPosition,
  );

  const primaryBtnClass =
    "inline-flex min-h-[48px] w-full items-center justify-center rounded-[var(--lp-radius-md)] bg-[var(--lp-primary)] px-5 py-3 text-sm font-semibold text-[var(--lp-primary-ink)] transition hover:opacity-95 sm:w-auto sm:min-w-[11rem]";

  const secondaryClass =
    "inline-flex min-h-[44px] items-center justify-center text-sm font-semibold text-[var(--lp-muted)] underline decoration-[var(--lp-primary)] decoration-2 underline-offset-4 hover:text-[var(--lp-text)]";

  const columnBorder =
    "relative border-l-[3px] border-[var(--lp-primary)] pl-4 sm:pl-5";
  const noBannerColumnMax = mobilePreview
    ? `w-full max-w-full ${columnBorder}`
    : `max-w-[min(100%,42rem)] md:max-w-[58%] ${columnBorder}`;

  if (!banner) {
    return (
      <div className="mx-auto min-w-0 max-w-6xl px-4 sm:px-6">
        <div className={noBannerColumnMax}>
          {block.eyebrow ? (
            <p
              className="font-display text-[10px] font-semibold uppercase tracking-[0.28em] text-[var(--lp-muted)]"
              style={{ lineHeight: leading }}
            >
              {block.eyebrow}
            </p>
          ) : null}
          <h1
            className="mt-2 break-normal font-display font-bold tracking-tight text-[var(--lp-text)] text-pretty"
            style={{ fontSize: "var(--lp-text-4xl)", lineHeight: 1.08 }}
          >
            {block.heading}
          </h1>
          {block.sub ? (
            <p
              className="mt-3 max-w-prose break-normal text-[var(--lp-muted)]"
              style={{ fontSize: "var(--lp-text-lg)", lineHeight: leading }}
            >
              {block.sub}
            </p>
          ) : null}
          <div className="mt-6 flex w-full max-w-md flex-col gap-3 sm:flex-row sm:items-center">
            <a href={href} className={primaryBtnClass}>
              {ctaLabel}
            </a>
            {hasShowcase ? (
              <a href="#lp-showcase" className={secondaryClass}>
                {locale === "bn" ? "পণ্য দেখুন" : "View picks"}
              </a>
            ) : null}
          </div>
        </div>
      </div>
    );
  }

  if (splitProduct) {
    return (
      <div className="mx-auto min-w-0 max-w-6xl px-4 sm:px-6">
        <div className="grid items-start gap-6 md:grid-cols-12 md:gap-8">
          <div className="relative min-h-0 md:col-span-5">
            <div className="relative aspect-[4/5] w-full max-h-[min(70vh,520px)] overflow-hidden rounded-[var(--lp-radius-lg)] bg-[var(--lp-surface-alt)]">
              <OptimizedImage
                src={banner!}
                alt=""
                fill
                className={bannerFit}
                sizes="(min-width: 768px) 38vw, 100vw"
                quality={88}
                priority
              />
            </div>
            <div className="relative mt-3 aspect-[16/9] w-full overflow-hidden rounded-[var(--lp-radius-md)] bg-[var(--lp-surface-alt)] md:mt-4">
              <OptimizedImage
                src={imageSectionUrl!}
                alt=""
                fill
                className={sectionFit}
                sizes="(min-width: 768px) 38vw, 100vw"
                quality={85}
                loading="lazy"
              />
            </div>
          </div>
          <div className="min-w-0 md:col-span-7 md:pt-1">
            {block.eyebrow ? (
              <p
                className="font-display text-[10px] font-semibold uppercase tracking-[0.28em] text-[var(--lp-muted)]"
                style={{ lineHeight: leading }}
              >
                {block.eyebrow}
              </p>
            ) : null}
            <h1
              className="mt-2 break-normal font-display font-bold tracking-tight text-[var(--lp-text)] text-pretty"
              style={{ fontSize: "var(--lp-text-4xl)", lineHeight: 1.08 }}
            >
              {block.heading}
            </h1>
            {block.sub ? (
              <p
                className="mt-3 max-w-xl break-normal text-[var(--lp-muted)]"
                style={{ fontSize: "var(--lp-text-lg)", lineHeight: leading }}
              >
                {block.sub}
              </p>
            ) : null}
            <div className="mt-6 flex w-full max-w-lg flex-col gap-3 sm:flex-row sm:items-center">
              <a href={href} className={primaryBtnClass}>
                {ctaLabel}
              </a>
              {hasShowcase ? (
                <a href="#lp-showcase" className={secondaryClass}>
                  {locale === "bn" ? "আরও পণ্য" : "More items"}
                </a>
              ) : null}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full min-w-0">
      <div className="relative aspect-[21/9] w-full min-h-[7.5rem] overflow-hidden bg-[var(--lp-surface-alt)] sm:min-h-[9rem]">
        <OptimizedImage
          src={banner}
          alt=""
          fill
          className={bannerFit}
          sizes="100vw"
          quality={88}
          priority
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[var(--lp-bg)]/80 via-transparent to-transparent" />
      </div>
      <div className="mx-auto min-w-0 max-w-6xl px-4 pb-1 pt-5 sm:px-6 sm:pt-6">
        <div
          className={
            mobilePreview
              ? "max-w-full"
              : "max-w-2xl md:mr-auto md:max-w-[min(42rem,55%)]"
          }
        >
          {block.eyebrow ? (
            <p
              className="font-display text-[10px] font-semibold uppercase tracking-[0.28em] text-[var(--lp-muted)]"
              style={{ lineHeight: leading }}
            >
              {block.eyebrow}
            </p>
          ) : null}
          <h1
            className="mt-2 break-normal font-display font-bold tracking-tight text-[var(--lp-text)] text-pretty"
            style={{ fontSize: "var(--lp-text-3xl)", lineHeight: 1.1 }}
          >
            {block.heading}
          </h1>
          {block.sub ? (
            <p
              className="mt-3 max-w-prose break-normal text-[var(--lp-muted)]"
              style={{ fontSize: "var(--lp-text-base)", lineHeight: leading }}
            >
              {block.sub}
            </p>
          ) : null}
          <div className="mt-5 flex w-full max-w-md flex-col gap-3 sm:flex-row sm:items-center">
            <a href={href} className={primaryBtnClass}>
              {ctaLabel}
            </a>
            {hasShowcase ? (
              <a href="#lp-showcase" className={secondaryClass}>
                {locale === "bn" ? "পণ্য দেখুন" : "Browse rail"}
              </a>
            ) : null}
          </div>
        </div>
      </div>
    </div>
  );
}
