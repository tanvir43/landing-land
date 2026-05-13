"use client";

import type { ReactNode } from "react";
import { sltrGutter, sltrMax, sltrSectionY } from "./sltr-layout";

type Tone = "paper" | "mist" | "warm";

const toneClass: Record<Tone, string> = {
  paper: "bg-[var(--lp-highlight,var(--lp-bg))]",
  mist: "bg-[var(--lp-surface-alt)]/80",
  warm: "bg-[var(--lp-surface)]",
};

/**
 * Editorial section frame — calm surfaces, no card chrome.
 */
export function SltrSectionShell({
  tone,
  children,
  compact,
}: {
  tone: Tone;
  children: ReactNode;
  /** Tighter vertical padding for dense chapters (e.g. sourcing list). */
  compact?: boolean;
}) {
  return (
    <div className={`${toneClass[tone]} ${compact ? "py-10 sm:py-12 md:py-14" : sltrSectionY}`}>
      <div className={`${sltrMax} ${sltrGutter}`}>{children}</div>
    </div>
  );
}
