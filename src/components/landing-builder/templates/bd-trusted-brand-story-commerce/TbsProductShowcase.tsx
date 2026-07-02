"use client";

import { motion, useReducedMotion } from "framer-motion";
import { Star, HandHeart, Check, Gift, Truck, ShoppingBag } from "lucide-react";
import type { LandingBlock, LandingThemeLocale } from "@/lib/landing-blocks";
import { LandingMediaSlot } from "@/components/landing-builder/LandingMediaSlot";
import { TbsSectionShell } from "./TbsSectionShell";
import {
  tbsCard,
  tbsCardFeatured,
  tbsChapter,
  tbsCtaOrder,
  tbsCtaPrimary,
  tbsH2,
  tbsPackCopy,
  tbsRailCardW,
} from "./tbs-layout";
import {
  tbsAnimateEntrance,
  tbsCheckoutHref,
  tbsCleanPackTitle,
  tbsIsFeaturedPack,
  tbsLeadingVar,
  tbsFeaturedLabel,
  tbsParsePackBody,
  tbsSectionEyebrow,
} from "./tbs-utils";

type Block = Extract<LandingBlock, { type: "package-grid" }>;

/**
 * Product showcase — single card list switches rail ↔ grid via @container @5xl
 * so live pages never hide both layouts; entrance motion is preview-only.
 */
export function TbsProductShowcase({
  block,
  locale,
  checkoutAnchorId,
  preview,
  previewViewport,
}: {
  block: Block;
  locale: LandingThemeLocale;
  checkoutAnchorId: string | null;
  preview?: boolean;
  previewViewport?: "mobile" | "desktop";
}) {
  const reduced = useReducedMotion();
  const animate = tbsAnimateEntrance(preview, reduced, previewViewport);
  const leading = tbsLeadingVar(locale);
  const forceRail = previewViewport === "mobile";
  const forceGrid = previewViewport === "desktop";
  const items = block.items;
  if (items.length === 0) return null;

  const href = tbsCheckoutHref(checkoutAnchorId);
  const popularLabel = tbsFeaturedLabel(locale);
  const ctaLabel = locale === "bn" ? "এই প্যাক নিরাপদে অর্ডার করুন" : "Order this pack safely";
  const swipeHint =
    locale === "bn" ? "স্ক্রল করে অন্য প্যাকেজ দেখুন →" : "Scroll to see more packs →";

  const scrollWrapClass = forceGrid
    ? "mt-12"
    : "mt-10 -mx-4 overflow-x-auto px-4 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden @5xl:mx-0 @5xl:mt-12 @5xl:overflow-visible @5xl:px-0";

  const listClass = forceGrid
    ? "grid grid-cols-1 items-stretch gap-6 sm:grid-cols-2 sm:gap-6"
    : forceRail
      ? "flex snap-x snap-mandatory gap-4 pb-4"
      : "flex snap-x snap-mandatory gap-4 pb-4 @5xl:grid @5xl:grid-cols-[repeat(3,minmax(17.5rem,1fr))] @5xl:gap-8 @5xl:overflow-visible @5xl:snap-none @5xl:pb-0";

  const itemClass = forceGrid
    ? "min-w-0"
    : `${tbsRailCardW} shrink-0 snap-start @5xl:min-w-0 @5xl:w-auto @5xl:shrink`;

  return (
    <TbsSectionShell tone="parchment" breath id="lp-product-showcase-anchor">
      <div className="@container min-w-0" data-maslama-vc="product-showcase">
        <div className="mx-auto max-w-2xl text-center">
          <p className={`${tbsChapter} justify-center`}>
            <HandHeart className="h-3.5 w-3.5" aria-hidden />
            {tbsSectionEyebrow(locale, "product-showcase")}
          </p>
          {block.heading ? (
            <h2 className={`${tbsH2} mt-3`} style={{ lineHeight: locale === "bn" ? 1.22 : 1.1 }}>
              {block.heading}
            </h2>
          ) : null}
          {block.subheading ? (
            <p className={`mt-4 text-[#57534E] ${tbsPackCopy}`}>{block.subheading}</p>
          ) : null}
        </div>

        <div className={scrollWrapClass}>
          <ul className={listClass}>
            {items.map((item, i) => (
              <li key={i} className={itemClass}>
                <PackCard
                  item={item}
                  index={i}
                  href={href}
                  ctaLabel={ctaLabel}
                  popularLabel={popularLabel}
                  locale={locale}
                  leading={leading}
                  animate={animate}
                />
              </li>
            ))}
          </ul>
        </div>

        {!forceGrid ? (
          <p className="mt-2 text-center text-[11px] font-semibold uppercase tracking-[0.14em] text-[#78716C] @5xl:hidden">
            {swipeHint}
          </p>
        ) : null}
      </div>
    </TbsSectionShell>
  );
}

