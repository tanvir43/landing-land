/**
 * Conversion Story Funnel (S3) — premium direct-response layout tokens.
 * Rhythm: INTENSE → CALM → EDUCATIONAL → EMOTIONAL → DECISIVE
 */
export const csfGutter = "px-4 sm:px-6";
export const csfMax = "mx-auto w-full max-w-[72rem] min-w-0";

export const csfSectionYHero = "pb-14 sm:pb-20";
export const csfSectionY = "py-14 sm:py-20 md:py-24";
export const csfSectionYIntense = "py-16 sm:py-20 md:py-24";
export const csfSectionYCompact = "py-10 sm:py-12";

export const csfChapter =
  "font-display text-[10px] font-semibold uppercase tracking-[0.22em] text-[var(--lp-accent)]";

export const csfEyebrow =
  "font-display text-[11px] font-medium uppercase tracking-[0.18em] text-[var(--lp-muted)]";

export const csfH1 =
  "font-display font-semibold tracking-tight text-[var(--lp-text)] text-pretty";

export const csfH2 =
  "font-display text-2xl font-semibold tracking-tight text-[var(--lp-text)] sm:text-3xl md:text-[2rem]";

export const csfLead = "max-w-prose text-lg leading-relaxed text-[var(--lp-text)] sm:text-xl";

export const csfBody = "max-w-prose whitespace-pre-wrap text-[var(--lp-muted)] leading-relaxed";

export const csfCtaPrimary =
  "inline-flex min-h-[52px] w-full items-center justify-center rounded-[var(--lp-radius-md)] bg-[var(--lp-conversion-cta-bg)] px-7 py-3.5 text-sm font-semibold text-[var(--lp-conversion-cta-text)] shadow-[0_12px_28px_-12px_color-mix(in_srgb,var(--lp-conversion-cta-bg)_55%,transparent)] transition hover:opacity-[0.94] sm:w-auto sm:min-w-[12rem]";

export const csfCtaSecondary =
  "inline-flex min-h-[44px] items-center justify-center text-sm font-medium text-[var(--lp-muted)] underline decoration-[var(--lp-accent)] decoration-1 underline-offset-[6px] hover:text-[var(--lp-text)]";

export const csfInset =
  "rounded-[var(--lp-radius-lg)] border border-[var(--lp-border)] bg-[var(--lp-surface)] p-6 sm:p-8";

export const csfDepth =
  "shadow-[0_28px_56px_-28px_rgba(0,0,0,0.22)]";

export const csfOfferCardW = "w-[min(82vw,17.5rem)]";

export const csfCheckoutBottomMobile =
  "pb-[calc(6.75rem+env(safe-area-inset-bottom,0px))]" as const;
