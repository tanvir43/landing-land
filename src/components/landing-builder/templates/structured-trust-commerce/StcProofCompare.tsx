"use client";

import type { LandingBlock, LandingThemeLocale } from "@/lib/landing-blocks";
import { Check, X } from "lucide-react";
import { stcFrame, stcGutter, stcMax } from "./stc-layout";
import { StcSectionShell } from "./StcSectionShell";
import { stcCommercialIndex } from "./stc-utils";

type Block = Extract<LandingBlock, { type: "comparison" }>;

function CompareCell({ on, emphasize }: { on: boolean; emphasize: boolean }) {
  if (on) {
    return (
      <span
        className={
          emphasize
            ? "inline-flex h-8 w-8 items-center justify-center rounded-full bg-[var(--lp-primary)]/12 text-[var(--lp-primary)]"
            : "inline-flex h-8 w-8 items-center justify-center rounded-full border border-[var(--lp-border)] bg-[var(--lp-surface-alt)] text-[var(--lp-muted)]"
        }
        aria-label="Included"
      >
        <Check className="h-4 w-4" strokeWidth={2.5} aria-hidden />
      </span>
    );
  }
  return (
    <span
      className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[var(--lp-border)]/80 bg-[var(--lp-surface-alt)] text-[var(--lp-muted)]/55"
      aria-label="Not included"
    >
      <X className="h-4 w-4" strokeWidth={2} aria-hidden />
    </span>
  );
}

/**
 * Proof comparison — calm framed table; “us” column emphasized, typical market muted.
 */
export function StcProofCompare({ block, locale }: { block: Block; locale: LandingThemeLocale }) {
  const { columns, rows } = block;
  const leading = locale === "bn" ? "var(--lp-leading-bn)" : "var(--lp-leading-en)";
  if (columns.length === 0) return null;

  const compareLabel = locale === "bn" ? "তুলনা" : "Compare";

  return (
    <StcSectionShell tone="panel">
      <div className={`${stcMax} ${stcGutter}`}>
        <div className="mx-auto max-w-2xl text-center md:mx-0 md:max-w-none md:text-left">
          <p className="font-display text-[11px] font-medium uppercase tracking-[0.18em] text-[var(--lp-accent)]">
            <span className="text-[var(--lp-muted)]">{stcCommercialIndex(locale, 2)}</span>
            <span className="mx-2 text-[var(--lp-border)]" aria-hidden>
              /
            </span>
            {compareLabel}
          </p>
          {block.heading ? (
            <h2
              className="mt-3 font-display text-2xl font-semibold tracking-tight text-[var(--lp-text)] sm:text-3xl"
              style={{ lineHeight: locale === "bn" ? 1.22 : 1.12 }}
            >
              {block.heading}
            </h2>
          ) : null}
          {block.subheading ? (
            <p
              className="mt-3 text-[var(--lp-muted)]"
              style={{ fontSize: "var(--lp-text-base)", lineHeight: leading }}
            >
              {block.subheading}
            </p>
          ) : null}
        </div>

        <div className={`${stcFrame} mt-10 overflow-hidden bg-[var(--lp-surface)] md:mt-12`}>
          <div className="hidden md:block">
            <table className="w-full border-collapse text-left">
              <thead>
                <tr className="border-b border-[var(--lp-border)] bg-[var(--lp-highlight,var(--lp-bg))]">
                  <th
                    scope="col"
                    className="px-5 py-4 font-display text-[11px] font-medium uppercase tracking-[0.14em] text-[var(--lp-muted)]"
                  >
                    {block.criteriaColumnLabel?.trim() ||
                      (locale === "bn" ? "মানদণ্ড" : "Criteria")}
                  </th>
                  {columns.map((col, i) => (
                    <th
                      key={i}
                      scope="col"
                      className={
                        col.isUs
                          ? "border-l-2 border-l-[var(--lp-accent)]/80 px-5 py-4 text-center font-display text-sm font-semibold text-[var(--lp-text)]"
                          : "px-5 py-4 text-center font-display text-sm font-medium text-[var(--lp-muted)]"
                      }
                    >
                      {col.label}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {rows.map((row, ri) => (
                  <tr
                    key={ri}
                    className={ri < rows.length - 1 ? "border-b border-[var(--lp-border)]/80" : ""}
                  >
                    <th
                      scope="row"
                      className="px-5 py-4 font-medium text-[var(--lp-text)]"
                      style={{ fontSize: "var(--lp-text-sm)", lineHeight: leading }}
                    >
                      {row.feature}
                    </th>
                    {columns.map((col, ci) => (
                      <td
                        key={ci}
                        className={
                          col.isUs
                            ? "border-l-2 border-l-[var(--lp-accent)]/50 bg-[var(--lp-highlight,var(--lp-bg))]/50 px-5 py-4 text-center"
                            : "px-5 py-4 text-center"
                        }
                      >
                        <CompareCell on={row.values[ci] === true} emphasize={col.isUs === true} />
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="divide-y divide-[var(--lp-border)]/80 md:hidden">
            {rows.map((row, ri) => (
              <div key={ri} className="px-4 py-5">
                <p
                  className="font-semibold text-[var(--lp-text)]"
                  style={{ fontSize: "var(--lp-text-sm)" }}
                >
                  {row.feature}
                </p>
                <dl className="mt-4 space-y-2">
                  {columns.map((col, ci) => (
                    <div
                      key={ci}
                      className={`flex min-h-[44px] items-center justify-between gap-3 rounded-[var(--lp-radius-sm)] px-2 py-2 ${
                        col.isUs ? "bg-[var(--lp-highlight,var(--lp-bg))]/60" : ""
                      }`}
                    >
                      <dt className="min-w-0 text-xs font-medium leading-snug text-[var(--lp-muted)]">
                        {col.label}
                      </dt>
                      <dd className="flex shrink-0 items-center justify-center">
                        <CompareCell on={row.values[ci] === true} emphasize={col.isUs === true} />
                      </dd>
                    </div>
                  ))}
                </dl>
              </div>
            ))}
          </div>
        </div>
      </div>
    </StcSectionShell>
  );
}
