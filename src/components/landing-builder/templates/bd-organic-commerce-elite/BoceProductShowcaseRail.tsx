"use client";

import { motion, useReducedMotion } from "framer-motion";
import { Flame, Sprout, Check, Gift, Truck, ShoppingBag } from "lucide-react";
import type { LandingBlock, LandingThemeLocale } from "@/lib/landing-blocks";
import { LandingMediaSlot } from "@/components/landing-builder/LandingMediaSlot";
import { BoceSectionShell } from "./BoceSectionShell";
import {
  boceCard,
  boceCardFeatured,
  boceChapter,
  boceCtaOrder,
  boceCtaPrimary,
  boceH2,
  bocePackCopy,
  boceRailCardW,
} from "./boce-layout";
import {
  boceAnimateEntrance,
  boceCheckoutHref,
  boceCleanPackTitle,
  boceIsFeaturedPack,
  boceLeadingVar,
  boceMostPopularLabel,
  boceParsePackBody,
  boceSectionEyebrow,
} from "./boce-utils";

type Block = Extract<LandingBlock, { type: "package-grid" }>;

/**
 * Product rail — horizontal snap below @container 52rem; 3-up grid only when
 * the section is wide enough. previewViewport keeps the 768px editor frame
 * at 1–2 columns so Bengali pack copy never letter-stacks vertically.
 */
