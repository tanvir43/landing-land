/**
 * Central commerce media slot registry.
 * All landing templates consume images through LandingMediaSlot — never ad-hoc aspect/object-fit.
 */

export type LandingMediaSlotId =
  | "sce.hero.masthead"
  | "sce.hero.texture"
  | "sce.story.figure"
  | "sce.experience.featured"
  | "sce.experience.frame"
  | "sce.process.primary"
  | "sce.social.avatar"
  | "csf.hero.hook"
  | "csf.problem.visual"
  | "csf.solution.product"
  | "csf.mechanism.visual"
  | "stc.hero.product"
  | "stc.hero.band"
  | "stc.proof.figure"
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
  | "commerce.hero.banner"
  | "commerce.hero.bannerTall"
  | "trust.logo"
  | "commerce.trust.logoGrid"
  | "commerce.integrationTile"
  | "checkout.productThumb"
  | "lbc.hero.masthead"
  | "lbc.hero.texture"
  | "lbc.philosophy.figure"
  | "lbc.signature.figure"
  | "boce.hero.product"
  | "boce.hero.basket"
  | "boce.freshness.farm"
  | "boce.rail.card"
  | "boce.proof.review"
  | "fsp.hero.product"
  | "fsp.hero.spotlight"
  | "fsp.rail.card"
  | "fsp.proof.review"
  | "tbs.hero.product"
  | "tbs.story.figure"
  | "tbs.showcase.card"
  | "tbs.proof.review"
  | "vsf.hero.video"
  | "vsf.problem.before"
  | "vsf.problem.after"
  | "vsf.demo.card"
  | "vsf.proof.reel"
  | "vsf.proof.review"
  | "ebc.hero.cover"
  | "ebc.preview.frame";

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
  /** Story Commerce Experience — cinematic full-bleed masthead. */
  "sce.hero.masthead": {
    frameClassName:
      "relative aspect-[3/4] w-full max-h-[min(68svh,520px)] overflow-hidden bg-[var(--lp-surface-alt)] sm:aspect-[5/7] sm:max-h-[min(72svh,600px)]",
    imageClassName: "object-cover object-[center_42%]",
    sizes: "100vw",
    defaultQuality: 88,
  },
  /** SCE optional atmospheric texture band above masthead. */
  "sce.hero.texture": {
    frameClassName:
      "relative aspect-[21/9] w-full max-h-24 overflow-hidden sm:max-h-28",
    imageClassName: "object-cover object-center",
    sizes: "100vw",
    defaultQuality: 82,
  },
  /** SCE brand story — tall editorial figure. */
  "sce.story.figure": {
    frameClassName:
      "relative aspect-[5/6] w-full overflow-hidden rounded-[var(--lp-radius-lg)] border border-[var(--lp-border)]/80 bg-[var(--lp-surface-alt)]",
    imageClassName: "object-cover object-center",
    sizes: "(min-width: 768px) 42vw, 100vw",
    defaultQuality: 86,
  },
  /** SCE product experience — featured lifestyle frame. */
  "sce.experience.featured": {
    frameClassName:
      "relative aspect-[4/5] w-full max-h-[min(70vh,560px)] overflow-hidden rounded-[var(--lp-radius-md)] bg-[var(--lp-surface-alt)]",
    imageClassName: "object-cover object-[center_38%]",
    sizes: "(min-width: 768px) 55vw, 100vw",
    defaultQuality: 88,
  },
  /** SCE product experience — supporting frame. */
  "sce.experience.frame": {
    frameClassName:
      "relative aspect-[4/5] w-full overflow-hidden rounded-[var(--lp-radius-md)] bg-[var(--lp-surface-alt)]",
    imageClassName: "object-cover object-[center_35%]",
    sizes: "(min-width: 768px) 40vw, 100vw",
    defaultQuality: 86,
  },
  /** SCE craft / process primary collage frame. */
  "sce.process.primary": {
    frameClassName:
      "relative aspect-[4/5] w-full overflow-hidden rounded-[var(--lp-radius-lg)] border border-[var(--lp-border)]/70 bg-[var(--lp-surface-alt)]",
    imageClassName: "object-cover object-center",
    sizes: "(min-width: 768px) 42vw, 100vw",
    defaultQuality: 86,
  },
  /** SCE testimonial avatar atmosphere. */
  "sce.social.avatar": {
    frameClassName:
      "relative h-14 w-14 shrink-0 overflow-hidden rounded-full border border-[var(--lp-border)] bg-[var(--lp-surface-alt)]",
    imageClassName: "object-cover object-center",
    sizes: "56px",
    defaultQuality: 82,
  },
  /** Conversion Story Funnel — emotional hook masthead / transformation frame. */
  "csf.hero.hook": {
    frameClassName:
      "relative aspect-[4/5] w-full max-h-[min(70svh,540px)] overflow-hidden bg-[var(--lp-surface-alt)] sm:aspect-[16/10] sm:max-h-[min(58svh,480px)]",
    imageClassName: "object-cover object-[center_38%]",
    sizes: "100vw",
    defaultQuality: 88,
  },
  /** CSF problem amplification — emotional pain visual. */
  "csf.problem.visual": {
    frameClassName:
      "relative aspect-[5/6] w-full overflow-hidden rounded-[var(--lp-radius-lg)] border border-[var(--lp-border)]/80 bg-[var(--lp-surface-alt)]",
    imageClassName: "object-cover object-center",
    sizes: "(min-width: 1024px) 44vw, 100vw",
    defaultQuality: 86,
  },
  /** CSF solution reveal — product hero portrait. */
  "csf.solution.product": {
    frameClassName:
      "relative aspect-[4/5] w-full max-h-[min(68vh,520px)] overflow-hidden bg-[var(--lp-surface-alt)]",
    imageClassName: "object-cover object-[center_35%]",
    sizes: "(min-width: 1024px) 48vw, 100vw",
    defaultQuality: 88,
  },
  /** CSF trust mechanism — process / ingredient collage. */
  "csf.mechanism.visual": {
    frameClassName:
      "relative aspect-[4/3] w-full overflow-hidden rounded-[var(--lp-radius-lg)] bg-[var(--lp-surface-alt)]",
    imageClassName: "object-cover object-center",
    sizes: "(min-width: 1024px) 40vw, 100vw",
    defaultQuality: 85,
  },
  /** Structured Trust Commerce — authority hero product frame (premium portrait). */
  "stc.hero.product": {
    frameClassName:
      "relative aspect-[4/5] w-full max-h-[min(68vh,520px)] overflow-hidden rounded-[var(--lp-radius-md)] bg-[var(--lp-surface-alt)]",
    imageClassName: "object-cover object-[center_38%]",
    sizes: "(min-width: 768px) 40vw, 100vw",
    defaultQuality: 88,
  },
  /** S1 optional thin authority band above split hero when `imageSectionUrl` is set. */
  "stc.hero.band": {
    frameClassName:
      "relative aspect-[21/9] w-full overflow-hidden rounded-[var(--lp-radius-md)] border border-[var(--lp-border)]/70 bg-[var(--lp-surface-alt)]",
    imageClassName: "object-cover object-center",
    sizes: "100vw",
    defaultQuality: 86,
  },
  /** S1 product proof cards — square spec photography. */
  "stc.proof.figure": {
    frameClassName: "relative aspect-square w-full overflow-hidden bg-[var(--lp-surface-alt)]",
    imageClassName: "object-cover object-center",
    sizes: "(min-width: 768px) 28vw, 100vw",
    defaultQuality: 86,
  },
  /** MFC full-bleed hero band — compact height so copy stays above the fold on mobile. */
  "mfc.hero.banner": {
    frameClassName:
      "relative aspect-[21/9] w-full max-h-[min(28svh,220px)] overflow-hidden bg-[var(--lp-surface-alt)] sm:max-h-[min(32svh,260px)]",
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
      "relative h-20 w-[220px] max-w-[220px] shrink-0 overflow-hidden bg-transparent",
    imageClassName: "object-contain object-center",
    sizes: "220px",
    defaultQuality: 85,
  },
  /** Generic stacked-layout hero banner (classic-gallery templates). */
  "commerce.hero.banner": {
    frameClassName:
      "relative aspect-[21/9] w-full max-h-[min(48svh,380px)] min-h-[140px] overflow-hidden bg-[var(--lp-surface-alt)] sm:min-h-[160px]",
    imageClassName: "object-cover object-center",
    sizes: "100vw",
    defaultQuality: 88,
  },
  /** Stacked hero — slightly taller band (~16∶10) for product-forward templates. */
  "commerce.hero.bannerTall": {
    frameClassName:
      "relative aspect-[16/10] w-full max-h-[min(52svh,440px)] min-h-[170px] overflow-hidden bg-[var(--lp-surface-alt)] sm:min-h-[200px]",
    imageClassName: "object-cover object-center",
    sizes: "100vw",
    defaultQuality: 88,
  },
  /** Generic logo strip grid — partner / customer identity logos at a readable size. */
  "commerce.trust.logoGrid": {
    frameClassName:
      "relative mx-auto h-32 w-full max-w-[260px] min-w-[140px] shrink-0 overflow-hidden bg-transparent",
    imageClassName: "object-contain object-center",
    sizes: "(max-width: 640px) 45vw, 260px",
    defaultQuality: 85,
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
  /** Luxury Brand Commerce — asymmetric cinematic masthead. */
  "lbc.hero.masthead": {
    frameClassName:
      "relative aspect-[4/5] w-full min-h-[52svh] overflow-hidden bg-[var(--lp-surface-alt)] sm:aspect-[16/10] lg:aspect-auto lg:min-h-full",
    imageClassName: "object-cover object-[center_40%]",
    sizes: "100vw",
    defaultQuality: 90,
  },
  "lbc.hero.texture": {
    frameClassName: "relative aspect-square w-full overflow-hidden opacity-90",
    imageClassName: "object-cover object-center",
    sizes: "160px",
    defaultQuality: 82,
  },
  "lbc.philosophy.figure": {
    frameClassName:
      "relative aspect-[4/5] w-full overflow-hidden bg-[var(--lp-surface-alt)]",
    imageClassName: "object-cover object-center",
    sizes: "(min-width: 768px) 42vw, 100vw",
    defaultQuality: 88,
  },
  "lbc.signature.figure": {
    frameClassName:
      "relative aspect-[4/5] w-full min-h-[280px] overflow-hidden bg-[var(--lp-surface-alt)] sm:min-h-[360px]",
    imageClassName: "object-cover object-[center_35%]",
    sizes: "(min-width: 1024px) 50vw, 100vw",
    defaultQuality: 88,
  },
  /**
   * BD Organic Commerce Elite — appetite-dominant hero product framing.
   * Larger viewport bias so the food photo lands the fold confidently on
   * phones (most BD organic ads convert on photo).
   */
  "boce.hero.product": {
    frameClassName:
      "relative aspect-[4/5] w-full max-h-[min(78svh,580px)] overflow-hidden rounded-[28px] border border-[color-mix(in_srgb,var(--lp-primary)_18%,var(--lp-border))] bg-[color-mix(in_srgb,var(--lp-primary)_4%,var(--lp-surface-alt))] shadow-[0_36px_70px_-28px_color-mix(in_srgb,var(--lp-primary)_35%,transparent),0_18px_38px_-22px_rgba(15,23,42,0.25)] ring-1 ring-inset ring-[color-mix(in_srgb,var(--lp-primary)_10%,transparent)]",
    imageClassName: "object-cover object-[center_38%]",
    sizes: "(min-width: 1024px) 48vw, 100vw",
    defaultQuality: 90,
  },
  /** BOCE optional floating "basket" / harvest badge image — small square. */
  "boce.hero.basket": {
    frameClassName:
      "relative h-16 w-16 shrink-0 overflow-hidden rounded-2xl border border-[color-mix(in_srgb,var(--lp-primary)_18%,var(--lp-border))] bg-[var(--lp-surface)] shadow-[0_10px_24px_-10px_color-mix(in_srgb,var(--lp-primary)_40%,transparent)]",
    imageClassName: "object-cover object-center",
    sizes: "64px",
    defaultQuality: 82,
  },
  /**
   * BOCE freshness / sourcing — tall asymmetric farm/process figure.
   * Slightly wider aspect so the farm landscape composition reads naturally
   * even when the image isn't a perfect 4∶5.
   */
  "boce.freshness.farm": {
    frameClassName:
      "relative aspect-[4/5] w-full overflow-hidden rounded-[28px] border border-[color-mix(in_srgb,var(--lp-primary)_18%,var(--lp-border))] bg-[var(--lp-surface-alt)] shadow-[0_30px_60px_-26px_color-mix(in_srgb,var(--lp-primary)_30%,transparent)]",
    imageClassName: "object-cover object-[center_42%]",
    sizes: "(min-width: 1024px) 44vw, 100vw",
    defaultQuality: 88,
  },
  /**
   * BOCE product showcase rail card — portrait 4∶5 with rounded top,
   * tuned for a horizontal swipe rail on phones (max width caps to the
   * mobile-card width set in `boce-layout.ts`).
   */
  "boce.rail.card": {
    frameClassName:
      "relative aspect-[4/5] w-full overflow-hidden rounded-[22px] bg-[color-mix(in_srgb,var(--lp-primary)_5%,var(--lp-surface-alt))]",
    imageClassName: "object-cover object-[center_36%]",
    sizes: "(max-width: 768px) 84vw, (max-width: 1024px) 42vw, 22rem",
    defaultQuality: 86,
  },
  /** BOCE social-proof review photo — 4∶3 chat/receipt or lifestyle shot. */
  "boce.proof.review": {
    frameClassName:
      "relative aspect-[4/3] w-full overflow-hidden rounded-[20px] border border-[color-mix(in_srgb,var(--lp-primary)_14%,var(--lp-border))] bg-[var(--lp-surface-alt)]",
    imageClassName: "object-cover object-center",
    sizes: "(max-width: 768px) 100vw, 33vw",
    defaultQuality: 85,
  },
  /**
   * BD Flash Sale Conversion Pro (FSP) — hero product spotlight.
   * Dark contrast frame with hard-cut radii and a saturated glow ring so
   * the product reads instantly on Facebook-ad continuation.
   */
  "fsp.hero.product": {
    frameClassName:
      "relative aspect-[4/5] w-full max-h-[min(74svh,560px)] overflow-hidden rounded-[28px] border-2 border-[color-mix(in_srgb,#FACC15_28%,#0F172A)] bg-[radial-gradient(ellipse_70%_70%_at_50%_38%,color-mix(in_srgb,#F97316_22%,#0F172A)_0%,#0F172A_75%)] shadow-[0_36px_70px_-22px_rgba(239,68,68,0.45),0_20px_36px_-24px_rgba(0,0,0,0.55)]",
    imageClassName: "object-cover object-[center_40%]",
    sizes: "(min-width: 1024px) 46vw, 100vw",
    defaultQuality: 90,
  },
  /** FSP optional 1∶1 "spotlight" tile used on the offer compare block. */
  "fsp.hero.spotlight": {
    frameClassName:
      "relative aspect-square w-full overflow-hidden rounded-[22px] border border-[color-mix(in_srgb,#FACC15_22%,#0F172A)] bg-[var(--lp-surface-alt)] shadow-[0_18px_38px_-16px_rgba(15,23,42,0.45)]",
    imageClassName: "object-cover object-center",
    sizes: "(min-width: 1024px) 38vw, 100vw",
    defaultQuality: 86,
  },
  /**
   * FSP product showcase rail card — 4∶5 portrait, bold border so the
   * card reads at swipe speed; max width caps to the swipe card width
   * declared in `fsp-layout.ts`.
   */
  "fsp.rail.card": {
    frameClassName:
      "relative aspect-[4/5] w-full overflow-hidden rounded-[20px] bg-[color-mix(in_srgb,#F97316_6%,var(--lp-surface-alt))] ring-1 ring-inset ring-[color-mix(in_srgb,#FACC15_22%,transparent)]",
    imageClassName: "object-cover object-[center_36%]",
    sizes: "(max-width: 768px) 84vw, (max-width: 1024px) 42vw, 20rem",
    defaultQuality: 86,
  },
  /** FSP review photo — 4∶3 chat / receipt / lifestyle shot used in social density wall. */
  "fsp.proof.review": {
    frameClassName:
      "relative aspect-[4/3] w-full overflow-hidden rounded-[18px] border border-[color-mix(in_srgb,#F97316_18%,var(--lp-border))] bg-[var(--lp-surface-alt)]",
    imageClassName: "object-cover object-center",
    sizes: "(max-width: 768px) 100vw, 33vw",
    defaultQuality: 85,
  },
  /** TBS hero — warm premium product portrait for trust-first brand story. */
  "tbs.hero.product": {
    frameClassName:
      "relative aspect-[4/5] w-full max-h-[min(72svh,540px)] overflow-hidden rounded-[28px] border-2 border-[color-mix(in_srgb,#F59E0B_22%,#166534)] bg-[radial-gradient(ellipse_70%_65%_at_50%_40%,color-mix(in_srgb,#FEFCE8_90%,#FFF7ED)_0%,#FEFCE8_70%)] shadow-[0_28px_56px_-24px_rgba(22,101,52,0.28),0_16px_32px_-20px_rgba(28,25,23,0.12)]",
    imageClassName: "object-cover object-[center_42%]",
    sizes: "(min-width: 1024px) 44vw, 100vw",
    defaultQuality: 90,
  },
  /** TBS brand story — tall editorial process / origin frame. */
  "tbs.story.figure": {
    frameClassName:
      "relative aspect-[5/6] w-full overflow-hidden rounded-[26px] border border-[color-mix(in_srgb,#166534_16%,#E7E5E4)] bg-[#FFF7ED] shadow-[0_20px_44px_-22px_rgba(22,101,52,0.2)]",
    imageClassName: "object-cover object-center",
    sizes: "(min-width: 768px) 42vw, 100vw",
    defaultQuality: 88,
  },
  /** TBS product showcase rail card — portrait premium pack framing. */
  "tbs.showcase.card": {
    frameClassName:
      "relative aspect-[4/5] w-full overflow-hidden rounded-[22px] bg-[#FFF7ED] ring-1 ring-inset ring-[color-mix(in_srgb,#166534_14%,transparent)]",
    imageClassName: "object-cover object-[center_38%]",
    sizes: "(max-width: 768px) 84vw, 20rem",
    defaultQuality: 86,
  },
  /** TBS review photo — messenger-style customer proof. */
  "tbs.proof.review": {
    frameClassName:
      "relative aspect-[4/3] w-full overflow-hidden rounded-[20px] border border-[color-mix(in_srgb,#166534_12%,#E7E5E4)] bg-[#FEFCE8]",
    imageClassName: "object-cover object-center",
    sizes: "(max-width: 768px) 100vw, 33vw",
    defaultQuality: 85,
  },
  /**
   * BD Video Sales Funnel Elite — hero video/poster frame.
   * 9∶16 on mobile (reel continuation), 16∶10 on sm+ for cinematic band.
   */
  "vsf.hero.video": {
    frameClassName:
      "relative aspect-[9/16] w-full max-h-[min(78svh,640px)] overflow-hidden sm:aspect-[16/10] sm:max-h-[min(62svh,520px)]",
    imageClassName: "object-cover object-[center_38%]",
    sizes: "100vw",
    defaultQuality: 90,
  },
  "vsf.problem.before": {
    frameClassName:
      "relative aspect-[4/5] w-full overflow-hidden rounded-[24px] border border-[color-mix(in_srgb,#EF4444_35%,#1E293B)] bg-[#111827] shadow-[0_24px_48px_-22px_rgba(239,68,68,0.35)]",
    imageClassName: "object-cover object-center opacity-90",
    sizes: "(min-width: 1024px) 44vw, 100vw",
    defaultQuality: 86,
  },
  "vsf.problem.after": {
    frameClassName:
      "relative aspect-[4/5] w-full overflow-hidden rounded-[24px] border-2 border-[color-mix(in_srgb,#38BDF8_45%,#E2E8F0)] bg-[#F8FAFC] shadow-[0_28px_56px_-24px_rgba(56,189,248,0.32)]",
    imageClassName: "object-cover object-[center_36%]",
    sizes: "(min-width: 1024px) 44vw, 100vw",
    defaultQuality: 88,
  },
  "vsf.demo.card": {
    frameClassName:
      "relative aspect-[4/5] w-full overflow-hidden rounded-[18px] bg-[#0F172A]",
    imageClassName: "object-cover object-[center_38%]",
    sizes: "(max-width: 768px) 84vw, 20rem",
    defaultQuality: 86,
  },
  /** Vertical reel-style proof tile. */
  "vsf.proof.reel": {
    frameClassName:
      "relative aspect-[9/16] w-full overflow-hidden rounded-[16px] bg-[#1E293B]",
    imageClassName: "object-cover object-[center_40%]",
    sizes: "(max-width: 768px) 72vw, 16rem",
    defaultQuality: 85,
  },
  "vsf.proof.review": {
    frameClassName:
      "relative aspect-[4/3] w-full overflow-hidden rounded-[16px] bg-[#1E293B]",
    imageClassName: "object-cover object-center",
    sizes: "(max-width: 768px) 72vw, 16rem",
    defaultQuality: 85,
  },
  /**
   * Educational Book Commerce — hero book cover (portrait 3∶4).
   * Primary product image (`Product.images[0]`) in S1.
   */
  "ebc.hero.cover": {
    frameClassName:
      "relative aspect-[3/4] w-full max-h-[min(72svh,520px)] overflow-hidden rounded-[var(--lp-radius-lg)] border border-[var(--lp-border)]/80 bg-[var(--lp-surface-alt)]",
    imageClassName: "object-cover object-[center_38%]",
    sizes: "(min-width: 768px) 42vw, 100vw",
    defaultQuality: 88,
  },
  /**
   * Educational Book Commerce — preview carousel frame (3∶4 page spread).
   * Used in S3 horizontal swipe rail; `snap-center` pairs with scroll-snap.
   */
  "ebc.preview.frame": {
    frameClassName:
      "relative aspect-[3/4] w-full shrink-0 snap-center overflow-hidden rounded-[var(--lp-radius-md)] border border-[var(--lp-border)]/70 bg-[var(--lp-surface-alt)]",
    imageClassName: "object-cover object-center",
    sizes: "(max-width: 768px) 72vw, 14rem",
    defaultQuality: 86,
  },
};

export function getLandingMediaSlotConfig(id: LandingMediaSlotId): LandingMediaSlotConfig {
  return LANDING_MEDIA_SLOTS[id];
}
