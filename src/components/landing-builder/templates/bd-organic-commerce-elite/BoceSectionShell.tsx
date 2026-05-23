"use client";

import type { ReactNode } from "react";
import {
  boceGutter,
  boceMax,
  boceSectionY,
  boceSectionYBreath,
  boceSectionYCompact,
} from "./boce-layout";

/**
 * Surface alternation system — drives the scroll rhythm.
 *
 * Tones are deliberately ORGANIC, not editorial-luxury:
 *  - `canvas`  : page background, neutral
 *  - `surface` : raised white-on-cream for benefit + offer cards
 *  - `leaf`    : leaf-tinted band — primary-mixed for grounding / trust
 *  - `cream`   : warm cream-mango tint for freshness / sourcing sections
 *  - `mango`   : accent-mixed band for offer rails / urgency reveal
 *  - `forest`  : inverted deep-green band for urgency / scarcity reveal
 *  - `secure`  : muted primary-tint for checkout (calmer, confidence)
 *  - `glow`    : warm radial highlight tint for final CTA close
 *
 * Tones are mixed via `color-mix` against page tokens so every category
 * skin (organic / electronics / fashion / garments) lands its own
 * atmosphere automatically without separate stylesheets.
 */
export type BoceSectionTone =
  | "canvas"
  | "surface"
  | "leaf"
  | "cream"
  | "mango"
  | "forest"
  | "secure"
  | "glow";

const TONE_BG: Record<BoceSectionTone, string> = {
  canvas: "bg-[var(--lp-bg)]",
  surface: "bg-[var(--lp-surface)]",
  leaf:
    "bg-[color-mix(in_srgb,var(--lp-primary)_6%,var(--lp-surface-alt))] border-y border-[color-mix(in_srgb,var(--lp-primary)_18%,var(--lp-border))]",
  cream:
    "bg-[color-mix(in_srgb,var(--lp-accent)_7%,var(--lp-surface))] border-y border-[color-mix(in_srgb,var(--lp-accent)_18%,var(--lp-border))]",
  mango:
    "bg-[color-mix(in_srgb,var(--lp-accent)_14%,var(--lp-surface-alt))] border-y border-[color-mix(in_srgb,var(--lp-accent)_32%,var(--lp-border))]",
  forest:
    "bg-[color-mix(in_srgb,var(--lp-primary)_90%,#08120D)] text-[var(--lp-primary-ink)]",
  secure:
    "bg-[color-mix(in_srgb,var(--lp-primary)_5%,var(--lp-bg))]",
  glow:
    "bg-[radial-gradient(ellipse_70%_60%_at_50%_0%,color-mix(in_srgb,var(--lp-accent)_22%,transparent),transparent_70%),color-mix(in_srgb,var(--lp-primary)_8%,var(--lp-surface))]",
};

type BoceSectionShellProps = {
  tone: BoceSectionTone;
  breath?: boolean;
  compact?: boolean;
  bleed?: boolean;
  className?: string;
  innerClassName?: string;
  /** Optional `id` for the section root — used for in-page scroll anchors. */
  id?: string;
  children: ReactNode;
};

export function BoceSectionShell({
  tone,
  breath = false,
  compact = false,
  bleed = false,
  className = "",
  innerClassName = "",
  id,
  children,
}: BoceSectionShellProps) {
  const y = compact ? boceSectionYCompact : breath ? boceSectionYBreath : boceSectionY;
  const base = `boce-section w-full min-w-0 ${y} ${TONE_BG[tone]} ${className}`.trim();

  if (bleed) {
    return (
      <section id={id} className={base}>
        {children}
      </section>
    );
  }

  return (
    <section id={id} className={base}>
      <div className={`${boceMax} ${boceGutter} ${innerClassName}`.trim()}>{children}</div>
    </section>
  );
}
