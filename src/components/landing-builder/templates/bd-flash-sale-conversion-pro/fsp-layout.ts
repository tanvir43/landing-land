/**
 * BD Flash Sale Conversion Pro (FSP) — layout / typography / surface tokens.
 *
 * Rhythm philosophy: BD HIGH-CONVERSION FLASH SALE commerce.
 * NOT editorial luxury. NOT calm SaaS UI. NOT a generic Shopify theme.
 * This template is a PROFESSIONAL BD SALES FUNNEL — built for:
 *   FAST · URGENT · HIGH-ENERGY · SCROLL-STOPPING · AD-TRAFFIC OPTIMIZED
 *
 * Composition rules:
 *  - dark contrast surfaces (#111827 / #0F172A) alternated with bright
 *    energy bands (#EF4444 / #F97316 / #FACC15) so the page never feels
 *    flat-stacked; aggressive offer rhythm.
 *  - heavy numeric pricing typography — 2.5–3.5rem display for prices.
 *  - tilt-stamped discount badges (-3deg) sit OVER product imagery so the
 *    first viewport reads "MEGA OFFER" without scrolling.
 *  - compact mobile gutter, dense card depth, layered shadows.
 *  - dual-shadow CTA (red glow + crisp drop) for thumb-zone confidence.
 *  - sharp commerce radii (NOT pill-pure, NOT box-square) — 14–20px.
 *  - diagonal section dividers and accent stripes signal motion.
 *
 * Token references kept LOCAL to the FSP namespace (`fsp*`) so this
 * template's voice can never bleed into other bespoke templates.
 */

/* ─────────────────────────────────────────────────────────────────────────
 * Container + gutter — BD F-commerce density.
 * Mobile gutter is tighter than SaaS norms; desktop caps at 76rem so
 * product framing stays appetizing on flagship screens.
 * ──────────────────────────────────────────────────────────────────────── */
export const fspGutter = "px-4 sm:px-6 lg:px-8";
export const fspMax = "mx-auto w-full max-w-[78rem] min-w-0";
export const fspMaxNarrow = "mx-auto w-full max-w-3xl min-w-0";
export const fspMaxWide = "mx-auto w-full max-w-[88rem] min-w-0";

/* ─────────────────────────────────────────────────────────────────────────
 * Vertical rhythm — compressed conversion pacing, NOT generous editorial.
 * Mobile gets the offer fast; desktop keeps a small breath without dead
 * zones that bleed urgency.
 * ──────────────────────────────────────────────────────────────────────── */
export const fspSectionY = "py-10 sm:py-14 md:py-18";
export const fspSectionYTight = "py-7 sm:py-9 md:py-12";
export const fspSectionYBreath = "py-12 sm:py-16 md:py-20";
export const fspSectionYHero = "pb-0";

/* ─────────────────────────────────────────────────────────────────────────
 * Typography — bold commerce. Display + numeric stacks are emphasized
 * because BD flash-sale UI lives or dies on the perceived size of the
 * discount and the new price. Bengali keeps a hair more line-height via
 * inline styles inside each renderer.
 * ──────────────────────────────────────────────────────────────────────── */
export const fspEyebrow =
  "inline-flex items-center gap-2 rounded-md bg-[color-mix(in_srgb,#EF4444_18%,transparent)] px-3 py-1 font-display text-[11px] font-extrabold uppercase tracking-[0.2em] text-[#FACC15] ring-1 ring-inset ring-[color-mix(in_srgb,#FACC15_28%,transparent)]";

export const fspEyebrowOnLight =
  "inline-flex items-center gap-2 rounded-md bg-[#EF4444] px-3 py-1 font-display text-[11px] font-extrabold uppercase tracking-[0.2em] text-white shadow-[0_8px_20px_-8px_rgba(239,68,68,0.65)]";

export const fspChapter =
  "inline-flex items-center gap-2 font-display text-[11px] font-extrabold uppercase tracking-[0.24em] text-[#F97316]";

