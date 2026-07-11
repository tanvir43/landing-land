"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import type { LandingProduct } from "@/components/landing/types";
import type { LandingThemeLocale } from "@/lib/landing-blocks";
import { LandingProductPrice } from "./LandingProductPrice";

function checkoutHref(checkoutAnchorId: string | null): string {
  return checkoutAnchorId ? `#checkout-${checkoutAnchorId}` : "#";
}

/**
 * Mobile sticky commerce bar — live product name + price/compare + CTA.
 * Used on templates that don't embed price in the hero body.
 */
export function CommerceStickyRail({
  product,
  checkoutAnchorId,
  locale,
  previewViewport,
  ctaLabel,
}: {
  product: LandingProduct;
  checkoutAnchorId: string | null;
  locale: LandingThemeLocale;
  previewViewport?: "mobile" | "desktop";
  ctaLabel?: string;
}) {
  const reduced = useReducedMotion();
  const [scrolled, setScrolled] = useState(() => previewViewport === "mobile");

  useEffect(() => {
    const update = () => {
      setScrolled(window.scrollY > window.innerHeight * 0.35);
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, []);

  const forceMobilePreview = previewViewport === "mobile";
  const visible = forceMobilePreview || scrolled;
  const href = checkoutHref(checkoutAnchorId);
  const label = ctaLabel ?? (locale === "bn" ? "অর্ডার" : "Order");
  const productName =
    locale === "bn" ? product.name || product.nameEn : product.nameEn || product.name;

  return (
    <AnimatePresence>
      {visible ? (
        <motion.div
          key="commerce-sticky-rail"
          className="pointer-events-none fixed inset-x-0 bottom-0 z-40 px-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] md:hidden"
          initial={reduced ? false : { y: 72, opacity: 0 }}
          animate={reduced ? undefined : { y: 0, opacity: 1 }}
          exit={reduced ? undefined : { y: 72, opacity: 0 }}
          transition={{ duration: 0.22, ease: "easeOut" }}
        >
          <div className="pointer-events-auto flex items-center justify-between gap-3 rounded-2xl border border-[var(--lp-border)] bg-[var(--lp-surface)]/95 py-2.5 pl-4 pr-2 shadow-[0_12px_32px_-14px_rgba(0,0,0,0.28)] backdrop-blur-sm">
            <div className="min-w-0 flex-1">
              <p className="truncate font-display text-sm font-semibold text-[var(--lp-text)]">
                {productName}
              </p>
              <LandingProductPrice
                product={product}
                className="text-xs text-[var(--lp-muted)]"
                compareClassName="ml-2 line-through opacity-60"
              />
            </div>
            <a
              href={href}
              className="inline-flex min-h-[44px] flex-none items-center justify-center rounded-[var(--lp-radius-md)] bg-[var(--lp-conversion-cta-bg)] px-4 py-2.5 text-xs font-semibold text-[var(--lp-conversion-cta-text)]"
            >
              {label}
            </a>
          </div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
