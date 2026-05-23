import type { LandingThemeLocale } from "@/lib/landing-blocks";

/** True only in editor mobile preview — live pages use CSS breakpoints. */
export function scePreferCompactLayout(previewViewport?: "mobile" | "desktop"): boolean {
  return previewViewport === "mobile";
}

export function sceLeadingVar(locale: LandingThemeLocale): string {
  return locale === "bn" ? "var(--lp-leading-bn)" : "var(--lp-leading-en)";
}

export function sceCheckoutHref(checkoutAnchorId: string | null): string {
  return checkoutAnchorId ? `#checkout-${checkoutAnchorId}` : "#";
}

/** Split image-text body on double newlines — first block is lead, rest is detail. */
export function sceSplitBody(body: string): { lead: string; rest: string } {
  const parts = body.trim().split(/\n\n+/);
  return { lead: parts[0] ?? "", rest: parts.slice(1).join("\n\n") };
}

export function sceStoryEyebrow(locale: LandingThemeLocale): string {
  return locale === "bn" ? "আমাদের গল্প" : "Our story";
}

export function sceDefaultHeroCta(locale: LandingThemeLocale): { primary: string; secondary: string } {
  return locale === "bn"
    ? { primary: "অর্ডার করুন", secondary: "পণ্যের অভিজ্ঞতা দেখুন" }
    : { primary: "Place your order", secondary: "Explore the collection" };
}
