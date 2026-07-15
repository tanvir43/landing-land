import type { ReactNode } from "react";

import type { ShowcaseGalleryCard } from "@/lib/showcase-gallery";

/**
 * Hero product surface modes. Swap via `ProductShowcase` prop — hero grid
 * layout stays the same for every mode.
 *
 * Future:
 * - `video` → muted autoplay WebM (poster still while loading)
 * - `interactive` → inline-edit product demonstration
 */
export type ProductShowcaseMode = "carousel" | "video" | "interactive";

export type ProductShowcaseCarouselProps = {
  cards: ShowcaseGalleryCard[];
  fallbackHref: string;
  fallbackLabel: string;
};

/** Prepared for WebM migration — unused until `mode="video"`. */
export type ProductShowcaseVideoProps = {
  /** Prefer `.webm`; keep `<source>` order WebM-first when implementing. */
  src: string;
  poster?: string;
  /** Accessible label for the silent demo. */
  label?: string;
};

/** Prepared for inline-edit demo — unused until `mode="interactive"`. */
export type ProductShowcaseInteractiveProps = {
  children?: ReactNode;
};

export type ProductShowcaseProps = {
  /**
   * Active surface. Default `carousel` keeps today’s gallery mockup.
   * Flip this prop later — no Hero redesign required.
   */
  mode?: ProductShowcaseMode;
  carousel: ProductShowcaseCarouselProps;
  /** Optional until video mode ships. */
  video?: ProductShowcaseVideoProps;
  /** Optional until interactive demo ships. */
  interactive?: ProductShowcaseInteractiveProps;
  className?: string;
};
