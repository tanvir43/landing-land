"use client";

import { useEffect, useState } from "react";
import { useLiveCampaignCountdown } from "@/lib/use-live-campaign-countdown";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Play, ShoppingBag } from "lucide-react";
import type { LandingProduct } from "@/components/landing/types";
import type { LandingBlock, LandingThemeLocale } from "@/lib/landing-blocks";
import { EditableText } from "@/components/landing-builder/edit/EditableText";
import { EditableProductText } from "@/components/landing-builder/edit/EditableProductText";
import { LandingProductPrice } from "@/components/landing-builder/LandingProductPrice";
import { vsfPadCountdownDigits, vsfResolveCampaignEnd } from "./vsf-utils";

export function VsfStickyRail({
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
  const { minutes, seconds } = useLiveCampaignCountdown(vsfResolveCampaignEnd);

  useEffect(() => {
    if (previewViewport === "desktop") return;
    const update = () => setScrolled(window.scrollY > window.innerHeight * 0.22);
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [previewViewport]);

  if (previewViewport === "desktop") return null;

  const visible = previewViewport === "mobile" || scrolled;
  const href = checkoutAnchorId ? `#checkout-${checkoutAnchorId}` : "#lp-checkout";
  const stickyOfferDefault = locale === "bn" ? "ভিডিও অফার" : "Video offer";
  const stickyCtaDefault = locale === "bn" ? "অর্ডার করুন" : "Order";
  const ctaLabel = heroBlock?.stickyCtaLabel?.trim() || stickyCtaDefault;
  const productName =
    locale === "bn" ? product.name || product.nameEn : product.nameEn || product.name;
  const productNamePath = locale === "bn" ? "name" : "nameEn";

  return (
    <AnimatePresence>
      {visible ? (
        <motion.div
          key="vsf-sticky"
          className="pointer-events-none fixed inset-x-0 bottom-0 z-40 px-3 pb-[max(0.6rem,env(safe-area-inset-bottom))] md:hidden"
          initial={reduced ? false : { y: 96, opacity: 0 }}
          animate={reduced ? undefined : { y: 0, opacity: 1 }}
          exit={reduced ? undefined : { y: 96, opacity: 0 }}
          transition={{ duration: 0.24 }}
        >
          <div className="pointer-events-auto overflow-hidden rounded-[22px] border-2 border-[#38BDF8]/50 bg-[#111827] text-white shadow-[0_24px_48px_-14px_rgba(56,189,248,0.45)]">
            <div className="flex items-center justify-between gap-2 border-b border-white/10 px-3 py-1.5">
              <span className="inline-flex items-center gap-1 font-display text-[10px] font-extrabold uppercase tracking-[0.14em] text-[#FACC15]">
                <Play className="h-3 w-3" aria-hidden />
                {heroBlock ? (
                  <EditableText
                    as="span"
                    blockId={heroBlock.id}
                    path="bannerCaption"
                    value={heroBlock.bannerCaption?.trim() || stickyOfferDefault}
                    placeholder={stickyOfferDefault}
                    ariaLabel="Sticky bar offer label"
                  />
                ) : (
                  stickyOfferDefault
                )}
              </span>
              <span className="tabular-nums font-display text-[10px] font-bold text-white/90">
                {vsfPadCountdownDigits(minutes, locale)}:{vsfPadCountdownDigits(seconds, locale)}
              </span>
            </div>
            <div className="flex items-stretch gap-2 px-2.5 py-2">
              <div className="min-w-0 flex-1 py-0.5">
                <EditableProductText
                  as="p"
                  path={productNamePath}
                  value={productName}
                  placeholder="Product name"
                  ariaLabel="Sticky bar product name"
                  className="truncate font-display text-[13px] font-extrabold"
                />
                <LandingProductPrice
                  product={product}
                  className="mt-0.5 font-display text-[12px] font-black text-[#FACC15]"
                  compareClassName="ml-1.5 text-white/50 line-through"
                />
              </div>
              <a
                href={href}
                className="inline-flex flex-none items-center justify-center gap-1.5 self-stretch rounded-2xl bg-[#F97316] px-5 font-display text-[13px] font-extrabold uppercase tracking-[0.08em] text-white"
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
          </div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
