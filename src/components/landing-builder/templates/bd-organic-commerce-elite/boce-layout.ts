/**
 * BD Organic Commerce Elite (BOCE) — layout / typography / surface tokens.
 *
 * Rhythm philosophy: BD high-conversion ORGANIC / FOOD commerce.
 * NOT editorial luxury. NOT western SaaS. The page should feel:
 *   FRESH · TRUSTED · DELICIOUS · PREMIUM
 *
 * Composition rules:
 *  - generous product-first imagery, NOT whitespace-heavy editorial
 *  - rich organic greens for chrome, warm mango/orange for CTA & energy
 *  - chip-style trust system over flat icon grids
 *  - compact mobile gutter, mobile cards swipe horizontally
 *  - dual-shadow CTA (warm glow + crisp drop) for thumb-zone confidence
 *  - rounded but commercial radii (NOT pill-pure, NOT box-square)
 */

/* ─────────────────────────────────────────────────────────────────────────
 * Container + gutter — narrow on desktop so product framing stays
 * appetizing; mobile gutter is tight (BD F-commerce density).
 * ──────────────────────────────────────────────────────────────────────── */
export const boceGutter = "px-4 sm:px-6 lg:px-8";
export const boceMax = "mx-auto w-full max-w-[76rem] min-w-0";
export const boceMaxNarrow = "mx-auto w-full max-w-3xl min-w-0";

/* ─────────────────────────────────────────────────────────────────────────
 * Vertical rhythm. Compact = trust bands / urgency strips.
 * Default = product / proof sections. Hero owns its own padding.
 * Mobile scroll lands the offer fast — tight, conversion-led rhythm.
 * ──────────────────────────────────────────────────────────────────────── */
export const boceSectionYHero = "pb-0";
export const boceSectionY = "py-12 sm:py-16 md:py-20";
export const boceSectionYBreath = "py-14 sm:py-20 md:py-24";
export const boceSectionYCompact = "py-8 sm:py-10 md:py-12";

/* ─────────────────────────────────────────────────────────────────────────
 * Typography labels — bold commerce, NOT editorial. Bengali headings get
 * heavier weight + slightly tighter tracking via inline styles in each
 * renderer so glyphs stay confident on mobile.
 * ──────────────────────────────────────────────────────────────────────── */
export const boceEyebrow =
  "inline-flex items-center gap-2 rounded-full border border-[color-mix(in_srgb,var(--lp-primary)_22%,transparent)] bg-[color-mix(in_srgb,var(--lp-primary)_8%,var(--lp-surface))] px-3 py-1 font-display text-[11px] font-bold uppercase tracking-[0.18em] text-[color-mix(in_srgb,var(--lp-primary)_88%,var(--lp-text))]";

export const boceChapter =
  "inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.22em] text-[var(--lp-primary)]";

export const boceH1 =
  "font-display font-extrabold tracking-tight text-[var(--lp-text)] text-pretty";

export const boceH2 =
  "font-display text-[1.65rem] font-extrabold leading-[1.14] tracking-tight text-[var(--lp-text)] sm:text-[2rem] md:text-[2.35rem]";

export const boceH3 =
  "font-display text-lg font-bold leading-snug text-[var(--lp-text)] sm:text-xl";

export const boceLead =
  "max-w-prose text-[1.05rem] leading-relaxed text-[var(--lp-muted)] sm:text-[1.1rem]";

export const boceBody =
  "max-w-prose whitespace-pre-wrap text-[var(--lp-muted)] leading-relaxed";

/* ─────────────────────────────────────────────────────────────────────────
 * CTA hierarchy — the commercial spine of the template.
 *
 * Primary: solid mango/accent fill with dual shadow (warm glow + crisp
 * drop). Larger min-height (56px) so it dominates the thumb zone on
 * phones; keeps `sm:w-auto` so desktop never stretches to full width.
 *
 * Order: variant of primary that ALWAYS uses the deep green (used inside
 * cards where the page's accent already lives in chips/badges, to keep
 * the visual mix balanced).
 *
 * Secondary: outlined green, restrained, NEVER competes with primary.
 *
 * Inline-link: low-emphasis tertiary used inside trust rows.
 * ──────────────────────────────────────────────────────────────────────── */
export const boceCtaPrimary =
  "group inline-flex min-h-[56px] w-full items-center justify-center gap-2 rounded-2xl bg-[var(--lp-conversion-cta-bg)] px-7 py-3.5 text-[15px] font-extrabold tracking-tight text-[var(--lp-conversion-cta-text)] shadow-[0_22px_42px_-14px_color-mix(in_srgb,var(--lp-conversion-cta-bg)_72%,transparent),0_6px_12px_-4px_rgba(15,23,42,0.22)] ring-1 ring-inset ring-[color-mix(in_srgb,var(--lp-conversion-cta-text)_18%,transparent)] transition-all duration-200 hover:translate-y-[-1px] hover:shadow-[0_26px_50px_-16px_color-mix(in_srgb,var(--lp-conversion-cta-bg)_80%,transparent),0_8px_16px_-4px_rgba(15,23,42,0.24)] active:translate-y-0 sm:w-auto sm:min-w-[15rem]";

