"use client";

import type { LandingBlock, LandingThemeLocale } from "@/lib/landing-blocks";
import { LandingMediaSlot } from "@/components/landing-builder/LandingMediaSlot";
import { fdfContainer } from "./fdf-layout";

type ImageTextBlock = Extract<LandingBlock, { type: "image-text" }>;

/**
 * Problem/solution — stacked on mobile; clean two-column on lg (no negative overlap).
 */
export function FdfProblemSolution({
  block,
}: {
  block: ImageTextBlock;
  locale?: LandingThemeLocale;
}) {
  const imageFirst = block.side === "left";

  const visual = (
    <LandingMediaSlot
      slot="fdf.editorial.hero"
      src={block.imageUrl?.trim() || null}
      alt=""
      loading="lazy"
      className="w-full"
      objectFit={block.imageObjectFit}
      objectPosition={block.imageObjectPosition}
    />
  );

  const text = (
    <div className="min-w-0">
      {block.heading ? (
        <h2
          className="break-words font-display font-bold tracking-tight text-[var(--lp-text)]"
          style={{ fontSize: "var(--lp-text-2xl)", lineHeight: 1.2 }}
        >
          {block.heading}
        </h2>
      ) : null}
      <div className="mt-4 break-words whitespace-pre-wrap text-sm leading-relaxed text-[var(--lp-text)]">
        {block.body}
      </div>
    </div>
  );

  return (
    <div className={fdfContainer}>
      <div className="flex min-w-0 flex-col gap-8 lg:grid lg:grid-cols-2 lg:items-center lg:gap-12">
        <div className={`min-w-0 ${imageFirst ? "order-1 lg:order-1" : "order-2 lg:order-2"}`}>{visual}</div>
        <div className={`min-w-0 ${imageFirst ? "order-2 lg:order-2" : "order-1 lg:order-1"}`}>{text}</div>
      </div>
    </div>
  );
}
