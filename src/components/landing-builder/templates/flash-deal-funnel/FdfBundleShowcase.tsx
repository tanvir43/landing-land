"use client";

import type { LandingBlock, LandingThemeLocale } from "@/lib/landing-blocks";
import { LandingMediaSlot } from "@/components/landing-builder/LandingMediaSlot";
import { fdfBundleCardW, fdfContainer } from "./fdf-layout";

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
 * Bundle rail — consistent cards, snap on small screens, width clamped to viewport (no horizontal page overflow).
 */
export function FdfBundleShowcase({
  block,
  locale = "en",
}: {
  block: PackageGridBlock;
  locale?: LandingThemeLocale;
}) {
  return (
    <div className="w-full min-w-0 overflow-x-hidden">
      <div className={fdfContainer}>
        {block.heading ? (
          <h2
            className="break-words font-display font-bold tracking-tight text-[var(--lp-text)]"
            style={{ fontSize: "var(--lp-text-2xl)", lineHeight: 1.2 }}
          >
            {block.heading}
          </h2>
        ) : (
          <span className="sr-only">Bundles</span>
        )}
        <p className="mt-2 max-w-xl text-sm text-[var(--lp-muted)]">
          {block.subheading?.trim() ||
            (locale === "bn" ? "স্ক্রল করে আরও প্যাক দেখুন" : "Scroll for more picks")}
        </p>

        <div className="mt-6 flex min-w-0 w-full snap-x snap-mandatory gap-3 overflow-x-auto overscroll-x-contain pb-2 pt-0.5 [-webkit-overflow-scrolling:touch] sm:gap-4 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {block.items.map((item, i) => {
            const { price, detail } = firstBodyLines(item.body);
            return (
              <article
                key={i}
                className={`snap-start shrink-0 ${fdfBundleCardW} rounded-[var(--lp-radius-lg)] border border-[var(--lp-border)] bg-[var(--lp-surface)] p-3 shadow-sm sm:w-[15.5rem]`}
              >
                <LandingMediaSlot
                  slot="commerce.packageCard"
                  src={item.imageUrl?.trim() || null}
                  alt=""
                  loading="lazy"
                  className="w-full"
                  objectFit={item.imageObjectFit}
                  objectPosition={item.imageObjectPosition}
                />
                <h3 className="mt-2 line-clamp-3 break-words font-display text-sm font-semibold leading-snug text-[var(--lp-text)] sm:text-base">
                  {item.title}
                </h3>
                <div className="mt-3 space-y-1 px-0.5">
                  {price ? (
                    <p className="tabular-nums text-base font-semibold text-[var(--lp-text)]">{price}</p>
                  ) : null}
                  {detail ? <p className="line-clamp-2 text-xs leading-relaxed text-[var(--lp-muted)]">{detail}</p> : null}
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </div>
  );
}
