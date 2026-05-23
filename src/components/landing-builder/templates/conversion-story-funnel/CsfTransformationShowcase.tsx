"use client";

import type { LandingBlock, LandingThemeLocale } from "@/lib/landing-blocks";
import { ArrowRight } from "lucide-react";
import { csfChapter, csfH2 } from "./csf-layout";
import { csfChapterLabel, csfLeadingVar } from "./csf-utils";

type Block = Extract<LandingBlock, { type: "comparison" }>;

/**
 * Transformation showcase — before/after outcome framing (not marketplace compare).
 */
export function CsfTransformationShowcase({
  block,
  locale,
}: {
  block: Block;
  locale: LandingThemeLocale;
}) {
  const leading = csfLeadingVar(locale);
  const { columns, rows } = block;
  if (columns.length < 2 || rows.length === 0) return null;

  const beforeCol = columns.find((c) => !c.isUs) ?? columns[0];
  const afterCol = columns.find((c) => c.isUs) ?? columns[1];
  const afterIdx = columns.indexOf(afterCol);

  return (
    <div>
      <p className={csfChapter}>{csfChapterLabel(locale, 4)}</p>
      {block.heading ? (
        <h2
          className={`${csfH2} mt-4 max-w-2xl`}
          style={{ lineHeight: locale === "bn" ? 1.2 : 1.12 }}
        >
          {block.heading}
        </h2>
      ) : null}
      {block.subheading ? (
        <p
          className="mt-3 max-w-xl text-[var(--lp-muted)]"
          style={{ fontSize: "var(--lp-text-base)", lineHeight: leading }}
        >
          {block.subheading}
        </p>
      ) : null}

      <div className="mt-10 grid gap-4 md:grid-cols-2 md:gap-6">
        <div className="rounded-[var(--lp-radius-lg)] border border-[var(--lp-border)] bg-[var(--lp-surface-alt)]/80 p-5 sm:p-6">
          <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[var(--lp-muted)]">
            {beforeCol.label}
          </p>
          <ul className="mt-4 space-y-3">
            {rows.map((row, i) => (
              <li
                key={i}
                className="flex items-start gap-2 text-sm text-[var(--lp-muted)] line-through decoration-[var(--lp-border)]"
              >
                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--lp-muted)]/40" />
                {row.feature}
              </li>
            ))}
          </ul>
        </div>

        <div className="relative rounded-[var(--lp-radius-lg)] border border-[var(--lp-accent)]/35 bg-[var(--lp-surface)] p-5 shadow-[0_20px_40px_-24px_rgba(0,0,0,0.18)] sm:p-6">
          <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[var(--lp-accent)]">
            {afterCol.label}
          </p>
          <ul className="mt-4 space-y-3">
            {rows.map((row, i) => {
              const afterOn = row.values[afterIdx] ?? row.values[1];
              if (!afterOn) return null;
              return (
                <li key={i} className="flex items-start gap-2 text-sm font-medium text-[var(--lp-text)]">
                  <ArrowRight className="mt-0.5 h-4 w-4 shrink-0 text-[var(--lp-accent)]" aria-hidden />
                  {row.feature}
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </div>
  );
}
