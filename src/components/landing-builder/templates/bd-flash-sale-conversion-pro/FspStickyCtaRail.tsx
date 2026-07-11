"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Flame, ShoppingBag, Timer } from "lucide-react";
import type { LandingProduct } from "@/components/landing/types";
import type { LandingBlock, LandingThemeLocale } from "@/lib/landing-blocks";
import { useLiveCampaignCountdown } from "@/lib/use-live-campaign-countdown";
import { EditableText } from "@/components/landing-builder/edit/EditableText";
import { EditableProductText } from "@/components/landing-builder/edit/EditableProductText";
import {
  LandingProductPrice,
  productHasComparePrice,
} from "@/components/landing-builder/LandingProductPrice";
import { fspPadCountdownDigits, fspResolveCampaignEnd } from "./fsp-utils";


/**
 * FSP Sticky Mobile CTA Rail — aggressive but polished.
 *
 * Visual recipe:
 *  - Always visible below ~28% scroll on phones (early reveal — BD F-
 *    commerce mobile users skim fast and need the CTA back at hand
 *    once the hero has scrolled past).
 *  - Two-row card:
 *      ROW 1: live countdown (slim) + "X% OFF" pill — reinforces urgency
 *      ROW 2: product name + price + dominant ORDER button (red, full
 *             thumb-zone weight)
 *  - Saturated red accent stripe glows under the card so the rail
 *    reads as part of the page's energy system (not a generic dock).
 *  - Auto-hides on the checkout viewport intersection (`#checkout-…`).
 *
 * Reserves footer pad via `stickyMobileFooterPad` in `LandingPageView`.
 */
