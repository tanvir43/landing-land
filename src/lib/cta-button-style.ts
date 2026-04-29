import type { CSSProperties } from "react";
import { pickContrastingInkForHex } from "@/lib/landing-theme";

/**
 * Checkout primary actions — colors live in `globals.css` as
 * `.lp-checkout-primary-cta` so nested CSS `var()` fallbacks are not broken
 * by Tailwind arbitrary-value parsing.
 */
export const checkoutPrimaryCtaCoreClassName =
  "lp-checkout-primary-cta rounded-xl py-3 font-bold tracking-tight";

export type CtaButtonColorFields = {
  ctaButtonColor?: string;
  ctaButtonTextColor?: string;
};

/** Inline styles when a block opts into a custom CTA fill (and optional label color). */
export function blockCtaButtonStyle(fields: CtaButtonColorFields): CSSProperties | undefined {
  const bg = fields.ctaButtonColor?.trim();
  if (!bg) return undefined;
  const customText = fields.ctaButtonTextColor?.trim();
  return {
    backgroundColor: bg,
    color: customText || pickContrastingInkForHex(bg, "#ffffff"),
  };
}
