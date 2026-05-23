/**
 * Structured Trust Commerce (S1) — premium spacing and shared frame tokens.
 */
export const stcGutter = "px-4 sm:px-6";
export const stcMax = "mx-auto w-full max-w-6xl min-w-0";
export const stcSectionY = "py-12 sm:py-16 md:py-20";
export const stcSectionYCompact = "py-8 sm:py-10 md:py-12";

/** Primary framed panel — border only (no offset shadows; those break in narrow preview frames). */
export const stcFrame =
  "rounded-[var(--lp-radius-lg)] border border-[var(--lp-border)] bg-[var(--lp-surface)]";

/** Soft elevation for hero / proof imagery — subtle, never solid offset blocks. */
export const stcImageFrame =
  "overflow-hidden rounded-[var(--lp-radius-lg)] border border-[var(--lp-border)] bg-[var(--lp-surface)] ring-1 ring-[var(--lp-border)]/40";

/** Reserve space above mobile sticky confidence rail. */
export const stcCheckoutBottomMobile =
  "pb-[calc(6.5rem+env(safe-area-inset-bottom,0px))]" as const;
