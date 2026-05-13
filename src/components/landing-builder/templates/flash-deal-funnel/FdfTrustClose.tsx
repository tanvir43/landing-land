"use client";

import type { LandingBlock } from "@/lib/landing-blocks";
import { fdfContainer } from "./fdf-layout";

type MetricsBlock = Extract<LandingBlock, { type: "metrics" }>;

/**
 * Pre-checkout reassurance — light tiles, typographic hierarchy only.
 */
export function FdfTrustClose({ block }: { block: MetricsBlock }) {
  return (
    <div className={fdfContainer}>
      {block.heading ? (
        <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[var(--lp-muted)]">{block.heading}</p>
      ) : null}
      <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3 sm:gap-4">
        {block.items.map((item, i) => (
          <div
            key={i}
            className="flex min-w-0 items-start gap-3 rounded-[var(--lp-radius-md)] border border-[var(--lp-border)] bg-[var(--lp-surface)] px-4 py-3.5 shadow-sm"
          >
            <span
              className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[var(--lp-border)] text-xs font-semibold text-[var(--lp-primary)]"
              aria-hidden
            >
              ✓
            </span>
            <div className="min-w-0">
              <div className="flex flex-wrap items-baseline gap-x-1 tabular-nums">
                <span className="text-base font-semibold text-[var(--lp-text)]">{item.value}</span>
                {item.suffix ? <span className="text-xs text-[var(--lp-muted)]">{item.suffix}</span> : null}
              </div>
              <p className="mt-0.5 text-xs text-[var(--lp-muted)]">{item.label}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
