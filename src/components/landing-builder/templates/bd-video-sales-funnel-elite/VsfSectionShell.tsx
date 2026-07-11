"use client";

import type { CSSProperties, ReactNode } from "react";
import { useSectionStretchHeight } from "@/components/landing-builder/edit/SectionStretchContext";
import {
  vsfGutter,
  vsfMax,
  vsfMaxWide,
  vsfSectionY,
  vsfSectionYBreath,
  vsfSectionYTight,
} from "./vsf-layout";

/**
 * VSF surface alternation — cinematic video-commerce rhythm.
 *
 * cinematic → reactor → canvas → pulse → signal → terminal
 * (dark hero continuity → proof bands → demo rail → urgency → checkout)
 */
export type VsfSectionTone =
  | "cinematic"
  | "reactor"
  | "canvas"
  | "pulse"
  | "signal"
  | "terminal"
  | "ink";

const TONE_CLASS: Record<VsfSectionTone, string> = {
  cinematic: "bg-[#111827] text-white",
  reactor:
    "relative isolate bg-[#1E293B] text-white border-y border-white/8",
  canvas: "bg-[#F8FAFC] text-[#111827]",
  pulse:
    "bg-gradient-to-br from-[#1E293B] via-[#111827] to-[#0F172A] text-white border-y border-[#38BDF8]/20",
  signal:
    "bg-gradient-to-r from-[#F97316] via-[#EF4444] to-[#F97316] text-white border-y border-[#FACC15]/35",
  terminal:
    "relative isolate bg-[#111827] text-white border-y border-[#FACC15]/25",
  ink: "bg-[#0F172A] text-white border-y border-white/10",
};

const TONE_OVERLAY: Partial<Record<VsfSectionTone, string>> = {
  cinematic:
    "bg-[radial-gradient(ellipse_70%_55%_at_50%_0%,rgba(56,189,248,0.18),transparent_55%),radial-gradient(ellipse_60%_50%_at_80%_100%,rgba(249,115,22,0.22),transparent_65%)]",
  reactor:
    "bg-[radial-gradient(ellipse_55%_45%_at_10%_20%,rgba(239,68,68,0.2),transparent_60%),radial-gradient(ellipse_50%_50%_at_90%_80%,rgba(56,189,248,0.16),transparent_65%)]",
  pulse:
    "bg-[radial-gradient(ellipse_60%_50%_at_50%_0%,rgba(250,204,21,0.14),transparent_60%)]",
  terminal:
    "bg-[radial-gradient(ellipse_65%_55%_at_50%_0%,rgba(249,115,22,0.2),transparent_65%)]",
};

type Props = {
  tone: VsfSectionTone;
  breath?: boolean;
  compact?: boolean;
  bleed?: boolean;
  wide?: boolean;
  className?: string;
  innerClassName?: string;
  id?: string;
  children: ReactNode;
};

export function VsfSectionShell({
  tone,
  breath = false,
  compact = false,
  bleed = false,
  wide = false,
  className = "",
  innerClassName = "",
  id,
  children,
}: Props) {
  const y = compact ? vsfSectionYTight : breath ? vsfSectionYBreath : vsfSectionY;
  const stretchH = useSectionStretchHeight();
  const stretchStyle: CSSProperties | undefined = stretchH
    ? { minHeight: `${stretchH}px`, height: `${stretchH}px` }
    : undefined;
  const base =
    `vsf-section lp-stretch-section relative flex h-full min-h-full w-full flex-1 flex-col overflow-hidden ${y} ${TONE_CLASS[tone]} ${className}`.trim();
  const overlay = TONE_OVERLAY[tone];
  const inner = (
    <div className={`${wide ? vsfMaxWide : vsfMax} ${vsfGutter} ${innerClassName}`.trim()}>
      {children}
    </div>
  );

  if (bleed) {
    return (
      <section id={id} className={base} style={stretchStyle}>
        {overlay ? (
          <div className={`pointer-events-none absolute inset-0 -z-10 ${overlay}`} aria-hidden />
        ) : null}
        {children}
        {stretchH ? <div className="min-h-0 flex-1" aria-hidden /> : null}
      </section>
    );
  }

  return (
    <section id={id} className={base} style={stretchStyle}>
      {overlay ? (
        <div className={`pointer-events-none absolute inset-0 -z-10 ${overlay}`} aria-hidden />
      ) : null}
      {inner}
      {stretchH ? <div className="min-h-0 flex-1" aria-hidden /> : null}
    </section>
  );
}
