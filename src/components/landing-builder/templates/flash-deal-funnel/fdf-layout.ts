/**
 * Mobile-first layout tokens for Flash Deal Funnel — single source for padding,
 * width clamps, and bottom reserve when the sticky COD bar is visible (< md).
 */

/** Horizontal gutter: matches safe visual inset on narrow phones */
export const fdfPadX = "px-4 sm:px-6";

/** Max content row */
export const fdfContainer = `mx-auto w-full min-w-0 max-w-6xl ${fdfPadX}`;

/**
 * Bottom padding under main checkout when sticky bar may cover content.
 * Sticky bar ~56–72px + safe-area + buffer.
 */
export const fdfCheckoutBottomMobile =
  "pb-[calc(6.75rem+env(safe-area-inset-bottom,0px))]" as const;

/** Last band above footer — still clears sticky while scrolling */
export const fdfLastBandBottomMobile =
  "pb-[calc(5.75rem+env(safe-area-inset-bottom,0px))]" as const;

/** Bundle rail card width — avoids 100vw horizontal scrollbar + respects gutters */
export const fdfBundleCardW = "w-[min(17rem,calc(100vw-2.5rem))]" as const;
