"use client";

import type { LandingBlock, LandingThemeLocale } from "@/lib/landing-blocks";
import { LandingMediaSlot } from "@/components/landing-builder/LandingMediaSlot";
import { sltrGutter, sltrMax } from "./sltr-layout";

type HeroBlock = Extract<LandingBlock, { type: "hero" }>;

function checkoutHref(checkoutAnchorId: string | null): string {
  return checkoutAnchorId ? `#checkout-${checkoutAnchorId}` : "#";
}

/**
 * Editorial hero — asymmetric type + offset masthead; calm primary CTA, text secondary.
 */
export function SltrEditorialHero({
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
  const href = checkoutHref(checkoutAnchorId);
  const ctaLabel =
    block.ctaLabel?.trim() || (locale === "bn" ? "একটি ব্যাচ বেছে নিন" : "Choose a batch");
  const secondary =
    block.secondaryCtaLabel?.trim() ||
    (locale === "bn" ? "পণ্যের ছবি দেখুন" : "See the table");
  const banner = block.bannerUrl?.trim();

  const primaryClass =
    "inline-flex min-h-[48px] items-center justify-center rounded-[var(--lp-radius-md)] border border-[var(--lp-border)] bg-[var(--lp-conversion-cta-bg)] px-6 py-3 text-sm font-semibold text-[var(--lp-conversion-cta-text)] transition hover:opacity-[0.94]";
  const secondaryClass =
    "inline-flex min-h-[44px] items-center justify-center text-sm font-medium text-[var(--lp-muted)] underline decoration-[var(--lp-accent)] decoration-1 underline-offset-[6px] hover:text-[var(--lp-text)]";

  return (
    <header
      className="border-b border-[var(--lp-border)]/60 bg-[var(--lp-bg)] pb-12 pt-10 sm:pb-16 sm:pt-12 md:pb-20 md:pt-16"
      data-maslama-vc="hero"
    >
      <div className={`${sltrMax} ${sltrGutter}`}>
        <div
          className={
            mobilePreview
              ? "flex flex-col gap-10"
              : "grid items-end gap-10 md:grid-cols-12 md:gap-8 lg:gap-10"
          }
        >
          <div className={mobilePreview ? "min-w-0" : "min-w-0 md:col-span-7"}>
            {block.eyebrow ? (
              <p
                className="font-display text-[11px] font-medium uppercase tracking-[0.22em] text-[var(--lp-muted)]"
                style={{ lineHeight: leading }}
              >
                {block.eyebrow}
              </p>
            ) : null}
            <h1
              className="mt-3 max-w-[22ch] break-normal font-display font-semibold tracking-tight text-[var(--lp-text)] text-pretty sm:max-w-none"
              style={{
                fontSize: mobilePreview ? "var(--lp-text-3xl)" : "var(--lp-text-4xl)",
                lineHeight: locale === "bn" ? 1.12 : 1.06,
              }}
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
            <div className="mt-8 flex w-full max-w-lg flex-col gap-4 sm:flex-row sm:items-center sm:gap-6">
              <a href={href} className={primaryClass}>
                {ctaLabel}
              </a>
              <a href="#lp-showcase" className={secondaryClass}>
                {secondary}
              </a>
            </div>
          </div>

          <div
            className={
              mobilePreview
                ? "relative w-full min-w-0"
                : "relative min-w-0 md:col-span-5 md:justify-self-end md:pb-2"
            }
          >
            <div className={mobilePreview ? "" : "md:translate-x-1 md:-translate-y-2 lg:translate-x-2"}>
              <LandingMediaSlot
                slot="sltr.hero.masthead"
                src={banner || null}
                alt=""
                priority
                className="w-full"
                objectFit={block.bannerObjectFit}
                objectPosition={block.bannerObjectPosition}
              />
            </div>
            <p
              className="mt-3 max-w-xs font-display text-[11px] leading-relaxed text-[var(--lp-muted)]"
              style={{ lineHeight: leading }}
            >
              {locale === "bn"
                ? "ছবিটি আপনার ব্যাচের মতো নাও হতে পারে — আপলোড করে নিজের গল্প বলুন।"
                : "Your upload becomes the masthead — show the craft, not a stock cliché."}
            </p>
          </div>
        </div>
      </div>
    </header>
  );
}
