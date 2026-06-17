import type { LandingBlock, LandingThemeLocale } from "@/lib/landing-blocks";

/** Stable `sourceKey` values for the educational book commerce bespoke layout. */
export const EBC_SOURCE_KEYS = {
  hero: "hero",
  benefits: "benefits",
  /** Catalog default; `book-preview` alias kept for forward-compatible routing. */
  preview: "preview",
  bookPreview: "book-preview",
  faq: "faq",
  checkout: "checkout",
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
    faq: { bn: "প্রশ্নোত্তর", en: "FAQ" },
    checkout: { bn: "অর্ডার ফর্ম", en: "Checkout" },
  };
  const entry = labels[sourceKey.trim()];
  if (!entry) return sourceKey;
  return entry[locale];
}
