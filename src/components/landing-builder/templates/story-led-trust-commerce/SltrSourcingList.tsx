"use client";

import type { LandingBlock, LandingThemeLocale } from "@/lib/landing-blocks";
import { SltrSectionShell } from "./SltrSectionShell";

type Block = Extract<LandingBlock, { type: "bullet-list" }>;

/**
 * Ingredient / sourcing rail — editorial lines with hairline rhythm, not checklist badges.
 */
export function SltrSourcingList({ block, locale }: { block: Block; locale: LandingThemeLocale }) {
  const leading = locale === "bn" ? "var(--lp-leading-bn)" : "var(--lp-leading-en)";

  return (
    <SltrSectionShell tone="warm" compact>
      {block.heading ? (
        <h2
          className="max-w-2xl font-display text-xl font-semibold tracking-tight text-[var(--lp-text)] sm:text-2xl"
          style={{ lineHeight: locale === "bn" ? 1.25 : 1.15 }}
        >
          {block.heading}
        </h2>
      ) : null}
      <ul className="mt-8 divide-y divide-[var(--lp-border)]/70 border-t border-[var(--lp-border)]/70">
        {block.items.map((line, i) => (
          <li key={i} className="flex gap-4 py-5 sm:gap-6 sm:py-6">
            <span
              className="shrink-0 pt-0.5 font-display text-xs tabular-nums text-[var(--lp-muted)]"
              aria-hidden
            >
              {String(i + 1).padStart(2, "0")}
            </span>
            <p
              className="min-w-0 flex-1 text-[var(--lp-text)]"
              style={{ fontSize: "var(--lp-text-base)", lineHeight: leading }}
            >
              {line}
            </p>
          </li>
        ))}
      </ul>
    </SltrSectionShell>
  );
}
