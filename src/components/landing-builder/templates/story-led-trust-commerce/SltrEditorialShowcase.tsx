"use client";

import type { LandingBlock, LandingThemeLocale } from "@/lib/landing-blocks";
import { LandingMediaSlot } from "@/components/landing-builder/LandingMediaSlot";
import { SltrSectionShell } from "./SltrSectionShell";

type Block = Extract<LandingBlock, { type: "package-grid" }>;

function slotForIndex(i: number): "sltr.showcase.panorama" | "commerce.packageCard" {
  return i % 2 === 0 ? "sltr.showcase.panorama" : "commerce.packageCard";
}

/**
 * Product showcase — staggered editorial frames; avoids equal-height card grids.
 */
export function SltrEditorialShowcase({
  block,
  locale,
}: {
  block: Block;
  locale: LandingThemeLocale;
}) {
  const items = block.items;
  const leading = locale === "bn" ? "var(--lp-leading-bn)" : "var(--lp-leading-en)";

  return (
    <SltrSectionShell tone="paper">
      <div className="md:flex md:flex-wrap md:items-end md:justify-between md:gap-6">
        {block.heading ? (
          <h2
            className="max-w-xl font-display text-2xl font-semibold tracking-tight text-[var(--lp-text)] sm:text-3xl"
            style={{ lineHeight: locale === "bn" ? 1.2 : 1.1 }}
          >
            {block.heading}
          </h2>
        ) : null}
        {block.subheading ? (
          <p
            className="mt-3 max-w-md text-[var(--lp-muted)] md:mt-0 md:text-right"
            style={{ fontSize: "var(--lp-text-sm)", lineHeight: leading }}
          >
            {block.subheading}
          </p>
        ) : null}
      </div>

      <div className="mt-12 space-y-14 sm:mt-14 sm:space-y-16 md:space-y-20">
        {items.map((item, i) => {
          const img = item.imageUrl?.trim();
          const isWide = i % 2 === 0;
          const reverse = i % 2 === 1;
          return (
            <article key={i} className="grid gap-6 md:grid-cols-12 md:items-center md:gap-10">
              <div
                className={
                  reverse
                    ? `min-w-0 md:col-span-7 md:col-start-6 ${isWide ? "" : "md:translate-y-3"}`
                    : `min-w-0 md:col-span-7 md:col-start-1 ${isWide ? "" : "md:translate-y-3"}`
                }
              >
                <LandingMediaSlot
                  slot={slotForIndex(i)}
                  src={img || null}
                  alt=""
                  className="w-full"
                  objectFit={item.imageObjectFit}
                  objectPosition={item.imageObjectPosition}
                />
              </div>
              <div
                className={
                  reverse
                    ? "flex min-w-0 flex-col justify-center md:col-span-5 md:col-start-1 md:row-start-1 md:-translate-y-1"
                    : "flex min-w-0 flex-col justify-center md:col-span-5 md:col-start-8"
                }
              >
                <h3 className="font-display text-xl font-semibold text-[var(--lp-text)] sm:text-2xl">
                  {item.title}
                </h3>
                <p
                  className="mt-3 max-w-prose whitespace-pre-line text-[var(--lp-muted)]"
                  style={{ fontSize: "var(--lp-text-base)", lineHeight: leading }}
                >
                  {item.body}
                </p>
              </div>
            </article>
          );
        })}
      </div>
    </SltrSectionShell>
  );
}
