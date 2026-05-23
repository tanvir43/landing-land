"use client";

import type { LandingBlock, LandingThemeLocale } from "@/lib/landing-blocks";
import { Check } from "lucide-react";
import { OptimizedImage } from "@/components/landing-builder/OptimizedImage";
import { stcFrame, stcGutter, stcMax } from "./stc-layout";
import { StcSectionShell } from "./StcSectionShell";
import { stcPreferCompactLayout } from "./stc-utils";

type Block = Extract<LandingBlock, { type: "logo-strip" }>;

/**
 * Credentials — guarantee grid with check marks.
 * Mobile / compact: stacked cards. md+: 2-col. xl+: 4-col row (never at 768px editor width).
 */
export function StcCredentialsFrame({
  block,
  locale,
  previewViewport,
}: {
  block: Block;
  locale: LandingThemeLocale;
  previewViewport?: "mobile" | "desktop";
}) {
  const items = block.items;
  const leading = locale === "bn" ? "var(--lp-leading-bn)" : "var(--lp-leading-en)";
  const compact = stcPreferCompactLayout(previewViewport);

  if (!items.length) return null;

  const gridClass = compact
    ? "grid grid-cols-1 gap-3"
    : "grid grid-cols-1 gap-3 md:grid-cols-2 md:gap-0 md:divide-x md:divide-y md:divide-[var(--lp-border)]/70 xl:grid-cols-4 xl:divide-y-0";

  const cellClass = compact
    ? "flex min-w-0 items-start gap-3 rounded-[var(--lp-radius-md)] border border-[var(--lp-border)]/70 bg-[var(--lp-highlight,var(--lp-bg))] px-4 py-4"
    : "flex min-w-0 items-start gap-3 rounded-[var(--lp-radius-md)] border border-[var(--lp-border)]/70 bg-[var(--lp-highlight,var(--lp-bg))] px-4 py-4 md:rounded-none md:border-0 md:bg-transparent md:px-5 md:py-6 xl:border-r xl:border-[var(--lp-border)]/60 xl:last:border-r-0";

  return (
    <StcSectionShell tone="canvas">
      <div className={`${stcMax} ${stcGutter}`}>
        <div className="mx-auto max-w-3xl text-center">
          {block.heading ? (
            <h2
              className="font-display text-2xl font-semibold tracking-tight text-[var(--lp-text)] sm:text-3xl"
              style={{ lineHeight: locale === "bn" ? 1.25 : 1.15 }}
            >
              {block.heading}
            </h2>
          ) : null}
        </div>

        <div className="mt-8 sm:mt-10">
          <div
            className={`${stcFrame} border-[var(--lp-border)] bg-[var(--lp-surface)] p-4  md:p-0`}
          >
            <div className={gridClass}>
              {items.map((it, i) => {
                const img = it.imageUrl?.trim();
                return (
                  <div key={i} className={cellClass}>
                    <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-[var(--lp-accent)]/40 bg-[var(--lp-surface)] text-[var(--lp-accent)]">
                      <Check className="h-3.5 w-3.5" strokeWidth={2.5} aria-hidden />
                    </span>
                    <div className="min-w-0 flex-1">
                      {img ? (
                        <div className="mb-2 flex h-8 max-w-full items-center">
                          <OptimizedImage
                            src={img}
                            alt={it.name}
                            width={96}
                            height={32}
                            sizes="96px"
                            className="max-h-8 w-auto max-w-full object-contain"
                          />
                        </div>
                      ) : null}
                      <p
                        className="text-pretty font-medium break-words text-[var(--lp-text)]"
                        style={{ fontSize: "var(--lp-text-sm)", lineHeight: leading }}
                      >
                        {it.name}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </StcSectionShell>
  );
}
