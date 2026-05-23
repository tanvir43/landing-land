"use client";

import { motion, useReducedMotion } from "framer-motion";
import {
  ShoppingBag,
  ShieldCheck,
  Truck,
  Wallet,
  BadgeCheck,
  Sparkles,
} from "lucide-react";
import type { LandingBlock, LandingThemeLocale } from "@/lib/landing-blocks";
import { VsfHeroMedia } from "./VsfHeroMedia";
import {
  vsfBadgeOffer,
  vsfBadgeTrending,
  vsfCtaOutlineOnDark,
  vsfCtaPrimary,
  vsfEyebrow,
  vsfGutter,
  vsfH1,
  vsfPriceHuge,
  vsfPriceStrike,
  vsfTrustChipDark,
} from "./vsf-layout";
import {
  vsfCheckoutHref,
  vsfDefaultHeroCta,
  vsfLeadingVar,
  vsfPreferCompactLayout,
  vsfSectionAnchor,
} from "./vsf-utils";

type HeroBlock = Extract<LandingBlock, { type: "hero" }>;

export function VsfVideoHero({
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
  const reduced = useReducedMotion();
  const compact = vsfPreferCompactLayout(previewViewport);
  const leading = vsfLeadingVar(locale);
  const defaults = vsfDefaultHeroCta(locale);
  const href = vsfCheckoutHref(checkoutAnchorId);
  const ctaLabel = block.ctaLabel?.trim() || defaults.primary;
  const secondaryLabel = block.secondaryCtaLabel?.trim() || defaults.secondary;
  const banner = block.bannerUrl?.trim() || null;
  const playLabel =
    locale === "bn" ? "ভিডিও চালু করুন" : "Play product video";

  const dp = block.fdfDealPanel;
  const dealTitle =
    dp?.title?.trim() ||
    (locale === "bn" ? "মাত্র ৳ ১,১৯০" : "Only ৳ 1,190");
  const dealCompare =
    dp?.compareLine?.trim() || (locale === "bn" ? "MRP ৳ ২,৯৯০" : "MRP ৳ 2,990");
  const discountLabel =
    dp?.eyebrow?.trim() || (locale === "bn" ? "৬০% ছাড়" : "60% off");
  const dealFooter =
    dp?.footer?.trim() ||
    (locale === "bn"
      ? "ক্যাশ অন ডেলিভারি · ২৪ ঘণ্টায় কনফার্ম · ৭ দিন রিটার্ন"
      : "Cash on delivery · confirm in 24h · 7-day returns");

  const trustChips =
    locale === "bn"
      ? [
          { icon: Wallet, label: "ক্যাশ অন ডেলিভারি" },
          { icon: Truck, label: "দ্রুত ডেলিভারি" },
          { icon: BadgeCheck, label: "অরিজিনাল প্রোডাক্ট" },
          { icon: ShieldCheck, label: "৭ দিন রিটার্ন" },
        ]
      : [
          { icon: Wallet, label: "Cash on delivery" },
          { icon: Truck, label: "Fast delivery" },
          { icon: BadgeCheck, label: "Authentic product" },
          { icon: ShieldCheck, label: "7-day returns" },
        ];

  const mediaBlock = (
    <div className="relative min-w-0">
      <span
        className={`${vsfBadgeTrending} absolute -left-1 top-4 z-30 sm:-left-3`}
      >
        <Sparkles className="h-3 w-3" aria-hidden />
        {locale === "bn" ? "ট্রেন্ডিং" : "Trending"}
      </span>
      <span
        className={`${vsfBadgeOffer} absolute -right-2 top-6 z-30 rotate-3 sm:-right-4`}
      >
        {discountLabel}
      </span>
      <VsfHeroMedia
        bannerUrl={banner}
        videoEnabled={block.videoEnabled}
        videoUrl={block.videoUrl}
        priority
        objectFit={block.bannerObjectFit}
        objectPosition={block.bannerObjectPosition}
        compact={compact}
        playLabel={playLabel}
      />
      <motion.a
        href={href}
        className={`${vsfCtaPrimary} absolute -bottom-5 left-4 right-4 z-40 sm:left-6 sm:right-6`}
        initial={reduced ? false : { opacity: 0, y: 16 }}
        animate={reduced ? undefined : { opacity: 1, y: 0 }}
        transition={{ delay: 0.35, duration: 0.45 }}
      >
        <ShoppingBag className="h-4 w-4" aria-hidden />
        {ctaLabel}
      </motion.a>
    </div>
  );

  const copyBlock = (
    <div className="min-w-0 pb-8 sm:pb-0">
      {block.eyebrow ? (
        <p className={vsfEyebrow} style={{ lineHeight: leading }}>
          {block.eyebrow}
        </p>
      ) : null}
      <motion.h1
        className={`${vsfH1} mt-4 text-white`}
        style={{
          fontSize: compact
            ? "clamp(1.85rem, 6.5vw, 2.5rem)"
            : "clamp(2rem, 4.2vw, 3.2rem)",
          lineHeight: locale === "bn" ? 1.18 : 1.06,
        }}
        initial={reduced ? false : { opacity: 0, y: 12 }}
        animate={reduced ? undefined : { opacity: 1, y: 0 }}
      >
        {block.heading}
      </motion.h1>
      {block.sub ? (
        <p
          className="mt-4 max-w-prose text-white/80"
          style={{ fontSize: "var(--lp-text-lg)", lineHeight: leading }}
        >
          {block.sub}
        </p>
      ) : null}
      <div className="mt-6 flex flex-wrap items-end gap-3">
        <p className={`${vsfPriceHuge} text-[#FACC15]`}>{dealTitle}</p>
        <p className={`${vsfPriceStrike} mb-1 text-white/60`}>{dealCompare}</p>
      </div>
      {!compact ? (
        <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center">
          <a href={href} className={vsfCtaPrimary}>
            <ShoppingBag className="h-4 w-4" aria-hidden />
            {ctaLabel}
          </a>
          <a href={vsfSectionAnchor.demo} className={vsfCtaOutlineOnDark}>
            {secondaryLabel}
          </a>
        </div>
      ) : (
        <a
          href={vsfSectionAnchor.demo}
          className={`${vsfCtaOutlineOnDark} mt-5`}
        >
          {secondaryLabel}
        </a>
      )}
      <p className="mt-4 text-[12px] font-semibold text-white/70">{dealFooter}</p>
      <ul className="mt-4 flex flex-wrap gap-2">
        {trustChips.map(({ icon: Icon, label }) => (
          <li key={label} className={vsfTrustChipDark}>
            <Icon className="h-3.5 w-3.5 text-[#38BDF8]" aria-hidden />
            {label}
          </li>
        ))}
      </ul>
    </div>
  );

  return (
    <header
      id="lp-hero"
      className="relative isolate overflow-hidden bg-[#111827] pb-20 pt-8 text-white sm:pb-16 sm:pt-12"
      data-maslama-vc="hero"
    >
      <div
        className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_60%_50%_at_50%_0%,rgba(56,189,248,0.2),transparent_55%),radial-gradient(ellipse_55%_45%_at_100%_80%,rgba(249,115,22,0.18),transparent_60%)]"
        aria-hidden
      />
      <div className={`${vsfGutter} mx-auto max-w-[78rem]`}>
        <div
          className={
            compact
              ? "flex flex-col gap-10"
              : "grid items-center gap-10 lg:grid-cols-12 lg:gap-12"
          }
        >
          <div className={compact ? "order-1" : "lg:col-span-6 lg:order-2"}>
            {mediaBlock}
          </div>
          <div className={compact ? "order-2" : "lg:col-span-6 lg:order-1"}>
            {copyBlock}
          </div>
        </div>
      </div>
    </header>
  );
}
