"use client";

import type { LandingBlock, LandingThemeLocale } from "@/lib/landing-blocks";
import { LandingMediaSlot } from "@/components/landing-builder/LandingMediaSlot";
import { lbcBody, lbcEyebrow, lbcH2, lbcLead } from "./lbc-layout";
import { LbcSectionShell } from "./LbcSectionShell";
import {
  lbcLeadingVar,
  lbcPhilosophyEyebrow,
  lbcPreferCompactLayout,
  lbcSplitBody,
} from "./lbc-utils";

type Block = Extract<LandingBlock, { type: "image-text" }>;

export function LbcBrandPhilosophy({
  block,
  locale,
  previewViewport,
}: {
  block: Block;
  locale: LandingThemeLocale;
  previewViewport?: "mobile" | "desktop";
}) {
  const leading = lbcLeadingVar(locale);
  const compact = lbcPreferCompactLayout(previewViewport);
  const imageFirst = block.side !== "right";
  const { lead, rest } = lbcSplitBody(block.body);

  const imageCol = compact
    ? "min-w-0"
    : `min-w-0 md:col-span-5 ${imageFirst ? "md:order-1" : "md:order-2"}`;
  const copyCol = compact
    ? "min-w-0"
    : `min-w-0 md:col-span-7 ${imageFirst ? "md:order-2 md:pl-6 lg:pl-12" : "md:order-1 md:pr-6 lg:pr-12"}`;

  return (
    <LbcSectionShell tone="veil" breath>
      <div
        className={
          compact ? "flex flex-col gap-12" : "grid gap-12 md:grid-cols-12 md:items-center md:gap-16"
        }
        data-maslama-vc="brand-philosophy"
      >
        <div className={imageCol}>
          <LandingMediaSlot
            slot="lbc.philosophy.figure"
            src={block.imageUrl?.trim() || null}
            alt=""
            className="w-full border border-[var(--lp-border)]/40"
            objectFit={block.imageObjectFit}
            objectPosition={block.imageObjectPosition}
          />
        </div>
        <div className={copyCol}>
          <p className={lbcEyebrow}>{lbcPhilosophyEyebrow(locale)}</p>
          {block.heading ? (
            <h2 className={`${lbcH2} mt-4 max-w-prose`} style={{ lineHeight: locale === "bn" ? 1.2 : 1.1 }}>
              {block.heading}
            </h2>
          ) : null}
          {lead ? (
            <p className={`${lbcLead} mt-6 font-light`} style={{ lineHeight: leading }}>
              {lead}
            </p>
          ) : null}
          {rest ? (
            <div
              className={`${lbcBody} mt-8 border-l border-[var(--lp-accent)]/35 pl-6`}
              style={{ lineHeight: leading }}
            >
              {rest}
            </div>
          ) : null}
        </div>
      </div>
    </LbcSectionShell>
  );
}
