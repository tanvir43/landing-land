"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ShoppingBag } from "lucide-react";
import type { LandingProduct } from "@/components/landing/types";
import type { LandingThemeLocale } from "@/lib/landing-blocks";

function formatPrice(n: number): string {
  return new Intl.NumberFormat("en-IN", { maximumFractionDigits: 0 }).format(n);
}

/**
 * Mobile-only sticky order bar. Slides in once the user scrolls past
 * ~60% of the viewport height (i.e. below the hero). Shows the product
 * name + price and a pill CTA that jumps to the page's checkout anchor.
 *
 * Hidden on `md+` breakpoints so desktop users aren't double-tapped by
 * both the section-level CTA bands and this bar.
 */
export function StickyOrderBar({
  product,
  checkoutAnchorId,
  locale,
}: {
  product: LandingProduct;
  checkoutAnchorId: string | null;
  locale: LandingThemeLocale;
}) {
  const reduced = useReducedMotion();
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const update = () => {
      setVisible(window.scrollY > window.innerHeight * 0.6);
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, []);

  const price = product.discountPrice ?? product.price;
  const href = checkoutAnchorId ? `#checkout-${checkoutAnchorId}` : "#";
  const label = locale === "bn" ? "অর্ডার করুন" : "Order now";
  const productName =
    locale === "bn"
      ? product.name || product.nameEn
      : product.nameEn || product.name;

  return (
    <AnimatePresence>
      {visible ? (
        <motion.div
          key="spice-sticky-bar"
          className="pointer-events-none fixed inset-x-0 bottom-0 z-40 px-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] md:hidden"
          initial={reduced ? false : { y: 80, opacity: 0 }}
          animate={reduced ? undefined : { y: 0, opacity: 1 }}
          exit={reduced ? undefined : { y: 80, opacity: 0 }}
          transition={{ duration: 0.3, ease: "easeOut" }}
        >
          <div className="pointer-events-auto flex items-center justify-between gap-3 rounded-full border border-[var(--lp-border)] bg-[var(--lp-surface)]/95 py-2.5 pl-5 pr-2.5 shadow-[0_20px_40px_-20px_rgba(0,0,0,0.45)] backdrop-blur">
            <div className="min-w-0 flex-1">
              <p className="truncate font-display text-sm font-semibold text-[var(--lp-text)]">
                {productName}
              </p>
              <p className="text-xs text-[var(--lp-muted)]">
                ৳{formatPrice(price)}
                {product.discountPrice &&
                product.discountPrice < product.price ? (
                  <span className="ml-2 line-through opacity-60">
                    ৳{formatPrice(product.price)}
                  </span>
                ) : null}
              </p>
            </div>
            <a
              href={href}
              className="inline-flex flex-none items-center gap-2 rounded-full bg-[var(--lp-accent)] px-4 py-2.5 text-xs font-semibold uppercase tracking-wider text-[var(--lp-accent-ink)]"
            >
              <ShoppingBag className="h-4 w-4" />
              {label}
            </a>
          </div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
