"use client";

import type { LandingBlock, LandingThemeLocale } from "@/lib/landing-blocks";
import { LandingMediaSlot } from "@/components/landing-builder/LandingMediaSlot";
import { sceBody, sceEyebrow, sceH2, sceLead } from "./sce-layout";
import { SceSectionShell } from "./SceSectionShell";
import {
  sceLeadingVar,
  scePreferCompactLayout,
  sceSplitBody,
  sceStoryEyebrow,
} from "./sce-utils";

type Block = Extract<LandingBlock, { type: "image-text" }>;

/**
 * Brand story — editorial split with lead paragraph and accent border detail.
 */
export function SceBrandStory({
  block,
  locale,
  previewViewport,
}: {
  block: Block;
  locale: LandingThemeLocale;
  previewViewport?: "mobile" | "desktop";
}) {
  const leading = sceLeadingVar(locale);
  const compact = scePreferCompactLayout(previewViewport);
  const imageFirst = block.side !== "right";
  const { lead, rest } = sceSplitBody(block.body);

  const imageCol = compact
    ? "min-w-0"
    : `min-w-0 md:col-span-5 ${imageFirst ? "md:order-1" : "md:order-2"}`;
  const copyCol = compact
    ? "min-w-0"
    : `min-w-0 md:col-span-7 ${imageFirst ? "md:order-2 md:pl-4 lg:pl-8" : "md:order-1 md:pr-4 lg:pr-8"}`;

  return (
    <SceSectionShell tone="canvas" breath>
      <div
        className={compact ? "flex flex-col gap-10" : "grid gap-10 md:grid-cols-12 md:items-center md:gap-12"}
        data-maslama-vc="brand-story"
      >
        <div className={imageCol}>
          <LandingMediaSlot
            slot="sce.story.figure"
            src={block.imageUrl?.trim() || null}
            alt=""
            className="w-full"
            objectFit={block.imageObjectFit}
            objectPosition={block.imageObjectPosition}
          />
        </div>
        <div className={copyCol}>
          <p className={sceEyebrow}>{sceStoryEyebrow(locale)}</p>
          {block.heading ? (
            <h2
              className={`${sceH2} mt-3 max-w-prose`}
              style={{ lineHeight: locale === "bn" ? 1.22 : 1.14 }}
            >
              {block.heading}
            </h2>
          ) : null}
          {lead ? (
            <p className={`${sceLead} mt-5`} style={{ lineHeight: leading }}>
              {lead}
            </p>
          ) : null}
          {rest ? (
            <div
              className={`${sceBody} mt-6 border-l-2 border-[var(--lp-accent)]/40 pl-5 text-[var(--lp-text)]/95`}
              style={{ fontSize: "var(--lp-text-base)", lineHeight: leading }}
            >
              {rest}
            </div>
          ) : null}
        </div>
      </div>
    </SceSectionShell>
  );
}
