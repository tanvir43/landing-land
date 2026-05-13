"use client";

import type { LandingBlock, LandingThemeLocale } from "@/lib/landing-blocks";
import { LandingMediaSlot } from "@/components/landing-builder/LandingMediaSlot";
import { fdfContainer } from "./fdf-layout";

type HeroBlock = Extract<LandingBlock, { type: "hero" }>;

function checkoutHref(checkoutAnchorId: string | null): string {
  return checkoutAnchorId ? `#checkout-${checkoutAnchorId}` : "#";
}

/**
 * Structured promo hero — one focal CTA (primary), secondary as quiet link; accent used as a single accent rule.
 */
export function FdfPromoHero({
  block,
  checkoutAnchorId,
  locale,
  hasBundles,
  previewViewport,
}: {
  block: HeroBlock;
  checkoutAnchorId: string | null;
  locale: LandingThemeLocale;
  hasBundles: boolean;
  previewViewport?: "mobile" | "desktop";
}) {
  const mobilePreview = previewViewport === "mobile";
  const leading = locale === "bn" ? "var(--lp-leading-bn)" : "var(--lp-leading-en)";
  const href = checkoutHref(checkoutAnchorId);
  const ctaLabel = block.ctaLabel?.trim() || (locale === "bn" ? "অর্ডার করুন" : "Order now");
  const secondaryLabel =
    block.secondaryCtaLabel?.trim() ||
    (locale === "bn" ? "কম্বো দেখুন" : "View bundles");
  const banner = block.bannerUrl?.trim();

  const dp = block.fdfDealPanel;
  const dealEyebrow =
    dp?.eyebrow?.trim() || (locale === "bn" ? "অফার সারাংশ" : "Offer summary");
  const dealTitle = dp?.title?.trim() || (locale === "bn" ? "কম্বো মূল্য" : "Bundle price");
  const dealCompare =
    dp?.compareLine?.trim() || (locale === "bn" ? "রিটেল তুলনা" : "Retail compare");
  const dealFooter =
    dp?.footer?.trim() ||
    (locale === "bn" ? "COD যেখানে উপলব্ধ · দ্রুত কনফার্মেশন" : "COD where available · fast confirmation");

  const primaryCta =
    "inline-flex min-h-[48px] w-full items-center justify-center rounded-[var(--lp-radius-md)] bg-[var(--lp-conversion-cta-bg)] px-5 py-3 text-sm font-semibold text-[var(--lp-conversion-cta-text)] transition hover:opacity-95 sm:w-auto sm:min-w-[11rem]";

  const secondaryCta =
    "inline-flex min-h-[44px] w-full items-center justify-center text-sm font-semibold text-[var(--lp-muted)] underline decoration-[var(--lp-border)] decoration-2 underline-offset-[6px] transition hover:text-[var(--lp-text)] sm:w-auto";

  const dealPanel = (
    <aside
      className="flex min-w-0 flex-col justify-between rounded-[var(--lp-radius-lg)] border border-[var(--lp-border)] bg-[var(--lp-surface)] p-4 shadow-sm sm:p-5"
      aria-hidden
    >
      <div className="border-l-2 border-[var(--lp-accent)] pl-3">
        <p className="font-display text-[10px] font-semibold uppercase tracking-[0.18em] text-[var(--lp-muted)]">
          {dealEyebrow}
        </p>
        <p
          className="mt-2 tabular-nums font-display text-xl font-bold tracking-tight text-[var(--lp-text)] sm:text-2xl"
          style={{ lineHeight: 1.2 }}
        >
          {dealTitle}
        </p>
        <p className="mt-1 text-xs text-[var(--lp-muted)] line-through">{dealCompare}</p>
      </div>
      <p className="mt-4 text-[11px] font-medium leading-snug text-[var(--lp-muted)]">
        {dealFooter}
      </p>
    </aside>
  );

  const copyColumn = (
    <div className={`min-w-0 ${mobilePreview ? "max-w-full" : "max-w-xl"}`}>
      {block.eyebrow ? (
        <p
          className="font-display text-[10px] font-semibold uppercase tracking-[0.2em] text-[var(--lp-muted)]"
          style={{ lineHeight: leading }}
        >
          {block.eyebrow}
        </p>
      ) : null}
      <h1
        className="mt-2 break-words font-display font-bold tracking-tight text-[var(--lp-text)] text-pretty"
        style={{ fontSize: "var(--lp-text-3xl)", lineHeight: 1.12 }}
      >
        {block.heading}
      </h1>
      {block.sub ? (
        <p
          className="mt-3 max-w-prose break-words text-[var(--lp-text)]"
          style={{ fontSize: "var(--lp-text-base)", lineHeight: leading, opacity: 0.82 }}
        >
          {block.sub}
        </p>
      ) : null}
      <div className="mt-6 flex w-full max-w-md flex-col gap-3 sm:flex-row sm:items-center">
        <a href={href} className={primaryCta}>
          {ctaLabel}
        </a>
        {hasBundles ? (
          <a href="#lp-bundles" className={secondaryCta}>
            {secondaryLabel}
          </a>
        ) : null}
      </div>
    </div>
  );

  if (banner) {
    return (
      <div className="w-full min-w-0 overflow-x-hidden" data-maslama-vc="hero">
        <div className="relative w-full min-w-0 overflow-hidden bg-[var(--lp-surface-alt)]">
          <div className="relative mx-auto w-full max-w-none">
            <LandingMediaSlot
              slot="fdf.hero.offer"
              src={banner}
              alt=""
              priority
              className="mx-auto w-full"
              objectFit={block.bannerObjectFit}
              objectPosition={block.bannerObjectPosition}
            />
            <div className="pointer-events-none absolute inset-0 z-[8] bg-[var(--lp-bg)]/25" />
          </div>
        </div>
        <div className={`${fdfContainer} py-7 sm:py-9`}>
          <div className="grid items-start gap-8 md:grid-cols-12 md:gap-10">
            <div className="min-w-0 md:col-span-7">{copyColumn}</div>
            <div className="min-w-0 md:col-span-5">{dealPanel}</div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full min-w-0 overflow-x-hidden" data-maslama-vc="hero">
      <div className="relative w-full min-w-0 overflow-hidden bg-[var(--lp-surface-alt)]">
        <div className="relative mx-auto w-full max-w-none">
          <LandingMediaSlot
            slot="fdf.hero.offer"
            src={null}
            alt=""
            priority
            className="mx-auto w-full"
            objectFit={block.bannerObjectFit}
            objectPosition={block.bannerObjectPosition}
          />
          <div className="pointer-events-none absolute inset-0 z-[8] bg-[var(--lp-bg)]/25" />
        </div>
      </div>
      <div className={`${fdfContainer} py-7 sm:py-9`}>
        <div className="grid items-start gap-8 md:grid-cols-12 md:gap-10">
          <div className="min-w-0 md:col-span-7">{copyColumn}</div>
          <div className="min-w-0 md:col-span-5">{dealPanel}</div>
        </div>
      </div>
    </div>
  );
}
