"use client";

import type { LandingBlock, LandingThemeLocale } from "@/lib/landing-blocks";
import { lbcChapter, lbcH2 } from "./lbc-layout";
import { LbcSectionShell } from "./LbcSectionShell";
import { lbcChapterLabel, lbcLeadingVar, lbcPreferCompactLayout } from "./lbc-utils";

type Block = Extract<LandingBlock, { type: "feature-grid" }>;

export function LbcCraftsmanship({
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

  return (
    <LbcSectionShell tone="noir">
      <div data-maslama-vc="craftsmanship">
        <p className={lbcChapter}>{lbcChapterLabel(locale, 4)}</p>
        {block.heading ? <h2 className={`${lbcH2} mt-4 max-w-2xl`}>{block.heading}</h2> : null}

        <ol
          className={`mt-10 grid min-w-0 gap-px border border-[var(--lp-border)]/50 bg-[var(--lp-border)]/30 sm:mt-14 ${
            compact ? "" : "md:grid-cols-3"
          }`}
        >
          {block.items.map((item, i) => (
            <li
              key={i}
              className="flex min-w-0 flex-col bg-[var(--lp-surface)]/80 p-6 sm:p-8 md:p-10"
            >
              <span className="font-display text-3xl font-light tabular-nums text-[var(--lp-accent)]/70">
                {String(i + 1).padStart(2, "0")}
              </span>
              <h3 className="mt-6 break-words font-display text-lg font-semibold text-[var(--lp-text)]">
                {item.title}
              </h3>
              <p
                className="mt-4 flex-1 break-words text-sm font-light leading-relaxed text-[var(--lp-muted)]"
                style={{ lineHeight: leading }}
              >
                {item.body}
              </p>
            </li>
          ))}
        </ol>
      </div>
    </LbcSectionShell>
  );
}
