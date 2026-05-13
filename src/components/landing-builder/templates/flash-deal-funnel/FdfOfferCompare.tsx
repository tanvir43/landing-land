"use client";

import type { LandingBlock, LandingThemeLocale } from "@/lib/landing-blocks";
import { Check, X } from "lucide-react";
import { fdfContainer } from "./fdf-layout";

type ComparisonBlock = Extract<LandingBlock, { type: "comparison" }>;

/**
 * Offer matrix — editorial table, single-column mobile stack; minimal decoration.
 */
export function FdfOfferCompare({
  block,
  locale = "en",
}: {
  block: ComparisonBlock;
  locale?: LandingThemeLocale;
}) {
  const { columns, rows } = block;
  if (columns.length === 0) return null;

  return (
    <div className={fdfContainer}>
      <div className="max-w-2xl">
        {block.heading ? (
          <h2
            className="break-words font-display font-bold tracking-tight text-[var(--lp-text)]"
            style={{ fontSize: "var(--lp-text-2xl)", lineHeight: 1.2 }}
          >
            {block.heading}
          </h2>
        ) : null}
        <p className="mt-2 text-sm text-[var(--lp-muted)]">
          {block.subheading?.trim() ||
            (locale === "bn" ? "আপনার বান্ডেল বনাম আলাদা কেনাকাটা" : "Your bundle vs buying separately")}
        </p>
      </div>

      <div className="mt-8 hidden overflow-x-auto sm:block">
        <div className="min-w-[36rem] overflow-hidden rounded-[var(--lp-radius-lg)] border border-[var(--lp-border)] bg-[var(--lp-surface)] shadow-sm lg:min-w-0">
          <table className="w-full min-w-0 border-collapse text-left">
            <thead>
              <tr className="border-b border-[var(--lp-border)] bg-[var(--lp-surface-alt)]">
                <th
                  scope="col"
                  className="p-4 text-xs font-semibold uppercase tracking-wide text-[var(--lp-muted)] sm:p-5"
                >
                  {block.criteriaColumnLabel?.trim() ||
                    (locale === "bn" ? "ক্রাইটেরিয়া" : "Criteria")}
                </th>
                {columns.map((col, i) => (
                  <th
                    key={i}
                    scope="col"
                    className={
                      col.isUs
                        ? "border-l-2 border-l-[var(--lp-accent)] p-4 text-center text-sm font-semibold text-[var(--lp-text)] sm:p-5"
                        : "p-4 text-center text-sm font-medium text-[var(--lp-muted)] sm:p-5"
                    }
                  >
                    {col.label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((row, ri) => (
                <tr key={ri} className={ri < rows.length - 1 ? "border-b border-[var(--lp-border)]" : undefined}>
                  <th
                    scope="row"
                    className="p-4 text-left text-sm font-medium text-[var(--lp-text)] sm:p-5"
                  >
                    {row.feature}
                  </th>
                  {columns.map((col, ci) => (
                    <td
                      key={ci}
                      className={
                        col.isUs
                          ? "border-l-2 border-l-[var(--lp-accent)]/80 bg-[var(--lp-surface-alt)]/60 p-4 text-center sm:p-5"
                          : "p-4 text-center sm:p-5"
                      }
                    >
                      <CheckCell on={row.values[ci] === true} emphasize={col.isUs === true} />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="mt-6 space-y-4 sm:hidden">
        {rows.map((row, ri) => (
          <div
            key={ri}
            className="rounded-[var(--lp-radius-lg)] border border-[var(--lp-border)] bg-[var(--lp-surface)] p-4 shadow-sm"
          >
            <p className="mb-3 text-sm font-semibold text-[var(--lp-text)]">{row.feature}</p>
            <dl className="space-y-1">
              {columns.map((col, ci) => (
                <div
                  key={ci}
                  className={`flex min-h-[48px] items-center justify-between gap-3 rounded-[var(--lp-radius-sm)] px-2 py-2 ${
                    col.isUs ? "bg-[var(--lp-surface-alt)]" : ""
                  }`}
                >
                  <dt className="min-w-0 shrink text-xs font-medium leading-snug text-[var(--lp-muted)]">
                    {col.label}
                  </dt>
                  <dd className="flex shrink-0 items-center justify-center">
                    <CheckCell on={row.values[ci] === true} emphasize={col.isUs === true} />
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        ))}
      </div>
    </div>
  );
}

function CheckCell({ on, emphasize }: { on: boolean; emphasize: boolean }) {
  if (on) {
    return (
      <span
        aria-label="Included"
        className={
          emphasize
            ? "inline-flex h-9 w-9 items-center justify-center rounded-full bg-[var(--lp-primary)] text-[var(--lp-primary-ink)] sm:h-8 sm:w-8"
            : "inline-flex h-9 w-9 items-center justify-center rounded-full border border-[var(--lp-border)] bg-[var(--lp-surface)] text-[var(--lp-primary)] sm:h-8 sm:w-8"
        }
      >
        <Check className="h-4 w-4 sm:h-3.5 sm:w-3.5" strokeWidth={2.5} />
      </span>
    );
  }
  return (
    <span
      aria-label="Not included"
      className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[var(--lp-border)] text-[var(--lp-muted)] sm:h-8 sm:w-8"
    >
      <X className="h-4 w-4 sm:h-3.5 sm:w-3.5" strokeWidth={2} />
    </span>
  );
}
