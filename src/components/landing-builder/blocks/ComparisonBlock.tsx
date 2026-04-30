import type { LandingBlock } from "@/lib/landing-blocks";
import { Check, X } from "lucide-react";

/**
 * Us-vs-them checkmark matrix. Columns are labeled (typically one
 * flagged `isUs: true` for the brand column and one or more generic
 * competitor columns) and each row lists a feature plus one boolean
 * per column.
 *
 * The `isUs` column gets a primary-tinted background treatment across
 * the full row so the brand's win stands out at a glance. Renders two
 * layouts: a proper `<table>` on sm+ screens, and a stacked card view
 * on very narrow viewports where horizontal scrolling would feel
 * awkward.
 */
export function ComparisonBlock({
  block,
}: {
  block: Extract<LandingBlock, { type: "comparison" }>;
}) {
  const { columns, rows } = block;
  if (columns.length === 0) return null;

  return (
    <section
      className="mx-auto max-w-5xl px-4"
      style={{ paddingTop: "var(--lp-section-y)", paddingBottom: "var(--lp-section-y)" }}
    >
      {block.heading ? (
        <h2
          className="mb-10 text-center font-bold text-[var(--lp-text)]"
          style={{ fontSize: "var(--lp-text-3xl)" }}
        >
          {block.heading}
        </h2>
      ) : null}

      <div
        className="hidden overflow-hidden rounded-[var(--lp-radius-xl)] border border-[var(--lp-border)] bg-[var(--lp-surface)] sm:block"
        style={{ boxShadow: "var(--lp-shadow-md)" }}
      >
        <table className="w-full border-collapse text-left">
          <thead>
            <tr className="border-b border-[var(--lp-border)]">
              <th
                scope="col"
                className="p-5 font-semibold uppercase tracking-wide text-[var(--lp-muted)]"
                style={{ fontSize: "var(--lp-text-xs)" }}
              >
                Feature
              </th>
              {columns.map((col, i) => (
                <th
                  key={i}
                  scope="col"
                  className={
                    col.isUs
                      ? "bg-[var(--lp-primary-50)] p-5 text-center font-bold text-[var(--lp-primary-700)]"
                      : "p-5 text-center font-semibold text-[var(--lp-text)]"
                  }
                  style={{ fontSize: "var(--lp-text-base)" }}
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
                className={
                  ri < rows.length - 1 ? "border-b border-[var(--lp-border)]" : undefined
                }
              >
                <th
                  scope="row"
                  className="p-5 font-medium text-[var(--lp-text)]"
                  style={{ fontSize: "var(--lp-text-base)" }}
                >
                  {row.feature}
                </th>
                {columns.map((col, ci) => (
                  <td
                    key={ci}
                    className={
                      col.isUs ? "bg-[var(--lp-primary-50)] p-5 text-center" : "p-5 text-center"
                    }
                  >
                    <CheckMark on={row.values[ci] === true} emphasize={col.isUs === true} />
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="space-y-4 sm:hidden">
        {rows.map((row, ri) => (
          <div
            key={ri}
            className="rounded-[var(--lp-radius-lg)] border border-[var(--lp-border)] bg-[var(--lp-surface)] p-4"
            style={{ boxShadow: "var(--lp-shadow-sm)" }}
          >
            <p
              className="mb-3 break-words font-semibold text-[var(--lp-text)]"
              style={{ fontSize: "var(--lp-text-base)" }}
            >
              {row.feature}
            </p>
            <dl className="space-y-2">
              {columns.map((col, ci) => (
                <div
                  key={ci}
                  className={
                    col.isUs
                      ? "flex items-center justify-between rounded-[var(--lp-radius-sm)] bg-[var(--lp-primary-50)] px-3 py-2"
                      : "flex items-center justify-between px-3 py-2"
                  }
                >
                  <dt
                    className={
                      col.isUs
                        ? "min-w-0 shrink font-bold text-[var(--lp-primary-700)]"
                        : "min-w-0 shrink font-medium text-[var(--lp-muted)]"
                    }
                    style={{ fontSize: "var(--lp-text-sm)" }}
                  >
                    {col.label}
                  </dt>
                  <dd>
                    <CheckMark on={row.values[ci] === true} emphasize={col.isUs === true} />
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        ))}
      </div>
    </section>
  );
}

function CheckMark({ on, emphasize }: { on: boolean; emphasize: boolean }) {
  if (on) {
    return (
      <span
        aria-label="Included"
        className={
          emphasize
            ? "inline-flex h-7 w-7 items-center justify-center rounded-full bg-[var(--lp-primary)] text-[var(--lp-primary-ink)]"
            : "inline-flex h-7 w-7 items-center justify-center rounded-full bg-[var(--lp-primary-100)] text-[var(--lp-primary-700)]"
        }
      >
        <Check className="h-4 w-4" strokeWidth={3} />
      </span>
    );
  }
  return (
    <span
      aria-label="Not included"
      className="inline-flex h-7 w-7 items-center justify-center rounded-full border border-[var(--lp-border)] text-[var(--lp-muted)]"
    >
      <X className="h-4 w-4" strokeWidth={2.5} />
    </span>
  );
}
