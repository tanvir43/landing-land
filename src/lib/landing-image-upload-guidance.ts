/**
 * Per-template pixel / aspect suggestions for landing image uploads (admin editor).
 * Aligns with `landing-media-slots.ts` frames where bespoke templates use LandingMediaSlot.
 */

import type { LandingBlock } from "@/lib/landing-blocks";

type HeroBlockSlice = Pick<
  Extract<LandingBlock, { type: "hero" }>,
  | "bannerUrl"
  | "imageSectionEnabled"
  | "imageSectionUrl"
  | "videoEnabled"
  | "layout"
>;

/** MFC split column: main banner + optional strip enabled. */
export function isMfcSplitProductHero(block: HeroBlockSlice): boolean {
  const banner = Boolean(block.bannerUrl?.trim());
  const strip = Boolean(block.imageSectionUrl?.trim());
  return (
    banner &&
    block.imageSectionEnabled === true &&
    strip &&
    block.videoEnabled !== true
  );
}

function compact(...lines: string[]): string {
  return lines.filter(Boolean).join("\n\n");
}

/** Checkout block — square-ish thumbnail beside product name (inline + drawer cart). */
export function getCheckoutProductImageUploadHint(): string {
  return compact(
    "Shown in the checkout summary next to the product name.",
    "Square or 4∶5 product shots work well — ideal at least 512×512 px; JPEG, PNG, or WebP.",
    "Leave empty to use the linked catalog product’s first image.",
  );
}

/** Main hero banner upload (first image in Hero block). */
export function getHeroBannerUploadHint(
  templateId: string | null | undefined,
  block: HeroBlockSlice,
): string {
  const base =
    "JPEG, PNG, or WebP — compressed in the browser before upload. Larger sources stay sharper on retina.";

  if (templateId === "minimal-fast-commerce") {
    if (isMfcSplitProductHero(block)) {
      return compact(
        "Template: Minimal Fast Commerce — split layout (primary column).",
        "Frame ≈ 4∶5 portrait (product shot). Ideal 1200×1500 px — minimum 960×1200 px. Keep the subject in the upper–middle area (safe crop).",
        base,
      );
    }
    return compact(
      "Template: Minimal Fast Commerce — full-width band under headline.",
      "Frame 16∶9. Ideal 1920×1080 px — minimum 1280×720 px. Wide landscape; subject in center or top third.",
      base,
    );
  }

  if (templateId === "flash-deal-funnel") {
    return compact(
      "Template: Flash Deal Funnel — promo hero strip.",
      "Frame ~4∶3 on small screens, ~16∶9 from sm breakpoint (cropped to fit). Ideal 1920×1080 px — minimum 1600×900 px.",
      base,
    );
  }

  if (templateId === "story-led-trust-commerce") {
    return compact(
      "Template: Story-Led Trust Commerce — documentary masthead beside long headline.",
      "Frame ≈ 4∶5 portrait (hands, jar, or grove). Ideal 1200×1500 px — minimum 960×1200 px; keep subject slightly above centre for gentle crop.",
      base,
    );
  }

  if (templateId === "food-spice-market") {
    return compact(
      "Template: Spice Market — full-bleed tall hero with overlays.",
      "Ideal 2400×1600 px or 1920×1280 px (~3∶2); minimum long edge 1600 px. 16∶9 also works — avoid extremely wide-only compositions.",
      base,
    );
  }

  if (templateId === "saas-aurora-product-led") {
    return compact(
      "Template: SaaS Aurora — split hero panel.",
      "Ideal 1600×1000 px (≈16∶10) or 1920×1080 px; minimum 1280×800 px.",
      base,
    );
  }

  const layout = block.layout ?? "overlay";
  if (layout === "stacked") {
    return compact(
      "Generic stacked hero — image band above text (≈16∶10 in viewer).",
      "Ideal 1600×1000 px — minimum 1280×800 px.",
      base,
    );
  }

  return compact(
    "Generic overlay hero — wide band (~21∶9 with height cap).",
    "Ideal 1920×823 px (~21∶9) or 1920×1080 cropped; minimum long edge 1280 px.",
    base,
  );
}

/** Optional “image section above hero” / MFC secondary strip. */
export function getHeroImageSectionUploadHint(templateId: string | null | undefined): string {
  const base =
    "JPEG, PNG, or WebP — compressed in the browser before upload.";

  if (templateId === "minimal-fast-commerce") {
    return compact(
      "Minimal Fast Commerce — secondary strip (16∶9).",
      "Ideal 1280×720 px — minimum 960×540 px. Landscape thumbnail / lifestyle slice.",
      base,
    );
  }

  return compact(
    "Stacked hero extra image (≈16∶10 framed).",
    "Ideal 1600×1000 px — minimum 1280×800 px.",
    base,
  );
}

