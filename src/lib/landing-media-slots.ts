/**
 * Central commerce media slot registry.
 * All landing templates consume images through LandingMediaSlot — never ad-hoc aspect/object-fit.
 */

export type LandingMediaSlotId =
  | "mfc.hero.banner"
  | "mfc.hero.product"
  | "mfc.hero.strip"
  | "sltr.hero.masthead"
  | "sltr.showcase.panorama"
  | "fdf.hero.offer"
  | "commerce.packageCard"
  | "commerce.socialProof"
  | "fdf.editorial.hero"
  | "commerce.editorial.split"
  | "trust.logo"
  | "commerce.trust.logoGrid"
  | "commerce.integrationTile"
  | "checkout.productThumb";

export type LandingMediaSlotConfig = {
  /** Outer frame: positioning, aspect, overflow, surface bg, radius (where applicable). */
  frameClassName: string;
  /** Applied to OptimizedImage — fit + focal bias only. */
  imageClassName: string;
  /** Next/Image sizes hint — must match layout breakpoints. */
  sizes: string;
  defaultQuality?: number;
};

export const LANDING_MEDIA_SLOTS: Record<LandingMediaSlotId, LandingMediaSlotConfig> = {
  /** MFC full-bleed hero band under copy — taller than ultrawide 21:9 so the photo reads clearly above the fold. */
  "mfc.hero.banner": {
    frameClassName:
      "relative aspect-[16/9] w-full min-h-[11rem] overflow-hidden bg-[var(--lp-surface-alt)] sm:min-h-[13rem]",
    imageClassName: "object-cover object-center",
    sizes: "100vw",
    defaultQuality: 88,
  },
  /** MFC split layout primary product frame — vertical commerce ratio, bias top for handheld products/faces. */
  "mfc.hero.product": {
    frameClassName:
      "relative aspect-[4/5] w-full max-h-[min(70vh,520px)] overflow-hidden rounded-[var(--lp-radius-lg)] bg-[var(--lp-surface-alt)]",
    imageClassName: "object-cover object-[center_35%]",
    sizes: "(min-width: 768px) 38vw, 100vw",
    defaultQuality: 88,
  },
  /** MFC secondary strip under primary — consistent wide thumbnail. */
  "mfc.hero.strip": {
    frameClassName:
      "relative aspect-[16/9] w-full overflow-hidden rounded-[var(--lp-radius-md)] bg-[var(--lp-surface-alt)]",
    imageClassName: "object-cover object-center",
    sizes: "(min-width: 768px) 38vw, 100vw",
    defaultQuality: 85,
  },
  /** Story-Led Trust Commerce — documentary hero figure; slight portrait bias for food craft. */
  "sltr.hero.masthead": {
    frameClassName:
      "relative aspect-[4/5] w-full max-h-[min(72vh,560px)] overflow-hidden rounded-[var(--lp-radius-lg)] border border-[var(--lp-border)] bg-[var(--lp-surface-alt)] shadow-sm",
    imageClassName: "object-cover object-[center_40%]",
    sizes: "(min-width: 768px) 42vw, 100vw",
    defaultQuality: 88,
  },
  /** Story-Led Trust Commerce — wide “chapter” product frame (editorial rail, not a marketplace card). */
  "sltr.showcase.panorama": {
    frameClassName:
      "relative aspect-[16/10] w-full overflow-hidden rounded-[var(--lp-radius-md)] bg-[var(--lp-surface-alt)]",
    imageClassName: "object-cover object-center",
    sizes: "(min-width: 1024px) 55vw, 100vw",
    defaultQuality: 86,
  },
  /** FDF promo hero — generous vertical space; caps stay viewport-aware for mobile chrome. */
  "fdf.hero.offer": {
    frameClassName:
      "relative aspect-[4/3] w-full max-h-[min(54svh,380px)] overflow-hidden bg-[var(--lp-surface-alt)] sm:aspect-[16/9] sm:max-h-[min(46svh,440px)]",
    imageClassName: "object-cover object-center",
    sizes: "100vw",
    defaultQuality: 88,
  },
  /** Package / showcase rail cards — portrait product tile (MFC + FDF bundles). */
  "commerce.packageCard": {
    frameClassName:
      "relative aspect-[4/5] w-full overflow-hidden rounded-[var(--lp-radius-md)] bg-[var(--lp-surface-alt)]",
    imageClassName: "object-cover object-[center_35%]",
    sizes: "(max-width: 768px) 85vw, 248px",
    defaultQuality: 85,
  },
  /** Review / social proof photo cards — shared by MFC generic testimonials + FDF social proof. */
  "commerce.socialProof": {
    frameClassName:
      "relative aspect-[4/3] w-full overflow-hidden rounded-[var(--lp-radius-md)] bg-[var(--lp-surface-alt)]",
    imageClassName: "object-cover object-center",
    sizes: "(max-width: 768px) 100vw, 33vw",
    defaultQuality: 82,
  },
  /** FDF problem/solution editorial visual — slightly squat vs 4:3 for calmer fold. */
  "fdf.editorial.hero": {
    frameClassName:
      "relative aspect-[5/4] w-full max-w-xl overflow-hidden rounded-[var(--lp-radius-lg)] border border-[var(--lp-border)] bg-[var(--lp-surface-alt)] shadow-sm lg:max-w-none",
    imageClassName: "object-cover object-center",
    sizes: "(max-width: 1024px) 100vw, 50vw",
    defaultQuality: 85,
  },
  /** Generic image + text split sections (non-FDF) — stable 4:3 commerce frame. */
  "commerce.editorial.split": {
    frameClassName:
      "relative aspect-[4/3] w-full overflow-hidden rounded-2xl bg-[var(--lp-surface-alt)]",
    imageClassName: "object-cover object-center",
    sizes: "(max-width: 768px) 100vw, 50vw",
    defaultQuality: 85,
  },
  /** Trust / logo strip — fixed rail height; variable logo aspect handled by contain. */
  "trust.logo": {
    frameClassName:
      "relative h-7 w-[120px] max-w-[120px] shrink-0 overflow-hidden bg-transparent",
    imageClassName: "object-contain object-center",
    sizes: "120px",
    defaultQuality: 80,
  },
  /** Generic logo strip grid (multi-column) — slightly taller rail than MFC trust row. */
  "commerce.trust.logoGrid": {
    frameClassName:
      "relative mx-auto h-8 w-[140px] max-w-[140px] shrink-0 overflow-hidden bg-transparent",
    imageClassName: "object-contain object-center",
    sizes: "140px",
    defaultQuality: 80,
  },
  /** Integrations grid — small square tile; logos use contain. */
  "commerce.integrationTile": {
    frameClassName:
      "relative h-10 w-10 shrink-0 overflow-hidden rounded-[var(--lp-radius-sm)] bg-[var(--lp-surface-alt)]",
    imageClassName: "object-contain object-center",
    sizes: "40px",
    defaultQuality: 78,
  },
  /** Inline checkout product thumbnail — fixed square, never stretches layout. */
  "checkout.productThumb": {
    frameClassName:
      "relative h-20 w-20 shrink-0 overflow-hidden rounded-lg bg-[var(--lp-surface-alt)]",
    imageClassName: "object-cover object-center",
    sizes: "80px",
    defaultQuality: 78,
  },
};

export function getLandingMediaSlotConfig(id: LandingMediaSlotId): LandingMediaSlotConfig {
  return LANDING_MEDIA_SLOTS[id];
}
