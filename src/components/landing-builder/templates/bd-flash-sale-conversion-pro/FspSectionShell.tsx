"use client";

import type { CSSProperties, ReactNode } from "react";
import { useSectionStretchHeight } from "@/components/landing-builder/edit/SectionStretchContext";
import {
  fspGutter,
  fspMax,
  fspMaxWide,
  fspSectionY,
  fspSectionYBreath,
  fspSectionYTight,
} from "./fsp-layout";

/**
 * Surface alternation system — drives the AGGRESSIVE scroll rhythm.
 *
 * Tones deliberately ALTERNATE dark/light so the page never feels
 * flat-stacked. Bright accent bands keep the energy alive between calm
 * surface sections (where pricing + checkout lives).
 *
 * Tones:
 *  - `canvas`    : neutral page bg (light) — calm reading surface
 *  - `paper`     : raised white card surface
 *  - `inkwell`   : dark slate (#0F172A) — full ink flood, premium contrast
 *  - `ember`     : deep charcoal (#111827) with red atmospheric glow
 *  - `ignite`    : saturated red strip — used as the urgency reveal band
 *  - `solar`     : warm orange-to-yellow band — flash-sale energy band
 *  - `arena`     : dark slate + diagonal stripe — checkout terminal frame
 *
 * NOT a generic ecommerce surface ramp — this is the visual signature of
 * BD Flash Sale Conversion Pro.
 */
export type FspSectionTone =
  | "canvas"
  | "paper"
  | "inkwell"
  | "ember"
  | "ignite"
  | "solar"
  | "arena";

const TONE_CLASS: Record<FspSectionTone, string> = {
  canvas:
    "bg-[#F8FAFC] text-[#0F172A]",
  paper:
    "bg-white text-[#0F172A] border-y border-[color-mix(in_srgb,#0F172A_8%,#E5E7EB)]",
  inkwell:
    "bg-[#0F172A] text-white border-y border-white/10 [--fsp-surface-ink:white]",
  ember:
    "relative isolate bg-[#111827] text-white border-y border-white/10 [--fsp-surface-ink:white]",
  ignite:
    "bg-gradient-to-r from-[#DC2626] via-[#EF4444] to-[#F97316] text-white border-y border-[#FACC15]/40",
  solar:
    "bg-gradient-to-br from-[#F97316] via-[#FACC15] to-[#FACC15] text-[#0F172A] border-y border-[#0F172A]/15",
  arena:
    "relative isolate bg-[#0F172A] text-white border-y border-[#FACC15]/30 [--fsp-surface-ink:white]",
};

const TONE_OVERLAY: Partial<Record<FspSectionTone, string>> = {
  ember:
    "bg-[radial-gradient(ellipse_55%_50%_at_15%_0%,rgba(239,68,68,0.22),transparent_60%),radial-gradient(ellipse_60%_55%_at_85%_100%,rgba(249,115,22,0.18),transparent_65%)]",
  arena:
    "bg-[radial-gradient(ellipse_60%_55%_at_50%_0%,rgba(250,204,21,0.16),transparent_65%),radial-gradient(ellipse_70%_60%_at_50%_100%,rgba(239,68,68,0.22),transparent_70%)]",
};

type FspSectionShellProps = {
  tone: FspSectionTone;
  /** Larger top/bottom padding for hero-adjacent / breathing sections. */
  breath?: boolean;
  /** Tighter padding for trust strips / urgency rows / micro bands. */
  compact?: boolean;
  /** Bleed = no centered container (e.g. the topbar / sticky strips). */
  bleed?: boolean;
  /** Use the wider max-width clamp (e.g. product rail on desktop). */
  wide?: boolean;
  className?: string;
  innerClassName?: string;
  /** Optional `id` for the section root — used for in-page scroll anchors. */
  id?: string;
  children: ReactNode;
};

export function FspSectionShell({
  tone,
  breath = false,
  compact = false,
  bleed = false,
  wide = false,
  className = "",
  innerClassName = "",
  id,
  children,
}: FspSectionShellProps) {
  const y = compact ? fspSectionYTight : breath ? fspSectionYBreath : fspSectionY;
  const stretchH = useSectionStretchHeight();
  const stretchStyle: CSSProperties | undefined = stretchH
    ? { minHeight: `${stretchH}px`, height: `${stretchH}px` }
    : undefined;
  const base =
    `fsp-section lp-stretch-section relative flex h-full min-h-full w-full flex-1 flex-col overflow-hidden ${y} ${TONE_CLASS[tone]} ${className}`.trim();
  const overlay = TONE_OVERLAY[tone];
  const inner = (
    <div className={`${wide ? fspMaxWide : fspMax} ${fspGutter} ${innerClassName}`.trim()}>
      {children}
    </div>
  );

  if (bleed) {
    return (
      <section id={id} className={base} style={stretchStyle}>
        {overlay ? (
          <div
            className={`pointer-events-none absolute inset-0 -z-10 ${overlay}`}
            aria-hidden
          />
        ) : null}
        {children}
        {stretchH ? <div className="min-h-0 flex-1" aria-hidden /> : null}
      </section>
    );
  }

  return (
    <section id={id} className={base} style={stretchStyle}>
      {overlay ? (
        <div
          className={`pointer-events-none absolute inset-0 -z-10 ${overlay}`}
          aria-hidden
        />
      ) : null}
      {inner}
      {stretchH ? <div className="min-h-0 flex-1" aria-hidden /> : null}
    </section>
  );
}
