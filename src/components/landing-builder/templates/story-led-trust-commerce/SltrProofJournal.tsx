"use client";

import type { LandingBlock, LandingThemeLocale } from "@/lib/landing-blocks";
import { SltrSectionShell } from "./SltrSectionShell";

type Block = Extract<LandingBlock, { type: "metrics" }>;

/**
 * Authenticity proof — journal lines instead of shouty stat tiles.
 */
export function SltrProofJournal({ block, locale }: { block: Block; locale: LandingThemeLocale }) {
  const leading = locale === "bn" ? "var(--lp-leading-bn)" : "var(--lp-leading-en)";

  return (
    <SltrSectionShell tone="mist">
      {block.heading ? (
        <h2
          className="max-w-2xl font-display text-xl font-semibold tracking-tight text-[var(--lp-text)] sm:text-2xl"
          style={{ lineHeight: locale === "bn" ? 1.25 : 1.15 }}
        >
          {block.heading}
        </h2>
      ) : null}
      <dl className="mt-10 grid gap-8 sm:mt-12 sm:grid-cols-3 sm:gap-6">
        {block.items.map((row, i) => (
          <div key={i} className="min-w-0 border-t border-[var(--lp-border)]/80 pt-5">
            <dt className="font-display text-lg font-semibold tracking-tight text-[var(--lp-text)] sm:text-xl">
              <span>{row.value}</span>
              {row.suffix ? (
                <span className="ml-1 text-base font-normal text-[var(--lp-muted)]">{row.suffix}</span>
              ) : null}
            </dt>
            <dd
              className="mt-2 text-[var(--lp-muted)]"
              style={{ fontSize: "var(--lp-text-sm)", lineHeight: leading }}
            >
              {row.label}
            </dd>
          </div>
        ))}
      </dl>
    </SltrSectionShell>
  );
}
