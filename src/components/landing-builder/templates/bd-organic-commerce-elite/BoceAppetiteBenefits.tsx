"use client";

import { motion, useReducedMotion } from "framer-motion";
import { Sparkles, Leaf, ArrowUpRight } from "lucide-react";
import type { LandingBlock, LandingThemeLocale } from "@/lib/landing-blocks";
import { BoceSectionShell } from "./BoceSectionShell";
import { boceChapter, boceH2, boceH3, boceLeafCard, bocePackCopy } from "./boce-layout";
import { boceAnimateEntrance, boceLeadingVar, boceSectionEyebrow } from "./boce-utils";

type Block = Extract<LandingBlock, { type: "feature-grid" }>;

/**
 * Appetite Benefits — NOT a generic 4-up icon grid.
 *
 * Composition:
 *  - The first benefit (the "core promise") gets a wide hero card that
 *    spans full width and uses the leaf surface with a soft warm bloom.
 *  - Remaining benefits use @container breakpoints (not viewport `lg:`)
 *    so mobile and narrow preview frames stay single-column.
 *  - The whole section sits on the white surface to break the rhythm
 *    between the cream freshness band above and the rail below.
 *
 * Imagery is intentional: no flat decorative icons — every card uses
 * typographic emphasis and color-mix surfaces to telegraph appetite
 * + trust. Visual hierarchy is what separates this from generic SaaS
 * feature grids.
 */
