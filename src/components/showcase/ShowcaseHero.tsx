import type { ShowcaseFeaturedPublicConfig } from "@/lib/showcase-featured";
import type { ShowcaseGalleryCard } from "@/lib/showcase-gallery";
import { HeroContent } from "@/components/showcase/hero/HeroContent";
import { ProductShowcase } from "@/components/showcase/hero/ProductShowcase";

/**
 * Homepage Hero shell — fixed 2-column layout.
 * Left: HeroContent (copy + CTAs + trust).
 * Right: ProductShowcase (carousel today; video / interactive later).
 *
 * Do not redesign this grid when swapping ProductShowcase modes.
 */
export function ShowcaseHero({
  featured,
  galleryCards = [],
}: {
  featured: ShowcaseFeaturedPublicConfig;
  galleryCards?: ShowcaseGalleryCard[];
}) {
  const fallbackHref = galleryCards[0]?.previewHref ?? featured.exampleHref;
  const fallbackLabel = galleryCards[0]?.title ?? featured.cardTitle ?? "Landing preview";

  return (
    <section className="relative overflow-hidden bg-white">
      <div className="so-marketing-container relative grid items-center gap-12 py-20 lg:grid-cols-2 lg:gap-10 lg:py-24 xl:gap-12">
        <HeroContent />

        {/*
          Product is the strongest visual. Toggle showcase mode here later —
          e.g. mode="interactive" for the inline-edit demo — without touching
          the grid above.
        */}
        <ProductShowcase
          mode="carousel"
          carousel={{
            cards: galleryCards,
            fallbackHref,
            fallbackLabel,
          }}
        />
      </div>
    </section>
  );
}
