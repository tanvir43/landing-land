"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ShoppingBag, HandHeart, ShieldCheck } from "lucide-react";
import type { LandingProduct } from "@/components/landing/types";
import type { LandingBlock, LandingThemeLocale } from "@/lib/landing-blocks";
import { EditableText } from "@/components/landing-builder/edit/EditableText";
import { EditableProductText } from "@/components/landing-builder/edit/EditableProductText";
import { LandingProductPrice } from "@/components/landing-builder/LandingProductPrice";
import { tbsCheckoutHref } from "./tbs-utils";

export function TbsStickyTrustRail({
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

  useEffect(() => {
    if (previewViewport === "desktop") return;
    const update = () => {
      setScrolled(window.scrollY > window.innerHeight * 0.42);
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

  const visible = previewViewport === "mobile" || scrolled;
  const href = tbsCheckoutHref(checkoutAnchorId);
  const stickyCtaDefault = locale === "bn" ? "নিরাপদে অর্ডার" : "Order safely";
  const sublineDefault =
    locale === "bn" ? "বিশ্বস্ত ব্র্যান্ড · COD" : "Trusted brand · COD";
  const secureBarDefault = locale === "bn" ? "নিরাপদ চেকআউট" : "Secure checkout";
  const ctaLabel = heroBlock?.stickyCtaLabel?.trim() || stickyCtaDefault;
  const subline = heroBlock?.stickySubline?.trim() || sublineDefault;
  const productName =
    locale === "bn" ? product.name || product.nameEn : product.nameEn || product.name;
  const productNamePath = locale === "bn" ? "name" : "nameEn";

  return (
    <AnimatePresence>
      {visible ? (
        <motion.div
          key="tbs-sticky-rail"
          className="pointer-events-none fixed inset-x-0 bottom-0 z-40 px-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] md:hidden"
          initial={reduced ? false : { y: 88, opacity: 0 }}
          animate={reduced ? undefined : { y: 0, opacity: 1 }}
          exit={reduced ? undefined : { y: 88, opacity: 0 }}
          transition={{ duration: 0.3, ease: "easeOut" }}
        >
          <div className="pointer-events-auto overflow-hidden rounded-[22px] border border-[color-mix(in_srgb,#166534_18%,#E7E5E4)] bg-[#FEFCE8]/98 shadow-[0_20px_48px_-16px_rgba(22,101,52,0.28),0_4px_12px_-4px_rgba(28,25,23,0.1)] backdrop-blur-md ring-1 ring-inset ring-white/60">
            <div className="flex items-center gap-1.5 border-b border-[color-mix(in_srgb,#166534_10%,#E7E5E4)] bg-[#FFF7ED] px-3 py-1">
              <ShieldCheck className="h-3 w-3 text-[#166534]" aria-hidden />
              <span className="font-display text-[10px] font-bold uppercase tracking-[0.14em] text-[#166534]">
                {heroBlock ? (
                  <EditableText
                    as="span"
                    blockId={heroBlock.id}
                    path="sectionLabel"
                    value={heroBlock.sectionLabel?.trim() || secureBarDefault}
                    placeholder={secureBarDefault}
                    ariaLabel="Sticky bar secure checkout label"
                  />
                ) : (
                  secureBarDefault
                )}
              </span>
            </div>
            <div className="flex items-center gap-3 px-2.5 py-2.5">
              <div className="relative shrink-0">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[color-mix(in_srgb,#166534_10%,#FEFCE8)] text-[#166534]">
                  <ShoppingBag className="h-5 w-5" aria-hidden />
                </div>
                <span className="absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full bg-[#F59E0B] text-[#1C1917]">
                  <HandHeart className="h-2.5 w-2.5" aria-hidden />
                </span>
              </div>
              <div className="min-w-0 flex-1">
                <EditableProductText
                  as="p"
                  path={productNamePath}
                  value={productName}
                  placeholder="Product name"
                  ariaLabel="Sticky bar product name"
                  className="truncate font-display text-[13px] font-bold text-[#1C1917]"
                />
                <p className="mt-0.5 text-[11px] text-[#78716C]">
                  <LandingProductPrice
                    product={product}
                    className="inline font-bold tabular-nums text-[#166534]"
                    compareClassName="ml-1.5 line-through tabular-nums opacity-60"
                  />
                  <span className="mx-1">·</span>
                  {heroBlock ? (
                    <EditableText
                      as="span"
                      blockId={heroBlock.id}
                      path="stickySubline"
                      value={subline}
                      placeholder={sublineDefault}
                      ariaLabel="Sticky bar subline"
                    />
                  ) : (
                    subline
                  )}
                </p>
              </div>
              <a
                href={href}
                className="inline-flex min-h-[48px] shrink-0 items-center justify-center gap-1.5 rounded-xl bg-[#166534] px-4 font-display text-[12.5px] font-semibold text-white shadow-[0_12px_24px_-8px_rgba(22,101,52,0.5)] ring-1 ring-inset ring-white/20"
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
