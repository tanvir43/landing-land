"use client";

import type { LandingBlock, LandingThemeLocale } from "@/lib/landing-blocks";
import { LandingMediaSlot } from "@/components/landing-builder/LandingMediaSlot";
import { fdfContainer } from "./fdf-layout";

type TestimonialsBlock = Extract<LandingBlock, { type: "testimonials" }>;

function Stars({ n }: { n: number }) {
  const capped = Math.min(5, Math.max(0, Math.round(n)));
  return (
    <span className="text-xs font-medium tabular-nums text-[var(--lp-muted)]">
      {capped}/5
    </span>
  );
}

/**
 * Social proof — calm grid, one subtle emphasis (middle card) without loud shadows.
 */
export function FdfSocialProof({
  block,
  locale = "en",
}: {
  block: TestimonialsBlock;
  locale?: LandingThemeLocale;
}) {
  return (
    <div className={fdfContainer}>
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between sm:gap-6">
        {block.heading ? (
          <h2
            className="max-w-2xl break-words font-display font-bold tracking-tight text-[var(--lp-text)]"
            style={{ fontSize: "var(--lp-text-2xl)", lineHeight: 1.2 }}
          >
            {block.heading}
          </h2>
        ) : null}
        <p className="shrink-0 text-[10px] font-semibold uppercase tracking-[0.16em] text-[var(--lp-muted)]">
          {block.asideCaption?.trim() ||
            (locale === "bn" ? "ভেরিফায়েড ক্রেতা" : "Verified buyers")}
        </p>
      </div>

      <ul className="mt-8 grid list-none grid-cols-1 gap-4 p-0 sm:grid-cols-3 sm:gap-5">
        {block.items.map((item, i) => {
          const img = item.imageUrl?.trim();
          return (
            <li
              key={i}
              className={`flex min-h-0 min-w-0 flex-col rounded-[var(--lp-radius-lg)] border bg-[var(--lp-surface)] p-4 shadow-sm sm:p-5 ${
                i === 1
                  ? "border-[var(--lp-accent)]/40 ring-1 ring-[var(--lp-accent)]/20"
                  : "border-[var(--lp-border)]"
              }`}
            >
              {img ? (
                <>
                  <LandingMediaSlot slot="commerce.socialProof" src={img} alt="" className="w-full" />
                  {item.name.trim() ? (
                    <p className="mt-3 text-xs font-medium text-[var(--lp-muted)]">{item.name}</p>
                  ) : null}
                </>
              ) : (
                <>
                  <LandingMediaSlot slot="commerce.socialProof" src={null} alt="" className="mb-3 w-full" />
                  {typeof item.rating === "number" ? (
                    <div className="mb-2">
                      <Stars n={item.rating} />
                    </div>
                  ) : null}
                  <p className="break-words text-sm leading-relaxed text-[var(--lp-text)]">{item.body}</p>
                  <p className="mt-4 text-xs font-medium text-[var(--lp-muted)]">{item.name}</p>
                </>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
