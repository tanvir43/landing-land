"use client";

import { useEffect, useState } from "react";
import { useReducedMotion } from "framer-motion";

/**
 * Tracks whether the viewport currently matches a desktop-class width.
 *
 * Heavy framer-motion effects (ken-burns banners, scroll-driven parallax)
 * are only visually meaningful on larger screens and add measurable
 * jank on mobile, especially on lower-end devices. Using this hook lets
 * a component opt those effects out below the breakpoint while keeping
 * the rest of the layout interactive.
 *
 * Returns `false` on the server and on the first client render to avoid
 * hydration mismatches; flips to the real value after mount, then tracks
 * resizes via the MediaQueryList change event.
 */
export function useIsDesktop(minWidthPx = 768): boolean {
  const [isDesktop, setIsDesktop] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) return;
    const mql = window.matchMedia(`(min-width: ${minWidthPx}px)`);
    const update = () => setIsDesktop(mql.matches);
    update();
    if (mql.addEventListener) {
      mql.addEventListener("change", update);
      return () => mql.removeEventListener("change", update);
    }
    mql.addListener(update);
    return () => mql.removeListener(update);
  }, [minWidthPx]);

  return isDesktop;
}

/**
 * Combined guard for "heavy" motion effects (ken-burns, parallax, etc.).
 *
 * Returns `true` only when the user has NOT requested reduced motion AND
 * the viewport is desktop-class. Light reveals (whileInView fade/slide)
 * should keep using `useReducedMotion()` directly so they still play on
 * mobile.
 */
export function useHeavyMotionEnabled(minWidthPx = 768): boolean {
  const reduced = useReducedMotion();
  const isDesktop = useIsDesktop(minWidthPx);
  return !reduced && isDesktop;
}
