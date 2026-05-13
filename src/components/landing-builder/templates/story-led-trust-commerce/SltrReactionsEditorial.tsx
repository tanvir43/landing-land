"use client";

import type { LandingBlock, LandingThemeLocale } from "@/lib/landing-blocks";
import { LandingMediaSlot } from "@/components/landing-builder/LandingMediaSlot";
import { SltrSectionShell } from "./SltrSectionShell";

type Block = Extract<LandingBlock, { type: "testimonials" }>;

/**
 * Customer reactions — pull-quote editorial rhythm; ratings stay subtle.
 */
export function SltrReactionsEditorial({
  block,
  locale,
}: {
  block: Block;
  locale: LandingThemeLocale;
}) {
  const leading = locale === "bn" ? "var(--lp-leading-bn)" : "var(--lp-leading-en)";

  return (
    <SltrSectionShell tone="warm">
      <div className="flex flex-wrap items-baseline gap-x-4 gap-y-2">
        {block.heading ? (
          <h2
            className="max-w-2xl font-display text-2xl font-semibold tracking-tight text-[var(--lp-text)] sm:text-3xl"
            style={{ lineHeight: locale === "bn" ? 1.2 : 1.1 }}
          >
            {block.heading}
          </h2>
        ) : null}
        {block.asideCaption ? (
          <p className="font-display text-[11px] font-medium uppercase tracking-[0.18em] text-[var(--lp-muted)]">
            {block.asideCaption}
          </p>
        ) : null}
      </div>

      <div className="mt-10 space-y-12 sm:mt-12 sm:space-y-14 md:space-y-16">
        {block.items.map((t, i) => {
          const img = t.imageUrl?.trim();
          const hasImage = Boolean(img);
          return (
            <figure
              key={i}
              className={`grid gap-6 md:grid-cols-12 md:gap-8 ${i % 2 === 1 ? "md:translate-x-2 lg:translate-x-4" : ""}`}
            >
              <div className="min-w-0 md:col-span-1 md:flex md:justify-center">
                <span
                  className="font-display text-5xl leading-none text-[var(--lp-accent)]/35 sm:text-6xl"
                  aria-hidden
                >
                  “
                </span>
              </div>
              <div className="min-w-0 md:col-span-6">
                {hasImage ? (
                  <div className="max-w-md">
                    <LandingMediaSlot
                      slot="commerce.socialProof"
                      src={img}
                      alt=""
                      className="w-full"
                      objectFit={undefined}
                      objectPosition={undefined}
                    />
                    <blockquote
                      className="mt-4 text-[var(--lp-text)]"
                      style={{
                        fontSize: "var(--lp-text-base)",
                        lineHeight: leading,
                      }}
                    >
                      {t.body}
                    </blockquote>
                  </div>
                ) : (
                  <blockquote
                    className="text-[var(--lp-text)]"
                    style={{
                      fontSize: "var(--lp-text-lg)",
                      lineHeight: leading,
                    }}
                  >
                    {t.body}
                  </blockquote>
                )}
                <figcaption className="mt-4 font-display text-sm text-[var(--lp-muted)]">
                  <span className="font-medium text-[var(--lp-text)]">{t.name}</span>
                  {typeof t.rating === "number" && t.rating > 0 ? (
                    <span className="ml-2 text-xs opacity-70" aria-label={`${t.rating} of 5`}>
                      {"·"}
                      {locale === "bn" ? ` ${t.rating}/৫` : ` ${t.rating}/5`}
                    </span>
                  ) : null}
                </figcaption>
              </div>
            </figure>
          );
        })}
      </div>
    </SltrSectionShell>
  );
}