export function BoceProductShowcaseRail({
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
  const animate = boceAnimateEntrance(preview, reduced, previewViewport);
  const leading = boceLeadingVar(locale);
  const forceRail = previewViewport === "mobile";
  const forceGrid = previewViewport === "desktop";
  const items = block.items;
  if (items.length === 0) return null;

  const href = boceCheckoutHref(checkoutAnchorId);
  const popularLabel = boceMostPopularLabel(locale);
  const ctaLabel = locale === "bn" ? "এই প্যাকেজ অর্ডার করুন" : "Order this pack";
  const swipeHint =
    locale === "bn" ? "স্ক্রল করে অন্য প্যাকেজ দেখুন →" : "Scroll to see more packs →";

  return (
    <BoceSectionShell tone="canvas" breath id="lp-product-rail-anchor">
      <div className="@container min-w-0" data-maslama-vc="product-rail">
        <div className="mx-auto max-w-2xl text-center">
          <p className={`${boceChapter} justify-center`}>
            <Sprout className="h-3.5 w-3.5" aria-hidden />
            {boceSectionEyebrow(locale, "product-rail")}
          </p>
          {block.heading ? (
            <h2 className={`${boceH2} mt-3`} style={{ lineHeight: locale === "bn" ? 1.22 : 1.1 }}>
              {block.heading}
            </h2>
          ) : null}
          {block.subheading ? (
            <p className={`mt-4 text-[var(--lp-muted)] ${bocePackCopy}`}>{block.subheading}</p>
          ) : null}
        </div>

        <div
          className={
            forceGrid ? "hidden" : forceRail ? "mt-10" : "mt-10 @[52rem]:hidden"
          }
        >
          <div className="-mx-4 overflow-x-auto px-4 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            <ul className="flex snap-x snap-mandatory gap-4 pb-4">
              {items.map((item, i) => (
                <li key={i} className={`${boceRailCardW} shrink-0 snap-start`}>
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
          <p className="mt-2 text-center text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--lp-muted)]">
            {swipeHint}
          </p>
        </div>

        <div
          className={
            forceRail
              ? "hidden"
              : forceGrid
                ? "mt-12 grid grid-cols-1 items-stretch gap-6 sm:grid-cols-2 sm:gap-6"
                : "mt-12 hidden items-stretch gap-6 @[52rem]:grid @[52rem]:grid-cols-[repeat(3,minmax(17.5rem,1fr))] @[52rem]:gap-8"
          }
        >
          {items.map((item, i) => (
            <PackCard
              key={i}
              item={item}
              index={i}
              href={href}
              ctaLabel={ctaLabel}
              popularLabel={popularLabel}
              locale={locale}
              leading={leading}
              animate={animate}
            />
          ))}
        </div>
      </div>
    </BoceSectionShell>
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
  const featured = boceIsFeaturedPack(item.title);
  const cleanTitle = boceCleanPackTitle(item.title);
  const { detail, price, compare } = boceParsePackBody(item.body);
  const featureLines = item.body
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l.startsWith("•") || l.startsWith("-") || l.startsWith("✓"))
    .map((l) => l.replace(/^[-•✓]\s*/, ""));

  return (
    <motion.article
      className={`${
        featured ? boceCardFeatured : boceCard
      } group relative flex h-full w-full min-w-0 flex-col overflow-hidden ${
        featured ? "@[52rem]:-mt-3 @[52rem]:mb-0" : ""
      }`}
      initial={animate ? { opacity: 0, y: 24 } : false}
      whileInView={animate ? { opacity: 1, y: 0 } : undefined}
      viewport={{ once: true, margin: "-80px" }}
      transition={{ duration: 0.55, ease: "easeOut", delay: index * 0.06 }}
    >
      {featured ? (
        <div className="flex items-center justify-center gap-2 bg-[var(--lp-accent)] py-2 text-[11px] font-extrabold uppercase tracking-[0.2em] text-[var(--lp-accent-ink)]">
          <Flame className="h-3.5 w-3.5" aria-hidden />
          {popularLabel}
        </div>
      ) : null}

      <div className="p-5 sm:p-6">
        <div className="relative mb-5">
          <LandingMediaSlot
            slot="boce.rail.card"
            src={item.imageUrl?.trim() || null}
            alt={cleanTitle}
            className="w-full"
            objectFit={item.imageObjectFit}
            objectPosition={item.imageObjectPosition}
          />
          {featured ? (
            <span className="absolute -right-1 -top-1 inline-flex items-center gap-1 rounded-full bg-[var(--lp-primary)] px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-[0.14em] text-[var(--lp-primary-ink)] shadow-[0_8px_18px_-6px_color-mix(in_srgb,var(--lp-primary)_55%,transparent)]">
              <Sprout className="h-3 w-3" aria-hidden />
              {locale === "bn" ? "ফ্রেশ স্টক" : "Fresh stock"}
            </span>
          ) : null}
        </div>

        <h3
          className={`w-full min-w-0 text-left font-display text-lg font-extrabold leading-snug tracking-tight text-[var(--lp-text)] sm:text-xl ${bocePackCopy}`}
        >
          {cleanTitle}
        </h3>
        {detail ? (
          <p
            className={`mt-2 w-full min-w-0 text-left text-[13.5px] text-[var(--lp-muted)] ${bocePackCopy}`}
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
                  className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[color-mix(in_srgb,var(--lp-primary)_12%,var(--lp-surface-alt))] text-[var(--lp-primary)]"
                  aria-hidden
                >
                  <Check className="h-3 w-3" strokeWidth={3} />
                </span>
                <span className={`min-w-0 flex-1 text-left text-[var(--lp-text)] ${bocePackCopy}`}>
                  {line}
                </span>
              </li>
            ))}
          </ul>
        ) : null}

        {price || compare ? (
          <div className="mt-5 border-t border-dashed border-[color-mix(in_srgb,var(--lp-primary)_18%,var(--lp-border))] pt-4">
            {price ? (
              <p
                className={`font-display text-[1.65rem] font-extrabold leading-none tracking-tight text-[var(--lp-text)] tabular-nums sm:text-[2rem] ${bocePackCopy}`}
              >
                {price}
              </p>
            ) : null}
            {compare ? (
              <p
                className={`mt-3 text-[12px] font-bold uppercase tracking-[0.1em] text-[var(--lp-accent)] ${bocePackCopy}`}
              >
                {compare}
              </p>
            ) : null}
          </div>
        ) : null}

        <a href={href} className={`${featured ? boceCtaPrimary : boceCtaOrder} mt-7`}>
          <ShoppingBag className="h-4 w-4" aria-hidden />
          {ctaLabel}
        </a>

        {featured ? (
          <p className="mt-3 flex items-center justify-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.14em] text-[var(--lp-muted)]">
            <Gift className="h-3 w-3" aria-hidden />
            {locale === "bn" ? "ফ্রি ডেলিভারি ইনক্লুডেড" : "Free delivery included"}
          </p>
        ) : (
          <p className="mt-3 flex items-center justify-center gap-1.5 text-[11px] font-semibold text-[var(--lp-muted)]">
            <Truck className="h-3 w-3" aria-hidden />
            {locale === "bn" ? "৭২ ঘণ্টায় ডেলিভারি" : "Delivered in 72h"}
          </p>
        )}
      </div>
    </motion.article>
  );
}
