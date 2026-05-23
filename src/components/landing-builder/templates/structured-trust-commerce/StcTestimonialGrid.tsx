"use client";

import type { LandingBlock, LandingThemeLocale } from "@/lib/landing-blocks";
import { LandingMediaSlot } from "@/components/landing-builder/LandingMediaSlot";
import { stcGutter, stcMax } from "./stc-layout";
import { StcSectionShell } from "./StcSectionShell";
import { stcCommercialIndex, stcPreferCompactLayout } from "./stc-utils";

type Block = Extract<LandingBlock, { type: "testimonials" }>;

function ratingStars(rating: number): string {
  const n = Math.min(5, Math.max(0, Math.round(rating)));
  return "★".repeat(n) + "☆".repeat(5 - n);
}

/**
 * Testimonials — full-width quote cards; 2-col when container ≥768px (not viewport).
 */
export function StcTestimonialGrid({
  block,
  locale,
  previewViewport,
}: {
  block: Block;
  locale: LandingThemeLocale;
  previewViewport?: "mobile" | "desktop";
}) {
  const leading = locale === "bn" ? "var(--lp-leading-bn)" : "var(--lp-leading-en)";
  const items = block.items;
  const compact = stcPreferCompactLayout(previewViewport);
  if (!items.length) return null;

  const voicesLabel = locale === "bn" ? "কণ্ঠ" : "Voices";

  /** @container + compact flag: editor mobile frame stays single-column. */
  const listClass = compact
    ? "mt-8 flex w-full min-w-0 list-none flex-col gap-4 p-0 sm:mt-10"
    : "mt-8 flex w-full min-w-0 list-none flex-col gap-4 p-0 sm:mt-10 @md:grid @md:grid-cols-2 @md:gap-6";

  return (
    <StcSectionShell tone="canvas">
      <div className={`${stcMax} ${stcGutter} @container`}>
        <div className="flex flex-col gap-3 md:flex-row md:flex-wrap md:items-end md:justify-between md:gap-4">
          <div className="min-w-0">
            <p className="font-display text-[11px] font-medium uppercase tracking-[0.18em] text-[var(--lp-accent)]">
              <span className="text-[var(--lp-muted)]">{stcCommercialIndex(locale, 1)}</span>
              <span className="mx-2 text-[var(--lp-border)]" aria-hidden>
                /
              </span>
              {voicesLabel}
            </p>
            {block.heading ? (
              <h2
                className="mt-3 max-w-2xl font-display text-2xl font-semibold tracking-tight text-[var(--lp-text)] sm:text-3xl"
                style={{ lineHeight: locale === "bn" ? 1.22 : 1.12 }}
              >
                {block.heading}
              </h2>
            ) : null}
          </div>
          {block.asideCaption ? (
            <p className="font-display text-[11px] font-medium uppercase tracking-[0.18em] text-[var(--lp-accent)] md:pb-1">
              {block.asideCaption}
            </p>
          ) : null}
        </div>

        <ul className={listClass}>
          {items.map((t, i) => {
            const img = t.imageUrl?.trim();
            return (
              <li key={i} className="min-w-0 w-full">
                <figure className="flex h-full w-full min-w-0 flex-col rounded-[var(--lp-radius-lg)] border border-[var(--lp-border)] bg-[var(--lp-surface)] p-5 sm:p-6">
                  <blockquote className="min-w-0 flex-1">
                    <p
                      className="font-display text-[2.25rem] leading-none text-[var(--lp-accent)]/35"
                      aria-hidden
                    >
                      “
                    </p>
                    <p
                      className="-mt-3 text-[var(--lp-text)] text-pretty [overflow-wrap:normal] [word-break:normal] hyphens-none"
                      style={{
                        fontSize: locale === "bn" ? "var(--lp-text-base)" : "var(--lp-text-lg)",
                        lineHeight: leading,
                      }}
                    >
                      {t.body}
                    </p>
                  </blockquote>

                  {img ? (
                    <div className="mt-4 max-w-[10rem] overflow-hidden rounded-[var(--lp-radius-md)] border border-[var(--lp-border)]/80">
                      <LandingMediaSlot
                        slot="commerce.socialProof"
                        src={img}
                        alt=""
                        className="w-full"
                      />
                    </div>
                  ) : null}

                  <figcaption className="mt-5 flex flex-col gap-2 border-t border-[var(--lp-border)]/70 pt-4 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between sm:gap-x-3">
                    <cite className="not-italic">
                      <span className="font-display text-sm font-semibold text-[var(--lp-text)]">
                        {t.name}
                      </span>
                    </cite>
                    {typeof t.rating === "number" && t.rating > 0 ? (
                      <span
                        className="text-xs tracking-wide text-[var(--lp-accent)]"
                        aria-label={
                          locale === "bn" ? `${t.rating} এর মধ্যে ৫` : `${t.rating} out of 5`
                        }
                      >
                        <span aria-hidden>{ratingStars(t.rating)}</span>
                      </span>
                    ) : null}
                  </figcaption>
                </figure>
              </li>
            );
          })}
        </ul>
      </div>
    </StcSectionShell>
  );
}
