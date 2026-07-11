"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ShoppingBag, Sprout } from "lucide-react";
import type { LandingProduct } from "@/components/landing/types";
import type { LandingBlock, LandingThemeLocale } from "@/lib/landing-blocks";
import { EditableText } from "@/components/landing-builder/edit/EditableText";
import { EditableProductText } from "@/components/landing-builder/edit/EditableProductText";
import { LandingProductPrice } from "@/components/landing-builder/LandingProductPrice";
import { boceCheckoutHref } from "./boce-utils";

export function BoceStickyOrderRail({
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
      setScrolled(window.scrollY > window.innerHeight * 0.38);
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

  const href = boceCheckoutHref(checkoutAnchorId);
  const stickyCtaDefault = locale === "bn" ? "অর্ডার করুন" : "Order now";
  const sublineDefault =
    locale === "bn" ? "ক্যাশ অন ডেলিভারি · ফ্রেশ" : "Cash on delivery · fresh";
  const ctaLabel = heroBlock?.stickyCtaLabel?.trim() || stickyCtaDefault;
  const subline = heroBlock?.stickySubline?.trim() || sublineDefault;
  const productName =
    locale === "bn" ? product.name || product.nameEn : product.nameEn || product.name;
  const productNamePath = locale === "bn" ? "name" : "nameEn";

  return (
    <AnimatePresence>
      {visible ? (
        <motion.div
          key="boce-sticky-rail"
          className="pointer-events-none fixed inset-x-0 bottom-0 z-40 px-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] md:hidden"
          initial={reduced ? false : { y: 90, opacity: 0 }}
          animate={reduced ? undefined : { y: 0, opacity: 1 }}
          exit={reduced ? undefined : { y: 90, opacity: 0 }}
          transition={{ duration: 0.28, ease: "easeOut" }}
        >
          <div className="pointer-events-auto flex items-center gap-3 rounded-3xl border border-[color-mix(in_srgb,var(--lp-primary)_24%,var(--lp-border))] bg-[var(--lp-surface)]/97 py-2.5 pl-2.5 pr-2 shadow-[0_22px_50px_-16px_color-mix(in_srgb,var(--lp-primary)_35%,transparent),0_4px_10px_-3px_rgba(15,23,42,0.18)] backdrop-blur-md">
            <div className="relative">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[color-mix(in_srgb,var(--lp-primary)_10%,var(--lp-surface-alt))] text-[var(--lp-primary)]">
                <ShoppingBag className="h-5 w-5" aria-hidden />
              </div>
              <span
                className="absolute -right-1 -top-1 inline-flex h-5 w-5 items-center justify-center rounded-full bg-[var(--lp-accent)] text-[var(--lp-accent-ink)] shadow-[0_4px_10px_-3px_color-mix(in_srgb,var(--lp-accent)_55%,transparent)]"
                aria-hidden
              >
                <Sprout className="h-2.5 w-2.5" />
              </span>
            </div>
            <div className="min-w-0 flex-1">
              <EditableProductText
                as="p"
                path={productNamePath}
                value={productName}
                placeholder="Product name"
                ariaLabel="Sticky bar product name"
                className="truncate font-display text-[13px] font-extrabold text-[var(--lp-text)]"
              />
              <p className="mt-0.5 text-[11px] text-[var(--lp-muted)]">
                <LandingProductPrice
                  product={product}
                  className="inline font-extrabold text-[var(--lp-text)]"
                  compareClassName="ml-1.5 line-through text-[var(--lp-muted)]/70"
                />
                <span className="mx-1.5">·</span>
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
              className="inline-flex min-h-[50px] flex-none items-center justify-center gap-1.5 rounded-2xl bg-[var(--lp-conversion-cta-bg)] px-5 text-[13px] font-extrabold text-[var(--lp-conversion-cta-text)] shadow-[0_12px_24px_-8px_color-mix(in_srgb,var(--lp-conversion-cta-bg)_65%,transparent)] ring-1 ring-inset ring-[color-mix(in_srgb,var(--lp-conversion-cta-text)_18%,transparent)]"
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
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
