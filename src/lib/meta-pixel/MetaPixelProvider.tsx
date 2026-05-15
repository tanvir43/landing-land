"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import type { LandingProduct } from "@/components/landing/types";
import { injectFbqBootstrap, initMetaPixelOnce, loadAndInitMetaPixel } from "./load-fbq";
import { setMetaPixelEmitter } from "./emit-meta-pixel";
import type { MetaStandardEvent } from "./types";
import { addToCartPayloadForLine, viewContentPayloadForProduct } from "./product-payload";

/** Meta Pixel deduplication: `eventID` must be fbq's 4th argument, not inside custom data (see Meta CAPI dedup docs). */
function splitPixelEventPayload(payload?: Record<string, unknown>): {
  customData: Record<string, unknown>;
  eventIdForDedup?: string;
} {
  if (!payload || Object.keys(payload).length === 0) {
    return { customData: {} };
  }
  const raw = payload.eventID ?? payload.event_id;
  const eventIdForDedup =
    typeof raw === "string" && raw.trim()
      ? raw.trim()
      : typeof raw === "number" && Number.isFinite(raw)
        ? String(raw)
        : undefined;
  const customData = { ...payload };
  delete customData.eventID;
  delete customData.event_id;
  return { customData, eventIdForDedup };
}

type Ctx = {
  active: boolean;
  track: (event: MetaStandardEvent, payload?: Record<string, unknown>) => void;
  ready: boolean;
  product: LandingProduct;
  deliveryCharge: number;
};

const MetaPixelContext = createContext<Ctx | null>(null);

export function useMetaPixel(): Ctx | null {
  return useContext(MetaPixelContext);
}

export function MetaPixelProvider({
  active,
  pixelId,
  preview,
  product,
  deliveryCharge,
  children,
}: {
  active: boolean;
  pixelId: string | null;
  preview?: boolean;
  product: LandingProduct;
  deliveryCharge: number;
  children: ReactNode;
}) {
  const [ready, setReady] = useState(false);
  const pageViewSent = useRef(false);
  const viewContentSent = useRef(false);
  const initiateCheckoutSent = useRef(false);

  const track = useCallback(
    (event: MetaStandardEvent, payload?: Record<string, unknown>) => {
      if (!active || preview || typeof window === "undefined" || !pixelId) return;
      injectFbqBootstrap();
      initMetaPixelOnce(pixelId);
      const fbq = window.fbq;
      if (typeof fbq !== "function") return;
      if (event === "InitiateCheckout" && initiateCheckoutSent.current) return;
      const { customData, eventIdForDedup } = splitPixelEventPayload(payload);
      const hasCustom = Object.keys(customData).length > 0;
      if (eventIdForDedup) {
        if (hasCustom) {
          fbq("track", event, customData, { eventID: eventIdForDedup });
        } else {
          fbq("track", event, {}, { eventID: eventIdForDedup });
        }
      } else if (hasCustom) {
        fbq("track", event, customData);
      } else {
        fbq("track", event);
      }
      if (event === "InitiateCheckout") initiateCheckoutSent.current = true;
    },
    [active, preview, pixelId],
  );

  useEffect(() => {
    if (!active || preview || !pixelId) {
      setMetaPixelEmitter(null);
      return;
    }
    setMetaPixelEmitter((event, payload) => {
      track(event, payload);
    });
    return () => setMetaPixelEmitter(null);
  }, [active, preview, pixelId, track]);

  useEffect(() => {
    if (!active || preview || !pixelId) {
      setReady(false);
      return;
    }
    let cancelled = false;
    void (async () => {
      try {
        await loadAndInitMetaPixel(pixelId);
        if (cancelled) return;
        setReady(true);
      } catch {
        if (!cancelled) setReady(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [active, preview, pixelId]);

  useEffect(() => {
    if (!ready || preview || !active) return;
    if (pageViewSent.current) return;
    pageViewSent.current = true;
    track("PageView");
  }, [ready, preview, active, track]);

  useEffect(() => {
    if (!ready || preview || !active) return;
    if (viewContentSent.current) return;
    const roots = document.querySelectorAll<HTMLElement>("[data-maslama-vc]");
    if (roots.length === 0) return;

    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (!e.isIntersecting) continue;
          if (viewContentSent.current) return;
          viewContentSent.current = true;
          track("ViewContent", viewContentPayloadForProduct(product));
          io.disconnect();
          return;
        }
      },
      { root: null, threshold: 0.2, rootMargin: "0px 0px -8% 0px" },
    );

    roots.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [ready, preview, active, track, product]);

  useEffect(() => {
    if (!ready || preview || !active) return;
    const onClick = (ev: MouseEvent) => {
      const t = ev.target;
      if (!(t instanceof Element)) return;
      const a = t.closest("a[href]");
      if (!a) return;
      const href = a.getAttribute("href") ?? "";
      if (!href.includes("#checkout-")) return;
      const line = {
        productId: product.id,
        variantLabel: product.variants[0]?.label ?? null,
        quantity: 1,
        product,
      };
      track("AddToCart", addToCartPayloadForLine(line));
    };
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, [ready, preview, active, track, product]);

  useEffect(() => {
    if (!ready || preview || !active) return;
    const roots = document.querySelectorAll<HTMLElement>('[id^="checkout-"]');
    if (roots.length === 0) return;
    const vc = viewContentPayloadForProduct(product);
    let sent = false;
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (!e.isIntersecting) continue;
          if (sent) return;
          sent = true;
          track("InitiateCheckout", {
            content_ids: [product.id],
            value: vc.value,
            currency: vc.currency,
            num_items: 1,
          });
          io.disconnect();
          return;
        }
      },
      { root: null, threshold: 0.15, rootMargin: "0px" },
    );
    roots.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [ready, preview, active, track, product]);

  useEffect(() => {
    if (!ready || preview || !active) return;
    const onLead = (ev: Event) => {
      const ce = ev as CustomEvent<Record<string, unknown> | undefined>;
      const detail = ce.detail && typeof ce.detail === "object" ? ce.detail : undefined;
      track("Lead", detail);
    };
    window.addEventListener("maslama:meta-lead", onLead as EventListener);
    return () => window.removeEventListener("maslama:meta-lead", onLead as EventListener);
  }, [ready, preview, active, track]);

  const value = useMemo<Ctx>(
    () => ({
      active: Boolean(active && pixelId),
      track,
      ready,
      product,
      deliveryCharge,
    }),
    [active, pixelId, track, ready, product, deliveryCharge],
  );

  if (!active || preview || !pixelId) {
    return (
      <MetaPixelContext.Provider
        value={{
          active: false,
          track: () => {},
          ready: false,
          product,
          deliveryCharge,
        }}
      >
        {children}
      </MetaPixelContext.Provider>
    );
  }

  return <MetaPixelContext.Provider value={value}>{children}</MetaPixelContext.Provider>;
}
