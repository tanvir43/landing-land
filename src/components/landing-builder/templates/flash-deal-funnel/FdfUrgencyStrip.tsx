"use client";

import type { LandingBlock } from "@/lib/landing-blocks";
import { fdfContainer } from "./fdf-layout";

type MetricsBlock = Extract<LandingBlock, { type: "metrics" }>;

/**
 * Controlled urgency band — neutral surface, typography carries momentum (no full-bleed accent flood).
 */
export function FdfUrgencyStrip({ block }: { block: MetricsBlock }) {
  return (
    <div className="w-full min-w-0 border-y border-[var(--lp-border)] bg-[var(--lp-surface-alt)] py-4 sm:py-5">
      <div className={fdfContainer}>
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-3 sm:gap-6">
          {block.items.map((item, i) => (
            <div
              key={i}
              className={
                i > 0 ? "border-t border-[var(--lp-border)] pt-5 sm:border-l sm:border-t-0 sm:pl-6 sm:pt-0" : ""
              }
            >
              <div className="flex flex-wrap items-baseline gap-x-1.5 gap-y-0">
                <span
                  className="font-display text-lg font-semibold tabular-nums tracking-tight text-[var(--lp-text)] sm:text-xl"
                  style={{ fontVariantNumeric: "tabular-nums" }}
                >
                  {item.value}
                </span>
                {item.suffix ? (
                  <span className="text-xs font-medium text-[var(--lp-muted)]">{item.suffix}</span>
                ) : null}
              </div>
              <p className="mt-1 text-xs font-medium leading-snug text-[var(--lp-muted)]">{item.label}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
