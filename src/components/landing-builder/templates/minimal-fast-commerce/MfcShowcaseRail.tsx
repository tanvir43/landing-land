"use client";

import type { LandingBlock } from "@/lib/landing-blocks";

type PackageGridBlock = Extract<LandingBlock, { type: "package-grid" }>;

function isPriceLine(line: string): boolean {
  return /[৳$€£]/.test(line) || /^\s*৳/.test(line);
}

function firstBodyLines(body: string): { price: string | null; detail: string | null } {
  const lines = body.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
  const priceLine = lines.find(isPriceLine) ?? null;
  const detailLine = lines.find((l) => !isPriceLine(l)) ?? null;
  return { price: priceLine, detail: detailLine };
}

/**
 * Horizontal snap rail — shelf scan, not a centered card grid.
 */
export function MfcShowcaseRail({ block }: { block: PackageGridBlock }) {
  return (
    <div className="w-full min-w-0 max-w-full">
      <div className="mx-auto flex max-w-6xl min-w-0 items-end justify-between gap-4 px-3 sm:px-6">
        {block.heading ? (
          <h2
            className="min-w-0 flex-1 break-words font-display font-bold tracking-tight text-[var(--lp-text)]"
            style={{ fontSize: "var(--lp-text-xl)" }}
          >
            {block.heading}
          </h2>
        ) : (
          <span className="sr-only">Products</span>
        )}
      </div>
      <div className="mt-4 flex min-w-0 w-full max-w-full snap-x snap-mandatory gap-3 overflow-x-auto overscroll-x-contain px-3 pb-2 touch-pan-x [-webkit-overflow-scrolling:touch] sm:gap-4 sm:px-6 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {block.items.map((item, i) => {
          const { price, detail } = firstBodyLines(item.body);
          return (
            <article
              key={i}
              className={`snap-start shrink-0 ${i % 2 === 1 ? "md:translate-y-3" : ""} w-[min(17.5rem,85%)] rounded-[var(--lp-radius-lg)] border border-[var(--lp-border)] bg-[var(--lp-surface)] p-3 shadow-sm sm:w-[15.5rem]`}
            >
              <div className="flex aspect-[4/5] flex-col justify-end rounded-[var(--lp-radius-md)] bg-[var(--lp-surface-alt)] p-3">
                {item.icon ? (
                  <span className="text-2xl leading-none" aria-hidden>
                    {item.icon}
                  </span>
                ) : (
                  <span className="font-display text-[10px] font-semibold uppercase tracking-widest text-[var(--lp-muted)]">
                    SKU
                  </span>
                )}
                <h3
                  className="mt-3 line-clamp-2 break-words font-display text-sm font-semibold leading-snug text-[var(--lp-text)] sm:text-base"
                >
                  {item.title}
                </h3>
              </div>
              <div className="mt-2 min-h-[2.75rem] space-y-0.5 px-0.5">
                {price ? (
                  <p className="tabular-nums font-display text-base font-bold text-[var(--lp-primary)]">{price}</p>
                ) : null}
                {detail ? (
                  <p className="line-clamp-2 text-xs leading-relaxed text-[var(--lp-muted)]">{detail}</p>
                ) : null}
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
