"use client";

import Script from "next/script";
import type { LandingTracking } from "@/lib/landing-blocks";

/**
 * Third-party scripts for landing pages. Meta Pixel is loaded client-side via
 * `MetaPixelProvider` (tenant default + optional page override) to avoid duplicate
 * `fbq` injection and to keep GA isolated here for future TikTok / other pixels.
 */
export function LandingTrackingScripts({ tracking }: { tracking: LandingTracking }) {
  const { gaId } = tracking;
  if (!gaId) return null;

  return (
    <>
      <Script src={`https://www.googletagmanager.com/gtag/js?id=${gaId}`} strategy="afterInteractive" />
      <Script id="lp-ga" strategy="afterInteractive">
        {`
              window.dataLayer = window.dataLayer || [];
              function gtag(){dataLayer.push(arguments);}
              gtag('js', new Date());
              gtag('config', '${gaId}');
            `}
      </Script>
    </>
  );
}
