"use client";

import type { LandingBlock, LandingThemeLocale } from "@/lib/landing-blocks";
import { LandingMediaSlot } from "@/components/landing-builder/LandingMediaSlot";
import { SltrSectionShell } from "./SltrSectionShell";

type Block = Extract<LandingBlock, { type: "image-text" }>;

const labelByLocale: Record<LandingThemeLocale, string> = {
  bn: "অধ্যায়",
  en: "Chapter",
};

/**
 * Origin / trust chapter — documentary split, serif rhythm, no marketplace card frame.
 */
export function SltrStoryChapter({
  block,
  locale,
  chapterIndex,
}: {
  block: Block;
  locale: LandingThemeLocale;
  /** Visual alternation for layered pacing (0 = default). */
  chapterIndex: number;
}) {
  const imageFirst = block.side === "left";
  const label = labelByLocale[locale];
  const num =
    locale === "bn"
      ? ["০১", "০২", "০৩"][chapterIndex] ?? String(chapterIndex + 1)
      : String(chapterIndex + 1).padStart(2, "0");
  const tone = chapterIndex % 2 === 0 ? "mist" : "paper";

  return (
    <SltrSectionShell tone={tone}>
      <div className="grid gap-10 md:grid-cols-12 md:items-center md:gap-8 lg:gap-12">
        <div
          className={`min-w-0 md:col-span-5 ${imageFirst ? "md:order-1" : "md:order-2"} ${
            chapterIndex === 1 ? "md:translate-y-2" : ""
          }`}
        >
          <LandingMediaSlot
            slot="commerce.editorial.split"
            src={block.imageUrl?.trim() || null}
            alt=""
            className="w-full"
            objectFit={block.imageObjectFit}
            objectPosition={block.imageObjectPosition}
          />
        </div>
        <div
          className={`min-w-0 md:col-span-7 ${imageFirst ? "md:order-2" : "md:order-1"} ${
            chapterIndex === 1 ? "md:pr-4 lg:pr-8" : "md:pl-2 lg:pl-6"
          }`}
        >
          <p className="font-display text-[11px] font-medium uppercase tracking-[0.2em] text-[var(--lp-muted)]">
            {label} · {num}
          </p>
          {block.heading ? (
            <h2
              className="mt-3 max-w-prose font-display text-2xl font-semibold leading-snug tracking-tight text-[var(--lp-text)] sm:text-3xl"
              style={{ lineHeight: locale === "bn" ? 1.22 : 1.14 }}
            >
              {block.heading}
            </h2>
          ) : null}
          <div
            className="mt-6 max-w-prose whitespace-pre-wrap border-l-2 border-[var(--lp-accent)]/50 pl-5 text-[var(--lp-text)]/95"
            style={{
              fontSize: "var(--lp-text-base)",
              lineHeight: locale === "bn" ? "var(--lp-leading-bn)" : "var(--lp-leading-en)",
            }}
          >
            {block.body}
          </div>
        </div>
      </div>
    </SltrSectionShell>
  );
}
