import type { LandingThemeLocale } from "@/lib/landing-blocks";

export function csfPreferCompactLayout(previewViewport?: "mobile" | "desktop"): boolean {
  return previewViewport === "mobile";
}

export function csfLeadingVar(locale: LandingThemeLocale): string {
  return locale === "bn" ? "var(--lp-leading-bn)" : "var(--lp-leading-en)";
}

export function csfCheckoutHref(checkoutAnchorId: string | null): string {
  return checkoutAnchorId ? `#checkout-${checkoutAnchorId}` : "#";
}

export function csfSplitBody(body: string): { lead: string; rest: string } {
  const parts = body.trim().split(/\n\n+/);
  return { lead: parts[0] ?? "", rest: parts.slice(1).join("\n\n") };
}

export function csfChapterLabel(locale: LandingThemeLocale, n: number): string {
  const pad = String(n).padStart(2, "0");
  return locale === "bn" ? `ধাপ ${pad}` : `Step ${pad}`;
}

export function csfDefaultHeroCta(locale: LandingThemeLocale): { primary: string; secondary: string } {
  return locale === "bn"
    ? { primary: "অর্ডার করুন", secondary: "আরও পড়ুন" }
    : { primary: "Place order", secondary: "Read more" };
}

export function csfPainEyebrow(locale: LandingThemeLocale): string {
  return locale === "bn" ? "সাধারণ অভিজ্ঞতা" : "Common experience";
}

export function csfSolutionEyebrow(locale: LandingThemeLocale): string {
  return locale === "bn" ? "আমাদের পণ্য" : "Our product";
}
