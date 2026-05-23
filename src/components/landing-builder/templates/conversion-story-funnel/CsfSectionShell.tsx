"use client";

import type { ReactNode } from "react";
import {
  csfGutter,
  csfMax,
  csfSectionY,
  csfSectionYCompact,
  csfSectionYIntense,
} from "./csf-layout";

/** Scroll rhythm tones — maps to INTENSE / CALM / EDUCATIONAL / EMOTIONAL / DECISIVE */
export type CsfSectionTone =
  | "canvas"
  | "intense"
  | "veil"
  | "educational"
  | "emotional"
  | "decisive"
  | "secure";

const toneBg: Record<CsfSectionTone, string> = {
  canvas: "bg-[var(--lp-bg)]",
  intense:
    "bg-[color-mix(in_srgb,var(--lp-primary)_8%,var(--lp-bg))] border-y border-[var(--lp-border)]/80",
  veil: "bg-[var(--lp-surface-alt)]/70",
  educational:
    "bg-[var(--lp-surface)] border-y border-[var(--lp-border)]/70",
  emotional: "bg-[var(--lp-highlight,var(--lp-bg))]",
  decisive:
    "bg-[color-mix(in_srgb,var(--lp-accent)_6%,var(--lp-bg))] border-y border-[var(--lp-accent)]/15",
  secure: "bg-[var(--lp-bg)]",
};

type CsfSectionShellProps = {
  tone: CsfSectionTone;
  intense?: boolean;
  compact?: boolean;
  className?: string;
  children: ReactNode;
};

export function CsfSectionShell({
  tone,
  intense = false,
  compact = false,
  className = "",
  children,
}: CsfSectionShellProps) {
  const y = compact ? csfSectionYCompact : intense ? csfSectionYIntense : csfSectionY;
  const base = `csf-section w-full min-w-0 ${y} ${toneBg[tone]} ${className}`.trim();

  return (
    <div className={base}>
      <div className={`${csfMax} ${csfGutter}`}>{children}</div>
    </div>
  );
}
