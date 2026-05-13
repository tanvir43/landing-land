"use client";

import type { LandingBlock } from "@/lib/landing-blocks";
import { fdfContainer } from "./fdf-layout";

type UseCasesBlock = Extract<LandingBlock, { type: "usecases" }>;

/**
 * Quantity ladder — numbered steps without loud fills or drop shadows.
 */
export function FdfOfferLadder({ block }: { block: UseCasesBlock }) {
  return (
    <div className={fdfContainer}>
      {block.heading ? (
        <h2
          className="max-w-2xl break-words font-display font-bold tracking-tight text-[var(--lp-text)]"
          style={{ fontSize: "var(--lp-text-2xl)", lineHeight: 1.2 }}
        >
          {block.heading}
        </h2>
      ) : null}

      <ol className="relative mt-8 max-w-3xl list-none space-y-0 p-0">
        <span
          className="absolute left-[13px] top-3 hidden h-[calc(100%-28px)] w-px bg-[var(--lp-border)] sm:block"
          aria-hidden
        />
        {block.items.map((item, i) => (
          <li key={i} className="relative pb-8 sm:pb-10">
            <div className="flex gap-4 sm:gap-5">
              <div className="relative z-[1] flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[var(--lp-primary)] bg-[var(--lp-surface)] text-xs font-semibold text-[var(--lp-primary)]">
                {i + 1}
              </div>
              <div className="min-w-0 flex-1 rounded-[var(--lp-radius-lg)] border border-[var(--lp-border)] bg-[var(--lp-surface)] px-4 py-4 shadow-sm sm:px-5 sm:py-4">
                <h3 className="font-display text-base font-semibold text-[var(--lp-text)]">{item.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-[var(--lp-muted)]">{item.body}</p>
              </div>
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}
