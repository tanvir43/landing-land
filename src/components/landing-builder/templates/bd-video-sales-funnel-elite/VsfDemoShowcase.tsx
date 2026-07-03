"use client";

import { motion, useReducedMotion } from "framer-motion";
import { Play, ShoppingBag } from "lucide-react";
import type { LandingBlock, LandingThemeLocale } from "@/lib/landing-blocks";
import { LandingMediaSlot } from "@/components/landing-builder/LandingMediaSlot";
import { VsfSectionShell } from "./VsfSectionShell";
import {
  vsfCard,
  vsfCardFeatured,
  vsfChapter,
  vsfCtaOrder,
  vsfH2,
  vsfH3,
  vsfRailCardW,
} from "./vsf-layout";
import {
  vsfCheckoutHref,
  vsfCleanPackTitle,
  vsfExtractFeatureLines,
  vsfIsFeaturedPack,
  vsfLeadingVar,
  vsfMostPopularLabel,
  vsfParsePackBody,
  vsfRevealOnScroll,
  vsfSectionEyebrow,
} from "./vsf-utils";

type Block = Extract<LandingBlock, { type: "package-grid" }>;

export function VsfDemoShowcase({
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
  const reveal = vsfRevealOnScroll(reduced, preview, previewViewport);
  const leading = vsfLeadingVar(locale);
  const forceRail = previewViewport === "mobile";
  const forceGrid = previewViewport === "desktop";
  const items = block.items;
  if (items.length === 0) return null;

  const href = vsfCheckoutHref(checkoutAnchorId);
  const popularLabel = vsfMostPopularLabel(locale);
  const ctaLabel = locale === "bn" ? "এই প্যাক নিন" : "Get this pack";
  const swipeHint =
    locale === "bn" ? "সোয়াইপ করে সব ডেমো দেখুন →" : "Swipe through all demos →";

  const card = (it: (typeof items)[0], i: number) => {
    const featured = vsfIsFeaturedPack(it.title);
    const title = vsfCleanPackTitle(it.title);
    const { detail, price, compare } = vsfParsePackBody(it.body);
    const bullets = vsfExtractFeatureLines(it.body);
    const shell = featured ? vsfCardFeatured : vsfCard;

    return (
      <motion.li
        key={i}
        className={`${vsfRailCardW} shrink-0 snap-start ${forceGrid ? "lg:w-auto lg:shrink" : ""}`}
        initial={reveal ? { opacity: 0, y: 16 } : false}
        whileInView={reveal ? { opacity: 1, y: 0 } : undefined}
        viewport={{ once: true, margin: "-60px" }}
        transition={{ delay: i * 0.06 }}
      >
        <article className={`${shell} flex h-full flex-col overflow-hidden p-4`}>
          {featured ? (
            <span className="absolute -right-1 top-3 z-10 rotate-3 rounded-md bg-[#38BDF8] px-2 py-0.5 font-display text-[10px] font-black uppercase tracking-[0.14em] text-white">
              {popularLabel}
            </span>
          ) : null}
          <div className="relative mb-3 overflow-hidden rounded-[18px]">
            <LandingMediaSlot
              slot="vsf.demo.card"
              src={it.imageUrl?.trim() || null}
              alt=""
              loading="lazy"
              className="w-full"
            />
            <span className="absolute bottom-2 left-2 inline-flex items-center gap-1 rounded-full bg-[#111827]/80 px-2 py-1 font-display text-[10px] font-extrabold uppercase tracking-wide text-white">
              <Play className="h-3 w-3 text-[#FACC15]" aria-hidden />
              {locale === "bn" ? "ডেমো" : "Demo"}
            </span>
          </div>
          <h3 className={`${vsfH3} text-[#111827]`}>{title}</h3>
          {detail ? (
            <p className="mt-1 text-sm text-[#1E293B]/75" style={{ lineHeight: leading }}>
              {detail}
            </p>
          ) : null}
          {price ? (
            <p className="mt-3 font-display text-[1.5rem] font-black tabular-nums text-[#F97316]">
              {price}
            </p>
          ) : null}
          {compare ? (
            <p className="text-sm font-semibold text-[#1E293B]/55 line-through">{compare}</p>
          ) : null}
          {bullets.length > 0 ? (
            <ul className="mt-3 space-y-1.5 text-sm text-[#1E293B]/82">
              {bullets.map((b) => (
                <li key={b} className="flex gap-2">
                  <span className="text-[#38BDF8]">✓</span>
                  {b}
                </li>
              ))}
            </ul>
          ) : null}
          <a
            href={href}
            className={`${featured ? vsfCtaOrder : vsfCtaOrder} mt-4`}
          >
            <ShoppingBag className="h-4 w-4" aria-hidden />
            {ctaLabel}
          </a>
        </article>
      </motion.li>
    );
  };

  return (
    <VsfSectionShell tone="canvas" breath id="lp-demo-showcase-anchor">
      <div data-maslama-vc="demo-showcase">
        <div className="mx-auto max-w-2xl text-center">
          <p className={`${vsfChapter} justify-center`}>
            <Play className="h-3.5 w-3.5" aria-hidden />
            {vsfSectionEyebrow(locale, "demo-showcase")}
          </p>
          {block.heading ? (
            <h2
              className={`${vsfH2} mt-3 text-[#111827]`}
              style={{ lineHeight: locale === "bn" ? 1.2 : 1.08 }}
            >
              {block.heading}
            </h2>
          ) : null}
          {block.subheading ? (
            <p
              className="mt-3 text-[#1E293B]/75"
              style={{ fontSize: "var(--lp-text-base)", lineHeight: leading }}
            >
              {block.subheading}
            </p>
          ) : null}
        </div>

        {!forceGrid ? (
          <>
            <ul
              className={`mt-10 flex gap-4 overflow-x-auto pb-2 ${forceRail ? "" : "md:hidden"} snap-x snap-mandatory [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden`}
            >
              {items.map(card)}
            </ul>
            <p className={`mt-3 text-center font-display text-[11px] font-bold uppercase tracking-[0.14em] text-[#F97316] ${forceRail ? "" : "md:hidden"}`}>
              {swipeHint}
            </p>
          </>
        ) : null}

        <ul
          className={`mt-10 grid gap-5 ${forceRail ? "hidden" : forceGrid ? "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3" : "hidden md:grid md:grid-cols-2 lg:grid-cols-3"}`}
        >
          {items.map(card)}
        </ul>
      </div>
    </VsfSectionShell>
  );
}