export const fspH1 =
  "font-display font-extrabold tracking-tight text-pretty";

export const fspH2 =
  "font-display text-[1.7rem] font-extrabold leading-[1.1] tracking-tight sm:text-[2.1rem] md:text-[2.5rem]";

export const fspH3 =
  "font-display text-lg font-extrabold leading-snug tracking-tight sm:text-xl";

export const fspLead =
  "max-w-prose text-[1.05rem] leading-relaxed sm:text-[1.1rem]";

export const fspBody =
  "max-w-prose whitespace-pre-wrap leading-relaxed";

/* ─────────────────────────────────────────────────────────────────────────
 * Pricing typography — the commercial spine of every flash-sale UI.
 * Always tabular-nums; always heavier than headline weight; pulls eye
 * before the headline copy on every block.
 * ──────────────────────────────────────────────────────────────────────── */
export const fspPriceHuge =
  "font-display tabular-nums font-black leading-none tracking-tight whitespace-nowrap [overflow-wrap:normal] [word-break:normal] text-[clamp(2.3rem,7vw,3.5rem)]";

export const fspPriceLarge =
  "font-display tabular-nums font-black leading-none tracking-tight whitespace-nowrap [overflow-wrap:normal] [word-break:normal] text-[clamp(1.9rem,5.4vw,2.6rem)]";

export const fspPriceCompact =
  "font-display tabular-nums font-extrabold leading-none tracking-tight whitespace-nowrap [overflow-wrap:normal] [word-break:normal] text-[1.65rem] sm:text-[1.85rem]";

export const fspPriceStrike =
  "font-display tabular-nums font-bold text-[0.95rem] leading-none line-through opacity-70 sm:text-[1.05rem]";

/* ─────────────────────────────────────────────────────────────────────────
 * CTA hierarchy — aggressive but polished.
 *
 * Primary (fspCtaPrimary): saturated red fill, dual shadow (red glow +
 * crisp drop), 56px tap target. Always wins the thumb zone.
 *
 * Order (fspCtaOrder): bright accent fill — used inside cards where the
 * red CTA already lives elsewhere on the section, so the page never
 * looks monochromatic.
 *
 * Outline (fspCtaOutline): high-contrast outline used on dark surfaces
 * for secondary intent ("Pay later", "WhatsApp us", "View packs").
 *
 * Inline-link (fspCtaInline): low-emphasis tertiary inside trust rows.
 * ──────────────────────────────────────────────────────────────────────── */
export const fspCtaPrimary =
  "group inline-flex min-h-[56px] w-full items-center justify-center gap-2 rounded-2xl bg-[#EF4444] px-7 py-3.5 font-display text-[15px] font-extrabold uppercase tracking-[0.08em] text-white shadow-[0_22px_40px_-12px_rgba(239,68,68,0.62),0_8px_18px_-8px_rgba(15,23,42,0.4)] ring-1 ring-inset ring-white/25 transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#DC2626] hover:shadow-[0_28px_46px_-14px_rgba(239,68,68,0.72),0_10px_22px_-8px_rgba(15,23,42,0.45)] active:translate-y-0 sm:w-auto sm:min-w-[15rem]";

export const fspCtaOrder =
  "group inline-flex min-h-[56px] w-full items-center justify-center gap-2 rounded-2xl bg-[#F97316] px-7 py-3.5 font-display text-[15px] font-extrabold uppercase tracking-[0.08em] text-white shadow-[0_22px_40px_-12px_rgba(249,115,22,0.55),0_8px_18px_-8px_rgba(15,23,42,0.38)] ring-1 ring-inset ring-white/25 transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#EA580C] hover:shadow-[0_28px_46px_-14px_rgba(249,115,22,0.65),0_10px_22px_-8px_rgba(15,23,42,0.42)] active:translate-y-0 sm:w-auto sm:min-w-[15rem]";

