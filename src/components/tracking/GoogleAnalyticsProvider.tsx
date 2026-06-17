"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import Script from "next/script";
import type { GA4StandardEvent } from "@/lib/ga4/types";
import { loadAndInitGA4 } from "@/lib/ga4/load-gtag";
import { setGA4Emitter } from "@/lib/ga4/emit-ga4";
import { logGA4Debug } from "@/lib/ga4/debug";

type Ctx = {
  active: boolean;
  ready: boolean;
  track: (event: GA4StandardEvent, payload?: Record<string, unknown>) => void;
};

const GoogleAnalyticsContext = createContext<Ctx | null>(null);

export function useGoogleAnalytics(): Ctx | null {
  return useContext(GoogleAnalyticsContext);
}

/**
 * SSR-safe GA4 script tags for landing pages. Idempotent with `loadAndInitGA4`
 * (used by `GoogleAnalyticsProvider` for event emission).
 */
export function GoogleAnalyticsScripts({ measurementId }: { measurementId: string }) {
  if (!measurementId) return null;

  return (
    <>
      <Script
        src={`https://www.googletagmanager.com/gtag/js?id=${measurementId}`}
        strategy="afterInteractive"
      />
      <Script id={`maslama-ga4-${measurementId}`} strategy="afterInteractive">
        {`
          window.dataLayer = window.dataLayer || [];
          function gtag(){dataLayer.push(arguments);}
          gtag('js', new Date());
          gtag('config', '${measurementId}', { send_page_view: false });
        `}
      </Script>
    </>
  );
}

export function GoogleAnalyticsProvider({
  active,
  measurementId,
  preview,
  children,
}: {
  active: boolean;
  measurementId: string | null;
  preview?: boolean;
  children: ReactNode;
}) {
  const [ready, setReady] = useState(false);

  const track = useCallback(
    (event: GA4StandardEvent, payload?: Record<string, unknown>) => {
      if (!active || preview || typeof window === "undefined" || !measurementId) return;
      loadAndInitGA4(measurementId);
      const gtag = window.gtag;
      if (typeof gtag !== "function") return;
      logGA4Debug(event, payload);
      if (payload && Object.keys(payload).length > 0) {
        gtag("event", event, payload);
      } else {
        gtag("event", event);
      }
    },
    [active, preview, measurementId],
  );

  useEffect(() => {
    if (!active || preview || !measurementId) {
      setGA4Emitter(null);
      return;
    }
    setGA4Emitter((event, payload) => {
      track(event, payload);
    });
    return () => setGA4Emitter(null);
  }, [active, preview, measurementId, track]);

  useEffect(() => {
    if (!active || preview || !measurementId) {
      setReady(false);
      return;
    }
    loadAndInitGA4(measurementId);
    setReady(true);
  }, [active, preview, measurementId]);

  const value = useMemo<Ctx>(
    () => ({
      active: Boolean(active && measurementId),
      ready,
      track,
    }),
    [active, measurementId, ready, track],
  );

  if (!active || preview || !measurementId) {
    return (
      <GoogleAnalyticsContext.Provider
        value={{ active: false, ready: false, track: () => {} }}
      >
        {children}
      </GoogleAnalyticsContext.Provider>
    );
  }

  return (
    <GoogleAnalyticsContext.Provider value={value}>{children}</GoogleAnalyticsContext.Provider>
  );
}