export function BoceAppetiteBenefits({
  block,
  locale,
  preview,
  previewViewport,
}: {
  block: Block;
  locale: LandingThemeLocale;
  preview?: boolean;
  previewViewport?: "mobile" | "desktop";
}) {
  const reduced = useReducedMotion();
  const animate = boceAnimateEntrance(preview, reduced, previewViewport);
  const leading = boceLeadingVar(locale);
  const items = block.items;
  if (items.length === 0) return null;

  const [hero, ...rest] = items;
  const heroPromiseLabel = locale === "bn" ? "মূল প্রতিশ্রুতি" : "Core promise";

  return (
    <BoceSectionShell tone="surface" breath>
      <div className="@container min-w-0" data-maslama-vc="appetite-benefits">
        <div className="flex flex-col items-start gap-4">
          <p className={boceChapter}>
            <Sparkles className="h-3.5 w-3.5" aria-hidden />
            {boceSectionEyebrow(locale, "appetite-benefits")}
          </p>
          {block.heading ? (
            <h2 className={boceH2} style={{ lineHeight: locale === "bn" ? 1.22 : 1.1 }}>
              {block.heading}
            </h2>
          ) : null}
        </div>

        {/* Hero benefit card — full-width, leaf-tinted, with bloom */}
        {hero ? (
          <motion.article
            className={`${boceLeafCard} relative mt-10 overflow-hidden p-6 sm:p-8 lg:p-10`}
            initial={animate ? { opacity: 0, y: 18 } : false}
            whileInView={animate ? { opacity: 1, y: 0 } : undefined}
            viewport={{ once: true, margin: "-80px" }}
            transition={{ duration: 0.55, ease: "easeOut" }}
          >
            {/* Warm bloom + leaf wash atmosphere */}
            <span
              className="pointer-events-none absolute -right-12 -top-12 h-44 w-44 rounded-full bg-[radial-gradient(circle,color-mix(in_srgb,var(--lp-accent)_36%,transparent),transparent_70%)]"
              aria-hidden
            />
            <span
              className="pointer-events-none absolute -left-16 -bottom-20 h-56 w-56 rounded-full bg-[radial-gradient(circle,color-mix(in_srgb,var(--lp-primary)_30%,transparent),transparent_70%)]"
              aria-hidden
            />

            <div className="relative grid items-center gap-6 md:grid-cols-12 md:gap-8">
              <div className="md:col-span-7">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--lp-accent)] px-3 py-1 text-[11px] font-extrabold uppercase tracking-[0.16em] text-[var(--lp-accent-ink)] shadow-[0_8px_18px_-6px_color-mix(in_srgb,var(--lp-accent)_55%,transparent)]">
                  <Leaf className="h-3 w-3" aria-hidden />
                  {heroPromiseLabel}
                </span>
                <h3
                  className="mt-4 font-display text-[1.6rem] font-extrabold leading-[1.15] tracking-tight text-[var(--lp-text)] sm:text-[1.85rem] md:text-[2.05rem]"
                  style={{ lineHeight: locale === "bn" ? 1.22 : 1.1 }}
                >
                  {hero.title}
                </h3>
                <p
                  className="mt-4 max-w-prose whitespace-pre-wrap text-[var(--lp-text)]"
                  style={{ fontSize: "var(--lp-text-lg)", lineHeight: leading }}
                >
                  {hero.body}
                </p>
              </div>

              {/* Trust "scoreboard" — visual punchline on the right rail */}
              <div className="md:col-span-5">
                <div className="grid grid-cols-3 gap-2 sm:gap-3">
                  {(locale === "bn"
                    ? [
                        { value: "১০০%", label: "অর্গানিক" },
                        { value: "০%", label: "কেমিক্যাল" },
                        { value: "৪.৯★", label: "রেটিং" },
                      ]
                    : [
                        { value: "100%", label: "Organic" },
                        { value: "0%", label: "Chemicals" },
                        { value: "4.9★", label: "Rating" },
                      ]
                  ).map((tile) => (
                    <div
                      key={tile.label}
                      className="flex flex-col items-center justify-center rounded-2xl border border-[color-mix(in_srgb,var(--lp-primary)_18%,var(--lp-border))] bg-[var(--lp-surface)] px-3 py-4 text-center shadow-[0_2px_6px_rgba(15,23,42,0.05)]"
                    >
                      <p className="font-display text-xl font-extrabold tabular-nums text-[var(--lp-primary)] sm:text-2xl">
                        {tile.value}
                      </p>
                      <p className="mt-1 text-[10.5px] font-bold uppercase tracking-[0.14em] text-[var(--lp-muted)]">
                        {tile.label}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </motion.article>
        ) : null}

        {/* Supporting benefits — numbered cards on white surface */}
        {rest.length > 0 ? (
          <div className="mt-6 grid grid-cols-1 gap-5 @lg:grid-cols-2 @5xl:grid-cols-3 @5xl:gap-6">
            {rest.map((item, i) => {
              const number = String(i + 2).padStart(2, "0");
              return (
                <motion.article
                  key={i}
                  className="group relative flex h-full w-full min-w-0 flex-col overflow-hidden rounded-3xl border border-[color-mix(in_srgb,var(--lp-primary)_14%,var(--lp-border))] bg-[var(--lp-surface)] p-6 shadow-[0_2px_6px_rgba(15,23,42,0.05)] transition hover:-translate-y-0.5 hover:border-[color-mix(in_srgb,var(--lp-primary)_26%,var(--lp-border))] hover:shadow-[0_18px_36px_-18px_color-mix(in_srgb,var(--lp-primary)_30%,transparent)]"
                  initial={animate ? { opacity: 0, y: 18 } : false}
                  whileInView={animate ? { opacity: 1, y: 0 } : undefined}
                  viewport={{ once: true, margin: "-80px" }}
                  transition={{ duration: 0.5, ease: "easeOut", delay: i * 0.05 }}
                >
                  <span
                    className="pointer-events-none absolute right-0 top-0 h-20 w-20 bg-[radial-gradient(circle_at_top_right,color-mix(in_srgb,var(--lp-primary)_18%,transparent),transparent_70%)] transition group-hover:bg-[radial-gradient(circle_at_top_right,color-mix(in_srgb,var(--lp-accent)_22%,transparent),transparent_70%)]"
                    aria-hidden
                  />
                  <div className="flex items-start gap-4">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[color-mix(in_srgb,var(--lp-primary)_10%,var(--lp-surface-alt))] font-display text-[13px] font-extrabold tabular-nums text-[var(--lp-primary)] ring-1 ring-inset ring-[color-mix(in_srgb,var(--lp-primary)_22%,transparent)]">
                      {number}
                    </div>
                    <div className="min-w-0 flex-1">
                      <h3 className={`${boceH3} mt-1 text-left ${bocePackCopy}`}>{item.title}</h3>
                    </div>
                    <ArrowUpRight
                      className="h-4 w-4 shrink-0 text-[var(--lp-accent)] opacity-0 transition group-hover:opacity-100"
                      aria-hidden
                    />
                  </div>

                  <p
                    className={`mt-4 w-full min-w-0 text-left whitespace-pre-wrap text-[var(--lp-muted)] ${bocePackCopy}`}
                    style={{ fontSize: "var(--lp-text-base)", lineHeight: leading }}
                  >
                    {item.body}
                  </p>
                </motion.article>
              );
            })}
          </div>
        ) : null}
      </div>
    </BoceSectionShell>
  );
}