export function FspStickyCtaRail({
  heroBlock,
  product,
  checkoutAnchorId,
  locale,
  previewViewport,
}: {
  heroBlock?: Extract<LandingBlock, { type: "hero" }> | null;
  product: LandingProduct;
  checkoutAnchorId: string | null;
  locale: LandingThemeLocale;
  previewViewport?: "mobile" | "desktop";
}) {
  const reduced = useReducedMotion();
  const [scrolled, setScrolled] = useState(() => previewViewport === "mobile");
  const { hours: hh, minutes: mm, seconds: ss } = useLiveCampaignCountdown(
    fspResolveCampaignEnd,
  );

  useEffect(() => {
    if (previewViewport === "desktop") return;
    const update = () => {
      setScrolled(window.scrollY > window.innerHeight * 0.28);
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [previewViewport]);

  if (previewViewport === "desktop") return null;

  const forceMobilePreview = previewViewport === "mobile";
  const visible = forceMobilePreview || scrolled;

  const href = checkoutAnchorId ? `#checkout-${checkoutAnchorId}` : "#";
  const endsInDefault = locale === "bn" ? "অফার শেষ হবে" : "Ends in";
  const stickyCtaDefault = locale === "bn" ? "অর্ডার করুন" : "Order now";
  const ctaLabel = heroBlock?.stickyCtaLabel?.trim() || stickyCtaDefault;
  const productName =
    locale === "bn" ? product.name || product.nameEn : product.nameEn || product.name;
  const productNamePath = locale === "bn" ? "name" : "nameEn";
  const hasDiscount = productHasComparePrice(product);
  const discountPct = hasDiscount
    ? Math.round(((product.price - (product.discountPrice ?? product.price)) / product.price) * 100)
    : null;

  return (
    <AnimatePresence>
      {visible ? (
        <motion.div
          key="fsp-sticky-rail"
          className="pointer-events-none fixed inset-x-0 bottom-0 z-40 px-3 pb-[max(0.6rem,env(safe-area-inset-bottom))] md:hidden"
          initial={reduced ? false : { y: 100, opacity: 0 }}
          animate={reduced ? undefined : { y: 0, opacity: 1 }}
          exit={reduced ? undefined : { y: 100, opacity: 0 }}
          transition={{ duration: 0.26, ease: "easeOut" }}
        >
          <div className="pointer-events-auto relative overflow-hidden rounded-[22px] border-2 border-[#FACC15]/55 bg-[#0F172A] text-white shadow-[0_24px_50px_-14px_rgba(239,68,68,0.55),0_8px_18px_-6px_rgba(15,23,42,0.7)] ring-1 ring-inset ring-white/10">
            {/* Row 1 — slim countdown + offer pill */}
            <div className="flex items-center justify-between gap-2 border-b border-white/8 bg-[#111827] px-3 py-1.5">
              <span className="inline-flex items-center gap-1.5 font-display text-[10.5px] font-extrabold uppercase tracking-[0.16em] text-[#FACC15]">
                <Timer className="h-3 w-3" aria-hidden />
                {heroBlock ? (
                  <EditableText
                    as="span"
                    blockId={heroBlock.id}
                    path="bannerCaption"
                    value={heroBlock.bannerCaption?.trim() || endsInDefault}
                    placeholder={endsInDefault}
                    ariaLabel="Sticky bar ends in label"
                  />
                ) : (
                  endsInDefault
                )}
                <span className="ml-1 inline-flex items-center gap-0.5 tabular-nums text-white">
                  <span className="rounded bg-white/12 px-1 py-0.5">
                    {fspPadCountdownDigits(hh, locale)}
                  </span>
                  <span className="text-[#FACC15]">:</span>
                  <span className="rounded bg-white/12 px-1 py-0.5">
                    {fspPadCountdownDigits(mm, locale)}
                  </span>
                  <span className="text-[#FACC15]">:</span>
                  <span className="rounded bg-white/12 px-1 py-0.5">
                    {fspPadCountdownDigits(ss, locale)}
                  </span>
                </span>
              </span>
              {discountPct != null ? (
                <span className="inline-flex items-center gap-1 rounded-md bg-[#FACC15] px-2 py-0.5 font-display text-[10.5px] font-black uppercase tracking-[0.14em] text-[#0F172A]">
                  <Flame className="h-3 w-3" aria-hidden />
                  {locale === "bn"
                    ? `${fspPadCountdownDigits(discountPct, locale).replace(/^0/, "")}% ছাড়`
                    : `${discountPct}% off`}
                </span>
              ) : null}
            </div>

            {/* Row 2 — product info + dominant CTA */}
            <div className="flex items-stretch gap-2.5 px-2.5 py-2.5">
              <div className="flex min-w-0 flex-1 flex-col justify-center py-0.5">
                <EditableProductText
                  as="p"
                  path={productNamePath}
                  value={productName}
                  placeholder="Product name"
                  ariaLabel="Sticky bar product name"
                  className="truncate font-display text-[13px] font-extrabold text-white"
                />
                <LandingProductPrice
                  product={product}
                  className="mt-0.5 flex items-center gap-1.5 font-display text-[12.5px] font-black text-[#FACC15]"
                  compareClassName="tabular-nums text-white/55 line-through"
                />
              </div>
              <a
                href={href}
                className="group inline-flex flex-none items-center justify-center gap-1.5 self-stretch rounded-2xl bg-[#EF4444] px-5 font-display text-[13px] font-extrabold uppercase tracking-[0.08em] text-white shadow-[0_14px_28px_-8px_rgba(239,68,68,0.7)] ring-1 ring-inset ring-white/25 transition hover:bg-[#DC2626]"
              >
                <ShoppingBag className="h-3.5 w-3.5" aria-hidden />
                {heroBlock ? (
                  <EditableText
                    as="span"
                    blockId={heroBlock.id}
                    path="stickyCtaLabel"
                    value={ctaLabel}
                    placeholder={stickyCtaDefault}
                    ariaLabel="Sticky bar CTA"
                  />
                ) : (
                  ctaLabel
                )}
              </a>
            </div>
            {/* Bottom accent stripe — keeps the rail anchored to the page energy system */}
            <div
              className="h-1 w-full bg-[repeating-linear-gradient(135deg,#EF4444_0_10px,#F97316_10px_20px,#FACC15_20px_30px)]"
              aria-hidden
            />
          </div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