export const fspCtaYellow =
  "group inline-flex min-h-[52px] w-full items-center justify-center gap-2 rounded-2xl bg-[#FACC15] px-6 py-3 font-display text-[14px] font-extrabold uppercase tracking-[0.08em] text-[#0F172A] shadow-[0_18px_32px_-12px_rgba(250,204,21,0.6),0_6px_14px_-6px_rgba(15,23,42,0.32)] ring-1 ring-inset ring-[#0F172A]/15 transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#EAB308] active:translate-y-0 sm:w-auto";

export const fspCtaOutlineOnDark =
  "inline-flex min-h-[52px] w-full items-center justify-center gap-2 rounded-2xl border-2 border-white/45 bg-white/5 px-6 py-3 font-display text-[14px] font-extrabold uppercase tracking-[0.08em] text-white transition hover:bg-white/12 hover:border-white sm:w-auto";

export const fspCtaOutlineOnLight =
  "inline-flex min-h-[52px] w-full items-center justify-center gap-2 rounded-2xl border-2 border-[#0F172A] bg-transparent px-6 py-3 font-display text-[14px] font-extrabold uppercase tracking-[0.08em] text-[#0F172A] transition hover:bg-[#0F172A] hover:text-white sm:w-auto";

export const fspCtaInline =
  "inline-flex items-center gap-1 font-display text-[13px] font-extrabold uppercase tracking-[0.12em] text-[#F97316] underline decoration-[#FACC15] decoration-[3px] underline-offset-[5px] hover:text-[#EF4444]";

/* ─────────────────────────────────────────────────────────────────────────
 * Card / surface system — flash-sale commerce cards.
 *
 * `fspCard` — neutral light card with saturated bottom hairline accent.
 * `fspCardFeatured` — featured offer card; red glow + yellow ribbon.
 * `fspCardDark` — dark-surface card used inside bright bands for the
 * contrast inversion that signals premium energy.
 * `fspCardChat` — messenger-style review card with rounded asymmetry.
 * ──────────────────────────────────────────────────────────────────────── */
export const fspCard =
  "relative rounded-[20px] border border-[color-mix(in_srgb,#0F172A_10%,#E5E7EB)] bg-white shadow-[0_2px_6px_rgba(15,23,42,0.06),0_18px_38px_-22px_rgba(15,23,42,0.25)] transition-shadow duration-200 hover:shadow-[0_4px_10px_rgba(15,23,42,0.08),0_24px_46px_-22px_rgba(239,68,68,0.32)]";

export const fspCardFeatured =
  "relative rounded-[22px] border-2 border-[#FACC15] bg-white shadow-[0_18px_36px_-14px_rgba(239,68,68,0.55),0_30px_60px_-24px_rgba(250,204,21,0.45)] ring-1 ring-inset ring-[color-mix(in_srgb,#FACC15_60%,transparent)]";

export const fspCardDark =
  "relative rounded-[20px] border border-white/10 bg-[#111827] text-white shadow-[0_24px_48px_-20px_rgba(0,0,0,0.55)] ring-1 ring-inset ring-white/8";

export const fspCardChat =
  "relative rounded-[20px] rounded-tl-[6px] border border-[color-mix(in_srgb,#0F172A_10%,#E5E7EB)] bg-white shadow-[0_14px_28px_-14px_rgba(15,23,42,0.18)]";

/* ─────────────────────────────────────────────────────────────────────────
 * Badges & chips — the visual vocabulary of flash-sale urgency.
 *
 * fspBadgeDiscount — large tilt-stamped percent badge over hero photo.
 * fspBadgeOffer — small inline "MEGA OFFER" pill above pricing.
 * fspBadgeStock — red pulse pill ("only X left") used in stock-urgency.
 * fspBadgeDelivery — yellow micro-pill for COD / delivery affordance.
 * fspBadgeNew — sharp ribbon used as the bundle "Hot Deal" stamp.
 * ──────────────────────────────────────────────────────────────────────── */
