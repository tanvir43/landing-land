"use client";

import type { ReactNode } from "react";
import {
  sceGutter,
  sceMax,
  sceSectionY,
  sceSectionYBreath,
  sceSectionYCompact,
} from "./sce-layout";

export type SceSectionTone = "canvas" | "veil" | "inset" | "whisper";

const toneBg: Record<SceSectionTone, string> = {
  canvas: "bg-[var(--lp-bg)]",
  veil: "bg-[var(--lp-surface-alt)]/55",
  inset: "bg-[var(--lp-bg)]",
  whisper:
    "border-y border-[var(--lp-border)]/60 bg-[var(--lp-highlight,var(--lp-bg))]",
};

type SceSectionShellProps = {
  tone: SceSectionTone;
  /** Tighter vertical rhythm (trust strip, close). */
  compact?: boolean;
  /** Editorial pause (brand story, craft). */
  breath?: boolean;
  className?: string;
  children: ReactNode;
};

/**
 * Alternates canvas / veil / inset / whisper surfaces for SCE scroll rhythm.
 */
export function SceSectionShell({
  tone,
  compact = false,
  breath = false,
  className = "",
  children,
}: SceSectionShellProps) {
  const y = compact ? sceSectionYCompact : breath ? sceSectionYBreath : sceSectionY;
  const base = `sce-section w-full min-w-0 ${y} ${toneBg[tone]} ${className}`.trim();

  return (
    <div className={base}>
      <div className={`${sceMax} ${sceGutter}`}>{children}</div>
    </div>
  );
}
