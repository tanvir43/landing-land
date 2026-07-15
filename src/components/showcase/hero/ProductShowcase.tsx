import { ShowcaseHeroMockup } from "@/components/showcase/ShowcaseHeroMockup";
import { ProductShowcaseInteractive } from "@/components/showcase/hero/ProductShowcaseInteractive";
import { ProductShowcaseVideo } from "@/components/showcase/hero/ProductShowcaseVideo";
import type { ProductShowcaseProps } from "@/components/showcase/hero/types";

/**
 * Right-side Hero product surface.
 *
 * Modes share one outer slot so the Hero 2-column layout never changes when
 * we later switch carousel → WebM → interactive inline-edit demo.
 *
 * Current: `mode="carousel"` (default).
 * Future: set `mode="video"` or `mode="interactive"` — no Hero redesign.
 */
export function ProductShowcase({
  mode = "carousel",
  carousel,
  video,
  interactive,
  className = "",
}: ProductShowcaseProps) {
  return (
    <div
      className={`min-w-0 w-full lg:pl-2 ${className}`}
      data-product-showcase={mode}
    >
      {/*
        Stable stage: same column width / stacking context for every mode.
        Video & interactive should fill this slot edge-to-edge (same browser
        chrome height rhythm as the carousel). Prefer WebM when adding video.
      */}
      <div className="w-full">
        {mode === "carousel" ? (
          <ShowcaseHeroMockup
            cards={carousel.cards}
            fallbackHref={carousel.fallbackHref}
            fallbackLabel={carousel.fallbackLabel}
          />
        ) : null}

        {mode === "video" && video ? <ProductShowcaseVideo {...video} /> : null}

        {/*
          Future:
          Replace carousel with autoplay product demonstration /
          inline-edit landing customization demo via mode="interactive".
        */}
        {mode === "interactive" ? (
          <ProductShowcaseInteractive {...interactive} />
        ) : null}
      </div>
    </div>
  );
}