function PackCard({
  item,
  index,
  href,
  ctaLabel,
  popularLabel,
  locale,
  leading,
  animate,
}: {
  item: Extract<LandingBlock, { type: "package-grid" }>["items"][number];
  index: number;
  href: string;
  ctaLabel: string;
  popularLabel: string;
  locale: LandingThemeLocale;
  leading: string;
  animate: boolean;
}) {
  const featured = tbsIsFeaturedPack(item.title);
  const cleanTitle = tbsCleanPackTitle(item.title);
  const { detail, price, compare } = tbsParsePackBody(item.body);
  const featureLines = item.body
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l.startsWith("•") || l.startsWith("-") || l.startsWith("✓"))
    .map((l) => l.replace(/^[-•✓]\s*/, ""));

  return (
    <motion.article
      className={`${
        featured ? tbsCardFeatured : tbsCard
      } group relative flex h-full w-full min-w-0 flex-col overflow-hidden ${
        featured ? "@5xl:-mt-3 @5xl:mb-0" : ""
      }`}
      initial={animate ? { opacity: 0, y: 24 } : false}
      whileInView={animate ? { opacity: 1, y: 0 } : undefined}
      viewport={{ once: true, margin: "-80px" }}
      transition={{ duration: 0.55, ease: "easeOut", delay: index * 0.06 }}
    >
      {featured ? (
        <div className="flex items-center justify-center gap-2 bg-[#F59E0B] py-2 text-[11px] font-bold uppercase tracking-[0.2em] text-[#1C1917]">
          <Star className="h-3.5 w-3.5 fill-current" aria-hidden />
          {popularLabel}
        </div>
      ) : null}

      <div className="p-5 sm:p-6">
        <div className="relative mb-5">
          <LandingMediaSlot
            slot="tbs.showcase.card"
            src={item.imageUrl?.trim() || null}
            alt={cleanTitle}
            className="w-full"
            objectFit={item.imageObjectFit}
            objectPosition={item.imageObjectPosition}
          />
          {featured ? (
            <span className="absolute -right-1 -top-1 inline-flex items-center gap-1 rounded-full bg-[#166534] px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.14em] text-white shadow-[0_8px_18px_-6px_rgba(22,101,52,0.4)]">
              <HandHeart className="h-3 w-3" aria-hidden />
              {locale === "bn" ? "সিগনেচার" : "Signature"}
            </span>
          ) : null}
        </div>

        <h3
          className={`w-full min-w-0 text-left font-[family-name:var(--lp-font-display)] text-lg font-bold leading-snug tracking-tight text-[#1C1917] sm:text-xl ${tbsPackCopy}`}
        >
          {cleanTitle}
        </h3>
        {detail ? (
          <p
            className={`mt-2 w-full min-w-0 text-left text-[13.5px] text-[#57534E] ${tbsPackCopy}`}
            style={{ lineHeight: leading }}
          >
            {detail}
          </p>
        ) : null}

        {featureLines.length > 0 ? (
          <ul className="mt-5 space-y-2.5 text-[14px]">
            {featureLines.map((line, fi) => (
              <li key={fi} className="flex items-start gap-2">
                <span
                  className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#FEFCE8] text-[#166534] ring-1 ring-inset ring-[color-mix(in_srgb,#166534_20%,#E7E5E4)]"
                  aria-hidden
                >
                  <Check className="h-3 w-3" strokeWidth={3} />
                </span>
                <span className={`min-w-0 flex-1 text-left text-[#1C1917] ${tbsPackCopy}`}>
                  {line}
                </span>
              </li>
            ))}
          </ul>
        ) : null}

        {price || compare ? (
          <div className="mt-5 border-t border-dashed border-[color-mix(in_srgb,#166534_18%,#E7E5E4)] pt-4">
            {price ? (
              <p
                className={`font-[family-name:var(--lp-font-display)] text-[1.65rem] font-bold leading-none tracking-tight text-[#1C1917] tabular-nums sm:text-[2rem] ${tbsPackCopy}`}
              >
                {price}
              </p>
            ) : null}
            {compare ? (
              <p
                className={`mt-3 text-[12px] font-semibold uppercase tracking-[0.1em] text-[#B45309] ${tbsPackCopy}`}
              >
                {compare}
              </p>
            ) : null}
          </div>
        ) : null}

        <a href={href} className={`${featured ? tbsCtaPrimary : tbsCtaOrder} mt-7`}>
          <ShoppingBag className="h-4 w-4" aria-hidden />
          {ctaLabel}
        </a>

        {featured ? (
          <p className="mt-3 flex items-center justify-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#78716C]">
            <Gift className="h-3 w-3" aria-hidden />
            {locale === "bn" ? "গিফট বক্স সহ ডেলিভারি" : "Delivery with gift box"}
          </p>
        ) : (
          <p className="mt-3 flex items-center justify-center gap-1.5 text-[11px] font-medium text-[#78716C]">
            <Truck className="h-3 w-3" aria-hidden />
            {locale === "bn" ? "নির্ভরযোগ্য ডেলিভারি" : "Reliable delivery"}
          </p>
        )}
      </div>
    </motion.article>
  );
}
