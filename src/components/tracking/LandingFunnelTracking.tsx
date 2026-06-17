"use client";

import { useEffect, useRef } from "react";
import type { LandingProduct } from "@/components/landing/types";
import { unitPriceForVariant } from "@/lib/meta-pixel/product-payload";
import type { CartLine } from "@/components/landing/types";
import {
  trackAddToCart,
  trackCheckoutFromProduct,
  trackLead,
  trackPageView,
  trackViewItem,
} from "@/lib/tracking";

/**
 * Automatic landing funnel events (page view, view item, add to cart, begin checkout, lead).
 * Dispatches to Meta Pixel and GA4 via the shared tracking layer when either is active.
 */
export function LandingFunnelTracking({
  active,
  preview,
  product,
}: {
  active: boolean;
  preview?: boolean;
  product: LandingProduct;
}) {
  const pageViewSent = useRef(false);
  const viewContentSent = useRef(false);
  const initiateCheckoutSent = useRef(false);

  useEffect(() => {
    if (!active || preview) return;
    if (pageViewSent.current) return;
    pageViewSent.current = true;
    trackPageView();
  }, [active, preview]);

  useEffect(() => {
    if (!active || preview) return;
    if (viewContentSent.current) return;
    const roots = document.querySelectorAll<HTMLElement>("[data-maslama-vc]");
    if (roots.length === 0) return;

    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (!e.isIntersecting) continue;
          if (viewContentSent.current) return;
          viewContentSent.current = true;
          trackViewItem(product);
          io.disconnect();
          return;
        }
      },
      { root: null, threshold: 0.2, rootMargin: "0px 0px -8% 0px" },
    );

    roots.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [active, preview, product]);

  useEffect(() => {
    if (!active || preview) return;
    const onClick = (ev: MouseEvent) => {
      const t = ev.target;
      if (!(t instanceof Element)) return;
      const a = t.closest("a[href]");
      if (!a) return;
      const href = a.getAttribute("href") ?? "";
      if (!href.includes("#checkout-")) return;
      const line: CartLine = {
        productId: product.id,
        variantLabel: product.variants[0]?.label ?? null,
        quantity: 1,
        product,
      };
      trackAddToCart(line);
    };
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, [active, preview, product]);

  useEffect(() => {
    if (!active || preview) return;
    const roots = document.querySelectorAll<HTMLElement>('[id^="checkout-"]');
    if (roots.length === 0) return;
    let sent = false;
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (!e.isIntersecting) continue;
          if (sent || initiateCheckoutSent.current) return;
          sent = true;
          initiateCheckoutSent.current = true;
          const variantLabel = product.variants[0]?.label ?? null;
          const value = unitPriceForVariant(product, variantLabel);
          trackCheckoutFromProduct(product, value, 1);
          io.disconnect();
          return;
        }
      },
      { root: null, threshold: 0.15, rootMargin: "0px" },
    );
    roots.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [active, preview, product]);

  useEffect(() => {
    if (!active || preview) return;
    const onLead = (ev: Event) => {
      const ce = ev as CustomEvent<Record<string, unknown> | undefined>;
      const detail = ce.detail && typeof ce.detail === "object" ? ce.detail : undefined;
      trackLead(detail);
    };
    window.addEventListener("maslama:meta-lead", onLead as EventListener);
    return () => window.removeEventListener("maslama:meta-lead", onLead as EventListener);
  }, [active, preview]);

  return null;
}