export const boceCtaOrder =
  "group inline-flex min-h-[56px] w-full items-center justify-center gap-2 rounded-2xl bg-[var(--lp-primary)] px-7 py-3.5 text-[15px] font-extrabold tracking-tight text-[var(--lp-primary-ink)] shadow-[0_22px_42px_-14px_color-mix(in_srgb,var(--lp-primary)_60%,transparent),0_6px_12px_-4px_rgba(15,23,42,0.22)] ring-1 ring-inset ring-[color-mix(in_srgb,var(--lp-primary-ink)_18%,transparent)] transition-all duration-200 hover:translate-y-[-1px] hover:shadow-[0_26px_50px_-16px_color-mix(in_srgb,var(--lp-primary)_68%,transparent),0_8px_16px_-4px_rgba(15,23,42,0.24)] active:translate-y-0 sm:w-auto sm:min-w-[15rem]";

export const boceCtaSecondary =
  "inline-flex min-h-[50px] w-full items-center justify-center gap-1.5 rounded-2xl border-2 border-[var(--lp-primary)] bg-transparent px-6 py-3 text-[14px] font-bold text-[var(--lp-primary)] transition hover:bg-[color-mix(in_srgb,var(--lp-primary)_10%,transparent)] sm:w-auto";

export const boceCtaInline =
  "inline-flex items-center gap-1 text-[13px] font-bold text-[var(--lp-primary)] underline decoration-[var(--lp-accent)] decoration-[3px] underline-offset-[5px] hover:text-[var(--lp-text)]";

/* ─────────────────────────────────────────────────────────────────────────
 * Card / surface system — organic commerce cards.
 *
 * `boceCard` is the workhorse — rounded, soft-shadowed, leaf-tinted border.
 * `boceCardFeatured` lifts the "Most popular" pack card with mango accent
 * border and a warm dual shadow.
 * `boceLeafCard` is a flatter card used on tinted surfaces (no shadow,
 * accent-mixed border) — used inside the freshness section / accent bands.
 * ──────────────────────────────────────────────────────────────────────── */
export const boceCard =
  "rounded-3xl border border-[color-mix(in_srgb,var(--lp-primary)_14%,var(--lp-border))] bg-[var(--lp-surface)] shadow-[0_2px_6px_rgba(15,23,42,0.05),0_14px_36px_-18px_color-mix(in_srgb,var(--lp-primary)_22%,transparent)] transition-shadow duration-300 hover:shadow-[0_4px_10px_rgba(15,23,42,0.06),0_22px_44px_-18px_color-mix(in_srgb,var(--lp-primary)_30%,transparent)]";

export const boceCardFeatured =
  "rounded-3xl border-2 border-[var(--lp-accent)] bg-[var(--lp-surface)] shadow-[0_10px_22px_-6px_color-mix(in_srgb,var(--lp-accent)_28%,transparent),0_30px_60px_-20px_color-mix(in_srgb,var(--lp-primary)_36%,transparent)] ring-1 ring-inset ring-[color-mix(in_srgb,var(--lp-accent)_22%,transparent)]";

export const boceLeafCard =
  "rounded-3xl border border-[color-mix(in_srgb,var(--lp-primary)_22%,var(--lp-border))] bg-[color-mix(in_srgb,var(--lp-primary)_3%,var(--lp-surface))]";

/* ─────────────────────────────────────────────────────────────────────────
 * Trust chips and accent badges — used in hero trust row + sticky rail.
 * ──────────────────────────────────────────────────────────────────────── */
export const boceTrustChip =
  "inline-flex items-center gap-1.5 rounded-full border border-[color-mix(in_srgb,var(--lp-primary)_24%,var(--lp-border))] bg-[var(--lp-surface)] px-3 py-1.5 text-[12px] font-bold text-[var(--lp-text)] shadow-[0_2px_4px_rgba(15,23,42,0.05)]";

export const boceOfferBadge =
  "inline-flex items-center gap-1 rounded-full bg-[var(--lp-accent)] px-3 py-1 text-[11px] font-extrabold uppercase tracking-[0.14em] text-[var(--lp-accent-ink)] shadow-[0_6px_14px_-3px_color-mix(in_srgb,var(--lp-accent)_55%,transparent)]";

export const boceFreshBadge =
  "inline-flex items-center gap-1 rounded-full bg-[var(--lp-primary)] px-3 py-1 text-[11px] font-extrabold uppercase tracking-[0.14em] text-[var(--lp-primary-ink)] shadow-[0_6px_14px_-3px_color-mix(in_srgb,var(--lp-primary)_55%,transparent)]";

/* ─────────────────────────────────────────────────────────────────────────
 * Width hints used by horizontal-swipe rails (mobile commerce gesture).
 * Phones get peeking next-card so the swipe affordance reads instantly.
 * ──────────────────────────────────────────────────────────────────────── */
/** Prevent editor/preview `break-words` from breaking Bengali one glyph per line. */
export const bocePackCopy =
  "text-pretty [overflow-wrap:normal] break-normal [word-break:normal] [hyphens:none]";

export const boceRailCardW =
  "w-[min(88vw,20rem)] min-w-[17.5rem] sm:min-w-[18rem]";

/* ─────────────────────────────────────────────────────────────────────────
 * Mobile sticky rail reserves footer space so legal copy isn't covered.
 * Pairs with the BOCE entry in `stickyMobileFooterPad` in `LandingPageView`.
 * ──────────────────────────────────────────────────────────────────────── */
export const boceCheckoutBottomMobile =
  "pb-[calc(7rem+env(safe-area-inset-bottom,0px))]" as const;
