import type { LandingBlock, LandingThemeLocale } from "@/lib/landing-blocks";

/** Stable `sourceKey` values for the educational book commerce bespoke layout. */
export const EBC_SOURCE_KEYS = {
  hero: "hero",
  benefits: "benefits",
  /** Catalog default; `book-preview` alias kept for forward-compatible routing. */
  preview: "preview",
  bookPreview: "book-preview",
  trust: "trust",
  faq: "faq",
  checkout: "checkout",
  cta: "cta",
} as const;

export type EbcSourceKey = (typeof EBC_SOURCE_KEYS)[keyof typeof EBC_SOURCE_KEYS];

/** Locale-aware leading for Bengali vs English body copy. */
export function ebcLeadingVar(locale: LandingThemeLocale): string {
  return locale === "bn" ? "var(--lp-leading-bn)" : "var(--lp-leading-en)";
}

/** Mobile preview viewport forces compact single-column composition. */
export function ebcPreferCompactLayout(
  previewViewport?: "mobile" | "desktop",
): boolean {
  return previewViewport === "mobile";
}

/** Anchor href for in-page jump to the inline checkout block. */
export function ebcCheckoutHref(checkoutAnchorId: string | null): string {
  return checkoutAnchorId ? `#checkout-${checkoutAnchorId}` : "#lp-checkout";
}

/** Find the first block matching a `sourceKey` (also accepts `book-preview` ↔ `preview`). */
export function ebcFindBlock(
  blocks: LandingBlock[],
  sourceKey: string,
): LandingBlock | undefined {
  const normalized = sourceKey.trim();
  const aliases =
    normalized === EBC_SOURCE_KEYS.preview
      ? [EBC_SOURCE_KEYS.preview, EBC_SOURCE_KEYS.bookPreview]
      : normalized === EBC_SOURCE_KEYS.bookPreview
        ? [EBC_SOURCE_KEYS.bookPreview, EBC_SOURCE_KEYS.preview]
        : [normalized];

  return blocks.find((b) => {
    const sk =
      "sourceKey" in b && typeof b.sourceKey === "string" ? b.sourceKey.trim() : "";
    return aliases.includes(sk);
  });
}

/** Human-readable stub label for admin preview scaffolding. */
export function ebcStubSectionTitle(
  sourceKey: string,
  locale: LandingThemeLocale,
): string {
  const labels: Record<string, { bn: string; en: string }> = {
    hero: { bn: "হিরো (কভার)", en: "Hero (cover)" },
    benefits: { bn: "সুবিধাসমূহ", en: "Benefits" },
    preview: { bn: "বইয়ের ঝলক", en: "Book preview" },
    "book-preview": { bn: "বইয়ের ঝলক", en: "Book preview" },
    trust: { bn: "বিশ্বাস ব্যান্ড", en: "Trust band" },
    faq: { bn: "প্রশ্নোত্তর", en: "FAQ" },
    checkout: { bn: "অর্ডার ফর্ম", en: "Checkout" },
    cta: { bn: "শেষ CTA", en: "Closing CTA" },
  };
  const entry = labels[sourceKey.trim()];
  if (!entry) return sourceKey;
  return entry[locale];
}

export function ebcDefaultHeroTrustChips(locale: LandingThemeLocale): string[] {
  return locale === "bn"
    ? ["COD যেখানে ডেলিভারি", "দ্রুত ডিসপ্যাচ", "অরিজিনাল বই"]
    : ["COD where we deliver", "Fast dispatch", "Authentic book"];
}

export function ebcDefaultCheckoutTrustChips(locale: LandingThemeLocale): string[] {
  return locale === "bn"
    ? ["ক্যাশ অন ডেলিভারি", "অরিজিনাল বই", "সাপোর্ট"]
    : ["Cash on delivery", "Authentic book", "Support"];
}

export function ebcResolveStringList(
  stored: string[] | undefined,
  defaults: string[],
  editing: boolean,
): { value: string; pathIndex: number }[] {
  const count = Math.max(defaults.length, stored?.length ?? 0, editing ? defaults.length : 0);
  return Array.from({ length: count }, (_, i) => ({
    value: stored?.[i]?.trim() || defaults[i] || "",
    pathIndex: i,
  })).filter((row) => row.value || editing);
}
