"use client";

import { useEffect, useState } from "react";
import { useReducedMotion } from "framer-motion";
import type { HTMLMotionProps } from "framer-motion";

/**
 * Desktop viewport gate for heavier effects (mirrors spice-market).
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

export function useHeavyMotionEnabled(minWidthPx = 768): boolean {
  const reduced = useReducedMotion();
  const isDesktop = useIsDesktop(minWidthPx);
  return !reduced && isDesktop;
}

/**
 * Shared `whileInView` fade/slide props for SaaS Aurora sections.
 * Respects reduced motion (no animation, content shows immediately).
 */
export function useViewFadeMotion(delay = 0): Pick<
  HTMLMotionProps<"div">,
  "initial" | "whileInView" | "viewport" | "transition"
> {
  const reduced = useReducedMotion();
  if (reduced) {
    return {
      initial: false,
      whileInView: undefined,
      viewport: undefined,
      transition: undefined,
    };
  }
  return {
    initial: { opacity: 0, y: 18 },
    whileInView: { opacity: 1, y: 0 },
    viewport: { once: true, margin: "-40px 0px -80px 0px" },
    transition: {
      duration: 0.42,
      delay,
      ease: [0.2, 0.7, 0.1, 1],
    },
  };
}
