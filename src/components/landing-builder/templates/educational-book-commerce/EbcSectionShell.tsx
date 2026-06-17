import type { ReactNode } from "react";

type EbcSectionShellProps = {
  /** Increments per bespoke EBC surface; drives mod-3 alternation. */
  toneIndex: number;
  className?: string;
  children: ReactNode;
};

/**
 * Vertical rhythm + alternating surfaces for Educational Book Commerce.
 * Inner content owns horizontal padding; shell owns vertical band + bg.
 */
export function EbcSectionShell({
  toneIndex,
  className = "",
  children,
}: EbcSectionShellProps) {
  const mod = ((toneIndex % 3) + 3) % 3;
  const surface =
    mod === 0
      ? "bg-[var(--lp-surface)]"
      : mod === 1
        ? "bg-[var(--lp-highlight,var(--lp-bg))]"
        : "border-y border-[var(--lp-border)] bg-[var(--lp-surface-alt)]";

  return (
    <div
      className={`ebc-section w-full min-w-0 py-8 sm:py-10 ${surface} ${className}`.trim()}
    >
      {children}
    </div>
  );
}
