"use client";

import type { LandingBlock, LandingThemeLocale } from "@/lib/landing-blocks";
import { LandingMediaSlot } from "@/components/landing-builder/LandingMediaSlot";
import { stcGutter, stcImageFrame, stcMax } from "./stc-layout";

type HeroBlock = Extract<LandingBlock, { type: "hero" }>;

function checkoutHref(checkoutAnchorId: string | null): string {
  return checkoutAnchorId ? `#checkout-${checkoutAnchorId}` : "#";
}

/**
 * Authority hero — optional 21∶9 band above headline; optional 4∶5 product frame beside copy.
 */
export function StcAuthorityHero({
  block,
  checkoutAnchorId,
  locale,
  previewViewport,
}: {
  block: HeroBlock;
  checkoutAnchorId: string | null;
  locale: LandingThemeLocale;
  previewViewport?: "mobile" | "desktop";
}) {
  const leading = locale === "bn" ? "var(--lp-leading-bn)" : "var(--lp-leading-en)";
  const mobilePreview = previewViewport === "mobile";
  const primaryHref = checkoutHref(checkoutAnchorId);
  const ctaLabel =
    block.ctaLabel?.trim() || (locale === "bn" ? "নিরাপদে অর্ডার করুন" : "Order securely");
  const secondary =
    block.secondaryCtaLabel?.trim() ||
    (locale === "bn" ? "পণ্যের প্রমাণ দেখুন" : "See product proof");

  const banner = block.bannerUrl?.trim() || null;
  const showBand =
    block.imageSectionEnabled === true &&
    Boolean(block.imageSectionUrl?.trim());
  const showProduct = Boolean(banner);

  const primaryClass =
    "inline-flex min-h-[48px] w-full items-center justify-center rounded-[var(--lp-radius-md)] bg-[var(--lp-conversion-cta-bg)] px-6 py-3 text-sm font-semibold text-[var(--lp-conversion-cta-text)] transition hover:opacity-[0.94] sm:w-auto";
  const secondaryClass =
    "inline-flex min-h-[44px] items-center justify-center text-sm font-medium text-[var(--lp-muted)] underline decoration-[var(--lp-accent)] decoration-1 underline-offset-[6px] hover:text-[var(--lp-text)]";

  const copyOnly = !showProduct;

  return (
    <header
      className="border-b border-[var(--lp-border)]/60 bg-[var(--lp-bg)] pb-12 pt-10 sm:pb-16 sm:pt-12 md:pb-20 md:pt-14"
      data-maslama-vc="hero"
    >
      {showBand ? (
        <div
          className={`${stcMax} ${stcGutter} ${showProduct ? "mb-8 md:mb-10" : "mb-6 md:mb-8"}`}
          data-stc-hero-band
        >
          <div className={stcImageFrame}>
            <LandingMediaSlot
              slot="stc.hero.band"
              src={block.imageSectionUrl!.trim()}
              alt=""
              priority
              className="w-full"
              objectFit={block.imageSectionObjectFit}
              objectPosition={block.imageSectionObjectPosition}
            />
          </div>
        </div>
      ) : null}

      <div className={`${stcMax} ${stcGutter}`}>
        <div
          className={
            mobilePreview || copyOnly
              ? "flex flex-col gap-10"
              : "@container grid items-center gap-10 @lg:grid-cols-12 @lg:gap-12"
          }
        >
          <div
            className={
              mobilePreview || copyOnly ? "min-w-0" : "min-w-0 @lg:col-span-5"
            }
          >
            {block.eyebrow ? (
              <p
                className="font-display text-[11px] font-medium uppercase tracking-[0.18em] text-[var(--lp-muted)]"
                style={{ lineHeight: leading }}
              >
                {block.eyebrow}
              </p>
            ) : null}
            <h1
              className="mt-3 max-w-[26ch] break-normal font-display text-3xl font-semibold tracking-tight text-[var(--lp-text)] text-pretty sm:max-w-none sm:text-4xl @lg:max-w-none @lg:text-[2.35rem] @lg:leading-[1.08]"
              style={{ lineHeight: locale === "bn" ? 1.14 : 1.06 }}
            >
              {block.heading}
            </h1>
            {block.sub ? (
              <p
                className="mt-5 max-w-prose text-pretty text-[var(--lp-muted)]"
                style={{ fontSize: "var(--lp-text-lg)", lineHeight: leading }}
              >
                {block.sub}
              </p>
            ) : null}
            <div className="mt-8 flex w-full max-w-xl flex-col gap-4 sm:flex-row sm:items-center sm:gap-6">
              <a href={primaryHref} className={primaryClass}>
                {ctaLabel}
              </a>
              <a href="#lp-product-proof" className={secondaryClass}>
                {secondary}
              </a>
            </div>
          </div>

          {showProduct ? (
            <div
              className={
                mobilePreview
                  ? "w-full min-w-0"
                  : "min-w-0 w-full @lg:col-span-7 @lg:justify-self-end"
              }
            >
              <div className={`${stcImageFrame} p-1.5`}>
                <LandingMediaSlot
                  slot="stc.hero.product"
                  src={banner}
                  alt=""
                  priority={!showBand}
                  className="w-full"
                  objectFit={block.bannerObjectFit}
                  objectPosition={block.bannerObjectPosition}
                />
              </div>
              <p
                className="mt-3 text-pretty text-[var(--lp-muted)] [overflow-wrap:normal] [word-break:normal]"
                style={{
                  fontSize: "var(--lp-text-sm)",
                  lineHeight: leading,
                }}
              >
                {locale === "bn"
                  ? "ছবি আপলোড করলে আপনার প্যাকেজিং ও ব্র্যান্ডিং দেখানো যাবে — স্টক ছবি নয়, বিশ্বাস বাড়ে।"
                  : "Upload your pack shot—authentic framing beats stock clichés for trust."}
              </p>
            </div>
          ) : null}
        </div>
      </div>
    </header>
  );
}