/** Image + text block. */
export function getImageTextUploadHint(
  templateId: string | null | undefined,
  sourceKey?: string | null,
): string {
  const base =
    "JPEG, PNG, or WebP — compressed in the browser before upload.";

  if (templateId === "flash-deal-funnel" && sourceKey === "problem-solution") {
    return compact(
      "Flash Deal — problem/solution visual (≈5∶4).",
      "Ideal 1200×960 px — minimum 900×720 px.",
      base,
    );
  }

  if (templateId === "story-led-trust-commerce" && sourceKey === "origin") {
    return compact(
      "Story-Led Trust Commerce — origin chapter (4∶3 split frame).",
      "Ideal 1400×1050 px — minimum 1000×750 px. Show people, place, or process — not a pack shot grid.",
      base,
    );
  }

  return compact(
    "Editorial split image (4∶3 frame).",
    "Ideal 1400×1050 px — minimum 1000×750 px.",
    base,
  );
}

/** Optional screenshot per testimonial row. */
export function getTestimonialReviewImageUploadHint(templateId: string | null | undefined): string {
  const base =
    "JPEG, PNG, or WebP. Uploading hides the written quote on the live page for that row.";

  if (templateId === "flash-deal-funnel") {
    return compact(
      "Flash Deal — review card (4∶3).",
      "Ideal 1200×900 px — minimum 900×675 px. Chat / review screenshots: keep text large enough to stay readable when cropped.",
      base,
    );
  }

  if (templateId === "minimal-fast-commerce") {
    return compact(
      "Minimal Fast Commerce — testimonial photo (4∶3).",
      "Ideal 1200×900 px — minimum 900×675 px.",
      base,
    );
  }

  if (templateId === "story-led-trust-commerce") {
    return compact(
      "Story-Led Trust Commerce — reactions stay typographic; screenshots optional.",
      "Ideal 1200×900 px — minimum 900×675 px. Prefer readable text if you use chat screenshots.",
      base,
    );
  }

  return compact(
    "Testimonial photo (4∶3 frame).",
    "Ideal 1200×900 px — minimum 900×675 px.",
    base,
  );
}

/** Logo strip uses pasted URLs (no upload zone) — short note for merchants. */
export function getLogoStripUrlGuidance(templateId: string | null | undefined): string {
  if (templateId === "minimal-fast-commerce") {
    return "Trust rail displays logos ≈120×28 px (contain). Use transparent PNG or SVG — ideal source ~240×56 px (2×) or vector; keep horizontal logos under ~600 px wide before scaling.";
  }
  return "Grid displays logos ≈140×32 px (contain). Transparent PNG/SVG — ideal ~280×64 px (2×) or wider vector; avoid tiny bitmaps below 120 px wide.";
}

/** Package / bundle rail cards (trending combos, showcase picks). */
export function getPackageGridCardUploadHint(templateId: string | null | undefined): string {
  const base =
    "JPEG, PNG, or WebP — compressed in the browser before upload. After uploading, use Photo in frame and Focal point (below) to tune crop — same idea as the hero banner.";
  if (templateId === "flash-deal-funnel") {
    return compact(
      "Flash Deal — bundle / hot-pick card uses a 4∶5 portrait tile.",
      "Ideal 1080×1350 px — minimum 800×1000 px. Works best with a clear product or pack shot.",
      base,
    );
  }
  if (templateId === "minimal-fast-commerce") {
    return compact(
      "Minimal Fast Commerce — trending picks rail uses the same 4∶5 card frame.",
      "Ideal 1080×1350 px — minimum 800×1000 px.",
      base,
    );
  }
  if (templateId === "story-led-trust-commerce") {
    return compact(
      "Story-Led Trust Commerce — alternating wide and portrait showcase frames.",
      "Wide rows use ≈16∶10 (ideal 1600×1000 px). Portrait rows use 4∶5 (ideal 1080×1350 px). Upload per item when you want each pick to carry its own mood.",
      base,
    );
  }

  return compact(
    "Package card photo — shown in a 4∶5 frame on rails and grids.",
    "Ideal 1080×1350 px — minimum 800×1000 px.",
    base,
  );
}
