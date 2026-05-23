/**
 * Luxury Brand Commerce (LBC) — Premium flagship layout tokens.
 * Cinematic rhythm: generous vertical space, editorial type scale, restrained surfaces.
 */
export const lbcGutter = "px-4 sm:px-6 lg:px-8";
export const lbcMax = "mx-auto w-full max-w-[76rem] min-w-0";

export const lbcSectionYHero = "pb-0";
export const lbcSectionY = "py-20 sm:py-24 md:py-28";
export const lbcSectionYBreath = "py-24 sm:py-28 md:py-32";
export const lbcSectionYCompact = "py-14 sm:py-16";

export const lbcEyebrow =
  "font-display text-[10px] font-medium uppercase tracking-[0.28em] text-[var(--lp-accent)]";

export const lbcChapter =
  "font-display text-[10px] font-medium uppercase tracking-[0.22em] text-[var(--lp-muted)]";

export const lbcH2 =
  "font-display text-[1.75rem] font-semibold leading-[1.12] tracking-tight text-[var(--lp-text)] sm:text-[2.125rem] md:text-[2.375rem]";

export const lbcLead =
  "max-w-prose text-lg font-light leading-relaxed text-[var(--lp-text)] sm:text-xl";

export const lbcBody = "max-w-prose whitespace-pre-wrap text-[var(--lp-muted)] leading-relaxed";

/**
 * Primary CTA: filled with `--lp-accent` (editorial gold by default) and
 * uses the auto‑picked `--lp-accent-ink` for contrast. Hover blends the
 * accent toward `--lp-primary`, so the Primary color picker also has a
 * visible effect on this button (hover lift). Theme presets and the
 * Accent picker recolor the resting state directly.
 */
export const lbcCtaPrimary =
  "inline-flex min-h-[50px] w-full items-center justify-center rounded-none border border-transparent bg-[var(--lp-accent)] px-8 py-3.5 text-[11px] font-semibold uppercase tracking-[0.2em] text-[var(--lp-accent-ink)] shadow-[0_22px_45px_-22px_color-mix(in_srgb,var(--lp-accent)_55%,transparent)] ring-1 ring-inset ring-[color-mix(in_srgb,var(--lp-accent-ink)_18%,transparent)] transition hover:bg-[color-mix(in_srgb,var(--lp-accent)_82%,var(--lp-primary))] hover:ring-[color-mix(in_srgb,var(--lp-primary)_55%,transparent)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--lp-accent)] sm:w-auto";

export const lbcCtaSecondary =
  "inline-flex min-h-[44px] items-center justify-center text-[11px] font-medium uppercase tracking-[0.16em] text-[var(--lp-muted)] underline decoration-[var(--lp-accent)]/50 decoration-1 underline-offset-[8px] transition hover:text-[var(--lp-text)]";

export const lbcInset =
  "border border-[var(--lp-border)]/50 bg-[color-mix(in_srgb,var(--lp-surface)_88%,transparent)] backdrop-blur-md";

export const lbcDepthCinematic =
  "shadow-[0_40px_80px_-40px_rgba(0,0,0,0.55)]";

export const lbcDepthSoft = "shadow-[0_28px_56px_-32px_rgba(0,0,0,0.35)]";

export const lbcShowcaseCardW =
  "w-[min(78vw,18.5rem)] sm:w-[min(42vw,16rem)] lg:w-[min(28vw,15rem)]";

export const lbcOfferFeaturedW = "w-full max-w-md";

export const lbcCheckoutBottomMobile =
  "pb-[calc(6.75rem+env(safe-area-inset-bottom,0px))]" as const;
