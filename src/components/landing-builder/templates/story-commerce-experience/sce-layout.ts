/**
 * Story Commerce Experience (SCE) — layout tokens and shared Tailwind class strings.
 */
export const sceGutter = "px-4 sm:px-6";
export const sceMax = "mx-auto w-full max-w-[72rem] min-w-0";

export const sceSectionYHero = "pb-16 sm:pb-20";
export const sceSectionY = "py-16 sm:py-20 md:py-24";
export const sceSectionYBreath = "py-20 sm:py-24 md:py-28";
export const sceSectionYCompact = "py-12 sm:py-14";

export const sceEyebrow =
  "font-display text-[11px] font-medium uppercase tracking-[0.2em] text-[var(--lp-muted)]";

export const sceH2 =
  "font-display text-2xl font-semibold tracking-tight text-[var(--lp-text)] sm:text-3xl";

export const sceLead = "max-w-prose text-lg text-[var(--lp-text)] sm:text-xl";

export const sceBody = "max-w-prose whitespace-pre-wrap text-[var(--lp-muted)]";

export const sceCtaPrimary =
  "inline-flex min-h-[48px] w-full items-center justify-center rounded-[var(--lp-radius-md)] bg-[var(--lp-conversion-cta-bg)] px-6 py-3 text-sm font-semibold text-[var(--lp-conversion-cta-text)] transition hover:opacity-[0.94] sm:w-auto";

export const sceCtaSecondary =
  "inline-flex min-h-[44px] items-center justify-center text-sm font-medium text-[var(--lp-muted)] underline decoration-[var(--lp-accent)] decoration-1 underline-offset-[6px] hover:text-[var(--lp-text)]";

export const sceInset =
  "rounded-[var(--lp-radius-lg)] border border-[var(--lp-border)] bg-[var(--lp-surface)] p-6 sm:p-8";

export const sceDepthSoft = "shadow-[0_24px_48px_-24px_rgba(0,0,0,0.18)]";

export const sceCheckoutBottomMobile =
  "pb-[calc(6.5rem+env(safe-area-inset-bottom,0px))]" as const;
