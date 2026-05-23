"use client";

import { motion, useReducedMotion } from "framer-motion";
import {
  BadgeCheck,
  HandHeart,
  Heart,
  ShieldCheck,
  ShoppingBag,
  Truck,
  Wallet,
} from "lucide-react";
import type { LandingBlock, LandingThemeLocale } from "@/lib/landing-blocks";
import { LandingMediaSlot } from "@/components/landing-builder/LandingMediaSlot";
import {
  tbsBrandBadge,
  tbsCtaPrimary,
  tbsCtaSecondary,
  tbsEyebrow,
  tbsGutter,
  tbsH1,
  tbsMax,
  tbsPremiumBadge,
  tbsTrustChip,
} from "./tbs-layout";
import {
  tbsCheckoutHref,
  tbsDefaultHeroCta,
  tbsLeadingVar,
  tbsPreferCompactLayout,
  tbsSectionAnchor,
} from "./tbs-utils";

type HeroBlock = Extract<LandingBlock, { type: "hero" }>;

export function TbsBrandHero({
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
  const compact = tbsPreferCompactLayout(previewViewport);
  const leading = tbsLeadingVar(locale);
  const defaults = tbsDefaultHeroCta(locale);
  const primaryHref = tbsCheckoutHref(checkoutAnchorId);
  const ctaLabel = block.ctaLabel?.trim() || defaults.primary;
  const secondaryLabel = block.secondaryCtaLabel?.trim() || defaults.secondary;
  const banner = block.bannerUrl?.trim() || null;

  const trustChips =
    locale === "bn"
      ? [
          { icon: BadgeCheck, label: "প্রিমিয়াম ব্র্যান্ড" },
          { icon: Wallet, label: "ক্যাশ অন ডেলিভারি" },
          { icon: Truck, label: "নির্ভরযোগ্য ডেলিভারি" },
          { icon: Heart, label: "৯৮% সন্তুষ্টি" },
        ]
      : [
          { icon: BadgeCheck, label: "Premium brand" },
          { icon: Wallet, label: "Cash on delivery" },
          { icon: Truck, label: "Reliable delivery" },
          { icon: Heart, label: "98% satisfaction" },
        ];

  const productColumn = (
    <motion.div
      className="relative w-full min-w-0"
      initial={reduced ? false : { opacity: 0, scale: 0.98 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.65, ease: "easeOut" }}
    >
      <span className={`${tbsBrandBadge} absolute -left-2 top-4 z-20 -rotate-1 sm:-left-3`}>
        <ShieldCheck className="h-3 w-3" aria-hidden />
        {locale === "bn" ? "বিশ্বস্ত ব্র্যান্ড" : "Trusted brand"}
      </span>
      <span className={`${tbsPremiumBadge} absolute -right-2 top-4 z-20 rotate-2 sm:-right-3`}>
        <HandHeart className="h-3 w-3" aria-hidden />
        {locale === "bn" ? "হাতে তৈরি" : "Handcrafted"}
      </span>
      <div className="relative">
        <LandingMediaSlot
          slot="tbs.hero.product"
          src={banner}
          alt=""
          priority
          className="w-full"
          objectFit={block.bannerObjectFit ?? "cover"}
          objectPosition={block.bannerObjectPosition}
        />
        <div
          className="pointer-events-none absolute -bottom-5 left-10 right-10 h-14 rounded-full bg-[color-mix(in_srgb,#F59E0B_25%,transparent)] blur-2xl"
          aria-hidden
        />
      </div>
      <div className="absolute -bottom-3 left-4 right-4 z-10 rounded-2xl border border-[color-mix(in_srgb,#166534_14%,#E7E5E4)] bg-white/95 px-4 py-2.5 shadow-[0_16px_36px_-18px_rgba(22,101,52,0.22)] backdrop-blur-sm sm:left-6 sm:right-6">
        <p className="text-center text-[11.5px] font-semibold text-[#57534E]">
          {locale === "bn"
            ? "প্রতিটি প্যাকেজে ব্যাচ নম্বর · মান যাচাই · স্বচ্ছ প্যাকেজিং"
            : "Batch number · quality checked · transparent packaging on every pack"}
        </p>
      </div>
    </motion.div>
  );

  const copyColumn = (
    <motion.div
      className="min-w-0 w-full"
      initial={reduced ? false : { opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.55, ease: "easeOut" }}
    >
      {block.eyebrow ? (
        <p className={tbsEyebrow}>
          <span className="inline-block h-1.5 w-1.5 rounded-full bg-[#F59E0B]" aria-hidden />
          {block.eyebrow}
        </p>
      ) : null}
      <h1
        className={`${tbsH1} mt-5`}
        style={{
          fontSize: compact
            ? "clamp(1.9rem, 6.4vw, 2.55rem)"
            : "clamp(2.05rem, 4.4vw, 3.15rem)",
          lineHeight: locale === "bn" ? 1.2 : 1.08,
          maxWidth: compact ? "21ch" : "17ch",
        }}
      >
        {block.heading}
      </h1>
      {block.sub ? (
        <p
          className="mt-5 max-w-prose text-[#57534E]"
          style={{ fontSize: "var(--lp-text-lg)", lineHeight: leading }}
        >
          {block.sub}
        </p>
      ) : null}
      <div className="mt-8 flex w-full flex-col gap-3 sm:max-w-md sm:flex-row">
        <a href={primaryHref} className={tbsCtaPrimary}>
          <ShoppingBag className="h-4 w-4" aria-hidden />
          {ctaLabel}
        </a>
        <a href={tbsSectionAnchor.story} className={tbsCtaSecondary}>
          {secondaryLabel}
        </a>
      </div>
      <ul
        className="mt-7 flex flex-wrap gap-2"
        aria-label={locale === "bn" ? "বিশ্বাস ব্যাজ" : "Trust badges"}
      >
        {trustChips.map(({ icon: Icon, label }) => (
          <li key={label} className={tbsTrustChip}>
            <Icon className="h-3.5 w-3.5 text-[#166534]" aria-hidden />
            {label}
          </li>
        ))}
      </ul>
      <p className="mt-5 flex items-center gap-2 text-[12px] font-medium text-[#78716C]">
        <ShieldCheck className="h-4 w-4 shrink-0 text-[#166534]" aria-hidden />
        {locale === "bn"
          ? "অর্ডার কনফার্ম হলে ডেলিভারি — কোনো অগ্রিম পেমেন্ট নয়।"
          : "Delivery after confirmation — no advance payment required."}
      </p>
    </motion.div>
  );

  return (
    <header
      className="relative isolate overflow-hidden bg-[var(--lp-bg,#FEFCE8)]"
      data-maslama-vc="hero"
    >
      <div
        className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_70%_55%_at_92%_18%,color-mix(in_srgb,#F59E0B_16%,transparent),transparent_58%),radial-gradient(ellipse_65%_60%_at_8%_88%,color-mix(in_srgb,#166534_14%,transparent),transparent_62%)]"
        aria-hidden
      />
      <div
        className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-px bg-gradient-to-r from-transparent via-[#F59E0B]/35 to-transparent"
        aria-hidden
      />
      <div className={`${tbsMax} ${tbsGutter} pb-14 pt-8 sm:pb-20 sm:pt-12`}>
        <div
          className={
            compact
              ? "flex flex-col gap-10"
              : "grid items-center gap-12 lg:grid-cols-12 lg:gap-14"
          }
        >
          {/* Mobile: story copy first (human intro). Desktop: copy left, product right. */}
          <div className={compact ? "order-2" : "lg:col-span-5 lg:order-2"}>
            {productColumn}
          </div>
          <div className={compact ? "order-1" : "lg:col-span-7 lg:order-1"}>
            {copyColumn}
          </div>
        </div>
      </div>
    </header>
  );
}
