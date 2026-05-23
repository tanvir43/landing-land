"use client";

import type { ReactNode } from "react";
import {
  tbsGutter,
  tbsMax,
  tbsSectionY,
  tbsSectionYBreath,
  tbsSectionYCompact,
} from "./tbs-layout";

export type TbsSectionTone =
  | "parchment"
  | "cream"
  | "linen"
  | "leaf"
  | "meadow"
  | "sanctuary";

const TONE_CLASS: Record<TbsSectionTone, string> = {
  parchment: "bg-[#FEFCE8] text-[#1C1917] border-y border-[color-mix(in_srgb,#166534_8%,#E7E5E4)]",
  cream:
    "bg-[#FFF7ED] text-[#1C1917] border-y border-[color-mix(in_srgb,#F59E0B_12%,#E7E5E4)]",
  linen: "bg-white text-[#1C1917] border-y border-[color-mix(in_srgb,#166534_6%,#E7E5E4)]",
  leaf:
    "bg-[color-mix(in_srgb,#166534_5%,#FEFCE8)] text-[#1C1917] border-y border-[color-mix(in_srgb,#166534_14%,#E7E5E4)]",
  meadow:
    "bg-gradient-to-br from-[#14532D] via-[#166534] to-[#14532D] text-white border-y border-[color-mix(in_srgb,#F59E0B_35%,transparent)]",
  sanctuary:
    "bg-[color-mix(in_srgb,#166534_4%,#FEFCE8)] text-[#1C1917] border-y border-[color-mix(in_srgb,#166534_12%,#E7E5E4)]",
};

const TONE_OVERLAY: Partial<Record<TbsSectionTone, string>> = {
  parchment:
    "bg-[radial-gradient(ellipse_80%_50%_at_100%_0%,color-mix(in_srgb,#F59E0B_12%,transparent),transparent_55%)]",
  cream:
    "bg-[radial-gradient(ellipse_70%_55%_at_0%_100%,color-mix(in_srgb,#166534_10%,transparent),transparent_60%)]",
  meadow:
    "bg-[radial-gradient(ellipse_60%_50%_at_50%_0%,rgba(245,158,11,0.14),transparent_65%)]",
};

type TbsSectionShellProps = {
  tone: TbsSectionTone;
  breath?: boolean;
  compact?: boolean;
  bleed?: boolean;
  className?: string;
  innerClassName?: string;
  id?: string;
  children: ReactNode;
};

export function TbsSectionShell({
  tone,
  breath = false,
  compact = false,
  bleed = false,
  className = "",
  innerClassName = "",
  id,
  children,
}: TbsSectionShellProps) {
  const y = compact ? tbsSectionYCompact : breath ? tbsSectionYBreath : tbsSectionY;
  const base = `tbs-section relative w-full min-w-0 overflow-hidden ${y} ${TONE_CLASS[tone]} ${className}`.trim();
  const overlay = TONE_OVERLAY[tone];

  if (bleed) {
    return (
      <section id={id} className={base}>
        {overlay ? (
          <div
            className={`pointer-events-none absolute inset-0 -z-10 ${overlay}`}
            aria-hidden
          />
        ) : null}
        {children}
      </section>
    );
  }

  return (
    <section id={id} className={base}>
      {overlay ? (
        <div
          className={`pointer-events-none absolute inset-0 -z-10 ${overlay}`}
          aria-hidden
        />
      ) : null}
      <div className={`${tbsMax} ${tbsGutter} ${innerClassName}`.trim()}>{children}</div>
    </section>
  );
}
