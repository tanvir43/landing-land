"use client";

import type { LandingBlock, LandingThemeLocale } from "@/lib/landing-blocks";
import { LandingMediaSlot } from "@/components/landing-builder/LandingMediaSlot";
import { lbcChapter, lbcH2 } from "./lbc-layout";
import { LbcSectionShell } from "./LbcSectionShell";
import { lbcChapterLabel, lbcLeadingVar, lbcPreferCompactLayout } from "./lbc-utils";

type Block = Extract<LandingBlock, { type: "testimonials" }>;

function cardClass(emphasized: boolean, rail: boolean, gridUpgrade: boolean) {
  const w = rail
    ? `w-[min(82vw,22rem)] shrink-0 snap-center${gridUpgrade ? " md:w-auto md:shrink" : ""}`
    : "w-full";
  return `${w} flex min-w-0 flex-col border p-6 sm:p-8 md:p-10 ${
    emphasized
      ? "border-[var(--lp-accent)]/35 bg-[var(--lp-surface)]"
      : "border-[var(--lp-border)]/50 bg-[var(--lp-surface)]/50"
  }`;
}

export function LbcEditorialProof({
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
  const rail = compact || block.items.length > 1;
  const gridUpgrade = rail && !compact;

  const listClass = !rail
    ? "grid gap-8 md:grid-cols-3"
    : gridUpgrade
      ? "flex min-w-0 snap-x snap-mandatory gap-6 overflow-x-auto pb-2 [-webkit-overflow-scrolling:touch] [scrollbar-width:none] md:grid md:grid-cols-3 md:gap-8 md:overflow-visible md:snap-none [&::-webkit-scrollbar]:hidden"
      : "flex min-w-0 snap-x snap-mandatory gap-6 overflow-x-auto pb-2 [-webkit-overflow-scrolling:touch] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden";

  return (
    <LbcSectionShell tone="glow" breath>
      <div data-maslama-vc="editorial-proof">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div className="min-w-0">
            <p className={lbcChapter}>{lbcChapterLabel(locale, 5)}</p>
            {block.heading ? <h2 className={`${lbcH2} mt-4 break-words`}>{block.heading}</h2> : null}
          </div>
          {block.asideCaption ? (
            <p className="text-[10px] uppercase tracking-[0.2em] text-[var(--lp-muted)]">
              {block.asideCaption}
            </p>
          ) : null}
        </div>

        <ul className={`mt-10 sm:mt-12 ${listClass}`}>
          {block.items.map((item, i) => (
            <li key={i} className={cardClass(i === 0, rail, gridUpgrade)}>
              {item.imageUrl?.trim() ? (
                <LandingMediaSlot
                  slot="commerce.socialProof"
                  src={item.imageUrl.trim()}
                  alt=""
                  className="mb-6 w-16 rounded-full border border-[var(--lp-border)]"
                />
              ) : null}
              <p
                className="flex-1 break-words font-display text-lg font-light italic leading-relaxed text-[var(--lp-text)]"
                style={{ lineHeight: leading }}
              >
                &ldquo;{item.body}&rdquo;
              </p>
              <p className="mt-8 break-words text-[11px] font-medium uppercase tracking-[0.16em] text-[var(--lp-muted)]">
                {item.name}
              </p>
            </li>
          ))}
        </ul>
      </div>
    </LbcSectionShell>
  );
}
