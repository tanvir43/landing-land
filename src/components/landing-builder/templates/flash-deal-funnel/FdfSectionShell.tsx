import type { ReactNode } from "react";

/**
 * Section rhythm for Flash Deal Funnel — consistent vertical scale, calm surfaces.
 * Spacing: compact mobile, generous sm+ (premium rhythm without giant dead zones).
 */
export type FdfSectionVariant = "base" | "inset" | "warm" | "proof";

const VARIANT_CLASS: Record<FdfSectionVariant, string> = {
  base: "bg-[var(--lp-surface)] py-9 sm:py-11",
  inset: "bg-[var(--lp-highlight,var(--lp-bg))] py-8 sm:py-10",
  warm: "border-y border-[var(--lp-border)] bg-[var(--lp-surface-alt)] py-9 sm:py-11",
  /** Social proof — tinted band, not full ink flood */
  proof: "border-y border-[var(--lp-border)] bg-[var(--lp-surface-alt)] py-9 sm:py-11",
};

export function FdfSectionShell({
  variant,
  className = "",
  children,
}: {
  variant: FdfSectionVariant;
  className?: string;
  children: ReactNode;
}) {
  return (
    <div className={`fdf-section w-full min-w-0 overflow-x-hidden ${VARIANT_CLASS[variant]} ${className}`.trim()}>
      {children}
    </div>
  );
}
