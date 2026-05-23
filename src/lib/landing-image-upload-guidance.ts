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

  if (templateId === "structured-trust-commerce") {
    return compact(
      "Template: Structured Trust Commerce — authority product frame (split hero).",
      "Frame ≈ 4∶5 portrait (pack, bottle, or hero SKU). Ideal 1200×1500 px — minimum 960×1200 px; keep label text legible in crop.",
      base,
    );
  }

  if (templateId === "story-commerce-experience") {
    return compact(
      "Template: Story Commerce Experience — cinematic full-bleed masthead with overlapping copy card.",
      "Frame ≈ 3∶4 portrait on mobile, taller on desktop (max ~72svh). Ideal 1200×1500 px — minimum 960×1200 px; keep subject in upper–middle third for the gradient fade.",
      base,
    );
  }

  if (templateId === "conversion-story-funnel") {
    return compact(
      "Template: Conversion Story Funnel — emotional hook / transformation masthead.",
      "Frame ≈ 4∶5 portrait on mobile, 16∶10 on desktop. Ideal 1200×1500 px — minimum 960×1200 px; keep faces or product in upper third for gradient fade.",
      base,
    );
  }

  if (templateId === "bd-video-sales-funnel-elite") {
    return compact(
      "Template: BD Video Sales Funnel Elite — video/poster hero (9∶16 mobile, 16∶10 desktop).",
      "Ideal 1080×1920 px vertical poster or product-in-use still — minimum 900×1600 px. Enable “Product video” and paste a YouTube/Vimeo URL for tap-to-play; poster image shows until the visitor taps play (mobile-safe, no autoplay on load).",
      base,
    );
  }

  if (templateId === "bd-organic-commerce-elite") {
    return compact(
      "Template: BD Organic Commerce Elite — appetite-led hero product framing.",
      "Frame ≈ 4∶5 portrait (mango basket, fruit close-up, branded pack, or harvest shot). Ideal 1200×1500 px — minimum 960×1200 px. Bright natural light works best — keep the subject in the upper-middle third because the floating order-pulse card overlaps the lower edge.",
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

  if (templateId === "structured-trust-commerce") {
    return compact(
      "Structured Trust Commerce — optional thin authority band above the hero (21∶9).",
      "Ideal 1920×823 px — minimum 1600×686 px. Use for lab, facility, or certificate wall — calm, not loud promo.",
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

  if (templateId === "conversion-story-funnel" && sourceKey === "problem-amplify") {
    return compact(
      "Conversion Story Funnel — problem visual (≈5∶6 portrait).",
      "Ideal 1000×1200 px — minimum 800×960 px. Show the struggle emotionally — not product hero shots.",
      base,
    );
  }

  if (templateId === "conversion-story-funnel" && sourceKey === "solution-reveal") {
    return compact(
      "Conversion Story Funnel — solution product hero (≈4∶5).",
      "Ideal 1200×1500 px — minimum 960×1200 px. Clean pack or product portrait — label legible.",
      base,
    );
  }

  if (templateId === "bd-video-sales-funnel-elite" && sourceKey === "problem-pain") {
    return compact(
      "Video Sales Funnel — “before” pain visual (≈4∶5, slightly muted).",
      "Ideal 1000×1250 px — show the frustration (messy kitchen, failed result, old tool).",
      base,
    );
  }

  if (templateId === "bd-video-sales-funnel-elite" && sourceKey === "solution-win") {
    return compact(
      "Video Sales Funnel — “after” solution visual (≈4∶5, bright product-in-use).",
      "Ideal 1200×1500 px — match your ad frame: hands using the product, clear outcome.",
      base,
    );
  }

  if (templateId === "bd-organic-commerce-elite" && sourceKey === "freshness-source") {
    return compact(
      "BD Organic Commerce Elite — farm / sourcing / process figure (≈4∶5 portrait).",
      "Ideal 1200×1500 px — minimum 960×1200 px. Farm landscape, harvest hands, packing bench, or cold-storage shot reads strongest. Floating sourcing tags overlap the edges so keep subject in the centre-upper third.",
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

  if (templateId === "structured-trust-commerce") {
    return compact(
      "Structured Trust Commerce — testimonial grid uses the same 4∶3 social-proof frame when you add a photo.",
      "Ideal 1200×900 px — minimum 900×675 px. Keep chat or receipt text large for mobile readability.",
      base,
    );
  }

  if (templateId === "bd-video-sales-funnel-elite") {
    return compact(
      "BD Video Sales Funnel Elite — reel (9∶16) or chat screenshot (4∶3) proof.",
      "Ideal 1080×1920 px vertical review clip still, or 1200×900 px messenger screenshot — large text readable on mobile.",
      base,
    );
  }

  if (templateId === "bd-organic-commerce-elite") {
    return compact(
      "BD Organic Commerce Elite — fresh proof wall (4∶3 cards).",
      "Ideal 1200×900 px — minimum 900×675 px. Unboxing photos, chat/screenshot reviews, or buyer-with-product shots work best. Avoid tiny chat text — it crops out fast on mobile.",
      base,
    );
  }

  return compact(
    "Testimonial photo (4∶3 frame).",
    "Ideal 1200×900 px — minimum 900×675 px.",
    base,
  );
}

/** Logo strip section note — sizing + upload vs URL. */
export function getLogoStripUrlGuidance(
  templateId: string | null | undefined,
  sourceKey?: string | null,
): string {
  if (templateId === "story-commerce-experience" && sourceKey === "trust-promise") {
    return compact(
      "Story Commerce Experience — promise icons sit above each label in a 2×2 grid on mobile.",
      "Upload a small square icon or badge per item (seal, COD, WhatsApp, support) — ideal 256×256 px PNG with transparency.",
      "Labels stay visible under the icon; leave image empty to show text only.",
    );
  }
  if (templateId === "minimal-fast-commerce") {
    return "Trust rail displays logos ≈120×28 px (contain). Upload or paste URL — transparent PNG/SVG, ideal ~240×56 px (2×).";
  }
  if (templateId === "structured-trust-commerce") {
    return "Credentials grid — upload a badge or mark per item, or paste a logo URL. Ideal ~280×64 px horizontal PNG/SVG (contain).";
  }
  if (templateId === "bd-organic-commerce-elite" && sourceKey === "trust-strip") {
    return "Top trust strip renders the item label inside a small green icon disc (no logo required). The renderer picks an organic-vocab icon automatically — e.g. 'Cash on Delivery' → wallet, 'Fresh harvest' → sparkles, 'Hotline 16440' → phone, '100% Organic' → sprout. Item images are ignored on this strip — text-only is the intended look.";
  }
  return "Grid displays logos ≈140×32 px (contain). Upload or paste URL — transparent PNG/SVG, ideal ~280×64 px (2×).";
}

/** Per-item logo / icon upload hint for logo-strip blocks. */
export function getLogoStripItemUploadHint(
  templateId: string | null | undefined,
  sourceKey?: string | null,
): string {
  const base =
    "JPEG, PNG, or WebP — compressed in the browser before upload. Shown with “contain” so the full graphic stays visible.";
  if (templateId === "story-commerce-experience" && sourceKey === "trust-promise") {
    return compact(
      "Promise icon — square badge above the Bengali/English label.",
      "Ideal 256×256 px — minimum 128×128 px. Simple line icons or stamps on transparent PNG work best.",
      base,
    );
  }
  if (templateId === "minimal-fast-commerce") {
    return compact(
      "Partner logo — horizontal rail, ≈120×28 px frame.",
      "Ideal 240×56 px — transparent PNG or SVG.",
      base,
    );
  }
  return compact(
    "Logo — ≈140×32 px frame (contain).",
    "Ideal 280×64 px — transparent PNG or SVG.",
    base,
  );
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
  if (templateId === "structured-trust-commerce") {
    return compact(
      "Structured Trust Commerce — product proof cards use a 1∶1 square frame.",
      "Ideal 1080×1080 px — minimum 800×800 px. Pack flat, label-forward, or ingredient flat-lay reads best.",
      base,
    );
  }

  if (templateId === "bd-video-sales-funnel-elite") {
    return compact(
      "BD Video Sales Funnel Elite — demo step card (4∶5, usage-focused).",
      "Ideal 1080×1350 px — screengrab from your ad or a clear in-use photo per step.",
      base,
    );
  }

  if (templateId === "bd-organic-commerce-elite") {
    return compact(
      "BD Organic Commerce Elite — pack rail card uses a 4∶5 portrait product tile (mobile-swipe rail).",
      "Ideal 1080×1350 px — minimum 800×1000 px. Top-down basket / pack / weighed produce shot reads strongest. Bright daylight background lets the price + savings line cut through.",
      base,
    );
  }

  return compact(
    "Package card photo — shown in a 4∶5 frame on rails and grids.",
    "Ideal 1080×1350 px — minimum 800×1000 px.",
    base,
  );
}
