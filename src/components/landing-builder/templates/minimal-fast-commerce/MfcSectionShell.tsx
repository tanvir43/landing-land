import type { ReactNode } from "react";

type MfcSectionShellProps = {
  /** Increments per bespoke MFC surface; drives mod-3 alternation. */
  toneIndex: number;
  className?: string;
  children: ReactNode;
};

/**
 * Compact vertical rhythm + alternating surfaces for Minimal Fast Commerce.
 * Inner content should handle horizontal padding; shell owns vertical band + bg.
 */
export function MfcSectionShell({ toneIndex, className = "", children }: MfcSectionShellProps) {
  const mod = ((toneIndex % 3) + 3) % 3;
  const surface =
    mod === 0
      ? "bg-[var(--lp-surface)]"
      : mod === 1
        ? "bg-[var(--lp-highlight,var(--lp-bg))]"
        : "border-y border-[var(--lp-border)] bg-[var(--lp-surface)]";

  return (
    <div className={`mfc-section w-full min-w-0 py-6 sm:py-8 ${surface} ${className}`.trim()}>
      {children}
    </div>
  );
}
