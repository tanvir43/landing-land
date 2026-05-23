"use client";

import type { ReactNode } from "react";
import { lbcGutter, lbcMax, lbcSectionY, lbcSectionYBreath, lbcSectionYCompact } from "./lbc-layout";

/** Surface alternation — cinematic scroll rhythm for luxury pacing */
export type LbcSectionTone =
  | "void"
  | "canvas"
  | "veil"
  | "atelier"
  | "noir"
  | "glow"
  | "secure";

const toneBg: Record<LbcSectionTone, string> = {
  void: "bg-[var(--lp-bg)]",
  canvas: "bg-[var(--lp-bg)]",
  veil:
    "bg-[color-mix(in_srgb,var(--lp-primary)_5%,color-mix(in_srgb,var(--lp-surface-alt)_55%,var(--lp-bg)))]",
  atelier:
    "bg-[color-mix(in_srgb,var(--lp-primary)_9%,var(--lp-bg))] border-y border-[color-mix(in_srgb,var(--lp-primary)_25%,var(--lp-border))]/60",
  noir:
    "bg-[color-mix(in_srgb,var(--lp-primary)_7%,var(--lp-surface))] border-y border-[var(--lp-border)]/50",
  glow:
    "bg-[color-mix(in_srgb,var(--lp-primary)_6%,color-mix(in_srgb,var(--lp-accent)_5%,var(--lp-bg)))]",
  secure:
    "bg-[color-mix(in_srgb,var(--lp-primary)_5%,var(--lp-bg))]",
};

type LbcSectionShellProps = {
  tone: LbcSectionTone;
  breath?: boolean;
  compact?: boolean;
  bleed?: boolean;
  className?: string;
  children: ReactNode;
};

export function LbcSectionShell({
  tone,
  breath = false,
  compact = false,
  bleed = false,
  className = "",
  children,
}: LbcSectionShellProps) {
  const y = compact ? lbcSectionYCompact : breath ? lbcSectionYBreath : lbcSectionY;
  const base = `lbc-section w-full min-w-0 ${y} ${toneBg[tone]} ${className}`.trim();

  if (bleed) {
    return <div className={base}>{children}</div>;
  }

  return (
    <div className={base}>
      <div className={`${lbcMax} ${lbcGutter}`}>{children}</div>
    </div>
  );
}