export const fspBadgeDiscount =
  "inline-flex flex-col items-center justify-center rounded-2xl bg-gradient-to-br from-[#EF4444] via-[#F43F5E] to-[#F97316] px-4 py-2.5 font-display font-black uppercase tracking-tight text-white shadow-[0_18px_36px_-12px_rgba(239,68,68,0.6),0_8px_18px_-6px_rgba(15,23,42,0.4)] ring-2 ring-[#FACC15]/85";

export const fspBadgeOffer =
  "inline-flex items-center gap-1.5 rounded-md bg-[#FACC15] px-2.5 py-1 font-display text-[11px] font-black uppercase tracking-[0.16em] text-[#0F172A]";

export const fspBadgeStock =
  "inline-flex items-center gap-1.5 rounded-full bg-[#EF4444] px-3 py-1 font-display text-[11px] font-extrabold uppercase tracking-[0.14em] text-white shadow-[0_8px_18px_-6px_rgba(239,68,68,0.55)]";

export const fspBadgeDelivery =
  "inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1 font-display text-[11px] font-extrabold uppercase tracking-[0.12em] text-[#0F172A] ring-1 ring-inset ring-[#FACC15]";

export const fspBadgeNew =
  "inline-flex items-center gap-1 rounded-md bg-[#F97316] px-2.5 py-1 font-display text-[10.5px] font-black uppercase tracking-[0.16em] text-white";

export const fspTrustChip =
  "inline-flex items-center gap-1.5 rounded-full border border-[color-mix(in_srgb,#0F172A_10%,#E5E7EB)] bg-white px-3 py-1.5 font-display text-[11.5px] font-extrabold tracking-tight text-[#0F172A] shadow-[0_2px_6px_rgba(15,23,42,0.05)]";

export const fspTrustChipDark =
  "inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/8 px-3 py-1.5 font-display text-[11.5px] font-extrabold tracking-tight text-white backdrop-blur";

/* ─────────────────────────────────────────────────────────────────────────
 * Strike-savings ribbon — visual cue under the new price in offer-compare.
 * "Save ৳XXX (XX%)" — yellow ink on dark surface, white on light surface.
 * ──────────────────────────────────────────────────────────────────────── */
export const fspSavingsRibbon =
  "inline-flex items-center gap-1.5 rounded-md bg-[#0F172A] px-2.5 py-1 font-display text-[11px] font-black uppercase tracking-[0.14em] text-[#FACC15]";

export const fspSavingsRibbonLight =
  "inline-flex items-center gap-1.5 rounded-md bg-[#FACC15] px-2.5 py-1 font-display text-[11px] font-black uppercase tracking-[0.14em] text-[#0F172A]";

/* ─────────────────────────────────────────────────────────────────────────
 * Diagonal accent stripe — appears under hero, above bands, separating
 * dark/light alternation. Implemented as a CSS-only repeating gradient,
 * NOT an SVG (keeps the bundle slim).
 * ──────────────────────────────────────────────────────────────────────── */
export const fspDiagonalStripe =
  "h-2 w-full bg-[repeating-linear-gradient(135deg,#EF4444_0_14px,#FACC15_14px_28px,#F97316_28px_42px)]";

export const fspDiagonalStripeThin =
  "h-1 w-full bg-[repeating-linear-gradient(135deg,#EF4444_0_8px,#F97316_8px_16px,#FACC15_16px_24px)]";

/* ─────────────────────────────────────────────────────────────────────────
 * Width hints used by horizontal-swipe rails (mobile commerce gesture).
 * Phones get peeking next-card so the swipe affordance reads instantly.
 * ──────────────────────────────────────────────────────────────────────── */
export const fspRailCardW =
  "w-[min(82vw,19.5rem)] sm:w-[min(46vw,21rem)] lg:w-auto";

/* ─────────────────────────────────────────────────────────────────────────
 * Mobile sticky rail reserves footer space so legal copy isn't covered.
 * Pairs with the FSP entry in `stickyMobileFooterPad` in `LandingPageView`.
 * ──────────────────────────────────────────────────────────────────────── */
export const fspCheckoutBottomMobile =
  "pb-[calc(7rem+env(safe-area-inset-bottom,0px))]" as const;
