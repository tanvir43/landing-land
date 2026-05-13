"use client";

import type { LandingBlock } from "@/lib/landing-blocks";
import { LandingMediaSlot } from "@/components/landing-builder/LandingMediaSlot";

type MetricsBlock = Extract<LandingBlock, { type: "metrics" }>;
type LogoStripBlock = Extract<LandingBlock, { type: "logo-strip" }>;

/**
 * Single-row trust band — pills or monochrome logo strip, not a centered stat grid.
 */
export function MfcTrustRail({ block }: { block: MetricsBlock | LogoStripBlock }) {
  if (block.type === "metrics") {
    return (
      <div className="mx-auto min-w-0 max-w-6xl px-3 sm:px-6">
        {block.heading ? (
          <p
            className="mb-3 font-display text-[10px] font-semibold uppercase tracking-[0.26em] text-[var(--lp-muted)]"
            style={{ fontSize: "var(--lp-text-xs)" }}
          >
            {block.heading}
          </p>
        ) : null}
        <div className="flex min-w-0 gap-2 overflow-x-auto pb-1 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {block.items.map((item, i) => (
            <div
              key={i}
              className="flex min-w-[9.5rem] shrink-0 flex-col rounded-full border border-[var(--lp-border)] bg-[var(--lp-surface)] px-4 py-2.5 shadow-sm"
            >
              <div className="flex flex-wrap items-baseline gap-x-1 tabular-nums">
                <span className="font-display text-lg font-bold text-[var(--lp-text)]">{item.value}</span>
                {item.suffix ? (
                  <span className="text-xs font-semibold text-[var(--lp-muted)]">{item.suffix}</span>
                ) : null}
              </div>
              <p className="mt-0.5 truncate text-[11px] font-medium text-[var(--lp-muted)]">{item.label}</p>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto min-w-0 max-w-6xl px-3 sm:px-6">
      {block.heading ? (
        <p
          className="mb-3 font-display text-[10px] font-semibold uppercase tracking-[0.26em] text-[var(--lp-muted)]"
          style={{ fontSize: "var(--lp-text-xs)" }}
        >
          {block.heading}
        </p>
      ) : null}
      <div className="flex min-w-0 items-center gap-6 overflow-x-auto pb-1 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {block.items.map((item, i) => {
          const hasLogo = Boolean(item.imageUrl?.trim());
          const inner = (
            <div className="flex flex-col items-center gap-1.5">
              <LandingMediaSlot
                slot="trust.logo"
                src={item.imageUrl?.trim() || null}
                alt={item.name}
                loading="lazy"
                className={`opacity-65 grayscale transition-[opacity,filter] duration-200 hover:opacity-100 hover:grayscale-0 ${hasLogo ? "" : "opacity-90"}`}
              />
              {!hasLogo ? (
                <span className="max-w-[120px] text-center text-[11px] font-semibold tracking-wide text-[var(--lp-muted)]">
                  {item.name}
                </span>
              ) : null}
            </div>
          );
          return (
            <div key={i} className="shrink-0">
              {item.href ? (
                <a href={item.href} target="_blank" rel="noopener noreferrer" className="inline-flex">
                  {inner}
                </a>
              ) : (
                inner
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
