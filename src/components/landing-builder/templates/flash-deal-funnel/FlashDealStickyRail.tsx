"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import type { LandingProduct } from "@/components/landing/types";
import type { LandingThemeLocale } from "@/lib/landing-blocks";

function formatPrice(n: number): string {
  return new Intl.NumberFormat("en-IN", { maximumFractionDigits: 0 }).format(n);
}

/**
 * Mobile sticky bar — slim (no pulse); respects safe-area; single primary checkout action.
 */
export function FlashDealStickyRail({
  product,
  checkoutAnchorId,
  locale,
  previewViewport,
}: {
  product: LandingProduct;
  checkoutAnchorId: string | null;
  locale: LandingThemeLocale;
  previewViewport?: "mobile" | "desktop";
}) {
  const reduced = useReducedMotion();
  const [scrolled, setScrolled] = useState(() => previewViewport === "mobile");

  useEffect(() => {
    const update = () => {
      setScrolled(window.scrollY > window.innerHeight * 0.32);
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

  const price = product.discountPrice ?? product.price;
  const href = checkoutAnchorId ? `#checkout-${checkoutAnchorId}` : "#";
  const label = locale === "bn" ? "অর্ডার" : "Order";
  const productName =
    locale === "bn" ? product.name || product.nameEn : product.nameEn || product.name;
  const hint = locale === "bn" ? "দ্রুত চেকআউট" : "Quick checkout";

  return (
    <AnimatePresence>
      {visible ? (
        <motion.div
          key="fdf-sticky-rail"
          className="pointer-events-none fixed inset-x-0 bottom-0 z-40 px-3 pb-[max(0.5rem,env(safe-area-inset-bottom,0px))] md:hidden"
          initial={reduced ? false : { y: 64, opacity: 0 }}
          animate={reduced ? undefined : { y: 0, opacity: 1 }}
          exit={reduced ? undefined : { y: 64, opacity: 0 }}
          transition={{ duration: 0.18, ease: "easeOut" }}
        >
          <div className="pointer-events-auto mx-auto max-w-lg rounded-[var(--lp-radius-lg)] border border-[var(--lp-border)] bg-[var(--lp-surface)]/98 shadow-[0_-8px_32px_-12px_rgba(0,0,0,0.18)] backdrop-blur-sm">
            <div className="flex items-stretch justify-between gap-3 px-3 py-2">
              <div className="flex min-w-0 flex-1 flex-col justify-center py-0.5">
                <p className="truncate text-sm font-semibold text-[var(--lp-text)]">{productName}</p>
                <p className="tabular-nums text-[11px] text-[var(--lp-muted)]">
                  ৳{formatPrice(price)}
                  {product.discountPrice && product.discountPrice < product.price ? (
                    <span className="ml-2 line-through opacity-60">৳{formatPrice(product.price)}</span>
                  ) : null}
                  <span className="mx-2 text-[var(--lp-border)]">·</span>
                  <span>{hint}</span>
                </p>
              </div>
              <a
                href={href}
                className="inline-flex flex-none items-center justify-center self-center rounded-[var(--lp-radius-md)] bg-[var(--lp-conversion-cta-bg)] px-4 text-xs font-semibold text-[var(--lp-conversion-cta-text)] min-h-[44px] min-w-[44px]"
              >
                {label}
              </a>
            </div>
            <div className="h-0.5 w-full bg-[var(--lp-accent)]/90" aria-hidden />
          </div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
