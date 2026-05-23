"use client";

import type { ReactNode } from "react";
import { stcSectionY, stcSectionYCompact } from "./stc-layout";

export type StcSectionTone = "canvas" | "panel" | "band";

type StcSectionShellProps = {
  tone: StcSectionTone;
  compact?: boolean;
  className?: string;
  children: ReactNode;
};

/**
 * Alternates full-bleed canvas, framed panel feel, and hairline bands for trust rhythm.
 */
export function StcSectionShell({
  tone,
  compact = false,
  className = "",
  children,
}: StcSectionShellProps) {
  const y = compact ? stcSectionYCompact : stcSectionY;
  const base = `stc-section w-full min-w-0 ${y} ${className}`.trim();

  if (tone === "canvas") {
    return (
      <div className={`${base} bg-[var(--lp-bg)]`.trim()}>
        {children}
      </div>
    );
  }

  if (tone === "band") {
    return (
      <div
        className={`${base} border-y border-[var(--lp-border)]/70 bg-[var(--lp-highlight,var(--lp-bg))]`.trim()}
      >
        {children}
      </div>
    );
  }

  return (
    <div className={`${base} bg-[var(--lp-surface-alt)]/40`.trim()}>
      {children}
    </div>
  );
}
