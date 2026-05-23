"use client";

import type { LandingBlock, LandingThemeLocale } from "@/lib/landing-blocks";
import { csfChapter } from "./csf-layout";
import { csfChapterLabel } from "./csf-utils";

type Block = Extract<LandingBlock, { type: "metrics" }>;

/**
 * Urgency layer — tasteful scarcity (no countdown spam).
 */
export function CsfUrgencyLayer({ block, locale }: { block: Block; locale: LandingThemeLocale }) {
  return (
    <div className="text-center">
      <p className={csfChapter}>{csfChapterLabel(locale, 8)}</p>
      <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-3 sm:gap-8">
        {block.items.map((item, i) => (
          <div
            key={i}
            className={
              i > 0
                ? "border-t border-[var(--lp-border)]/80 pt-6 sm:border-l sm:border-t-0 sm:pl-8 sm:pt-0"
                : ""
            }
          >
            <p className="font-display text-2xl font-semibold tabular-nums tracking-tight text-[var(--lp-text)] sm:text-3xl">
              {item.value}
              {item.suffix ? (
                <span className="ml-1 text-sm font-medium text-[var(--lp-muted)]">{item.suffix}</span>
              ) : null}
            </p>
            <p className="mt-2 text-sm text-[var(--lp-muted)]">{item.label}</p>
          </div>
        ))}
      </div>
      <p className="mx-auto mt-8 max-w-md text-xs text-[var(--lp-muted)]">
        {locale === "bn"
          ? "স্টক বা ডেলিভারি স্লট শেষ হতে পারে — আগে মেসেজ করলে কনফার্ম করা সহজ।"
          : "Stock or delivery slots may run out — message us first if you want to confirm."}
      </p>
    </div>
  );
}
