"use client";

import type { LandingBlock, LandingThemeLocale } from "@/lib/landing-blocks";
import { LandingMediaSlot } from "@/components/landing-builder/LandingMediaSlot";
import { sceEyebrow } from "./sce-layout";
import { SceSectionShell } from "./SceSectionShell";
import { sceLeadingVar, scePreferCompactLayout } from "./sce-utils";

type Block = Extract<LandingBlock, { type: "logo-strip" }>;

/**
 * Trust promise strip — icon + label cells.
 * Uses explicit column counts (not md: breakpoints) so editor mobile preview
 * (360px frame, wide viewport) does not collapse four Bengali labels into one row.
 */
export function SceTrustPromise({
  block,
  locale,
  previewViewport,
}: {
  block: Block;
  locale: LandingThemeLocale;
  previewViewport?: "mobile" | "desktop";
}) {
  const items = block.items;
  const leading = sceLeadingVar(locale);
  const compact = scePreferCompactLayout(previewViewport);

  if (!items.length) return null;

  const gridClass = compact
    ? "grid grid-cols-2 gap-x-4 gap-y-8"
    : "grid grid-cols-2 gap-x-5 gap-y-8 sm:gap-x-8 sm:gap-y-10 lg:grid-cols-4";

  return (
    <SceSectionShell tone="whisper" compact>
      <div className="mx-auto max-w-3xl text-center">
        {block.heading ? (
          <h2
            className={`${sceEyebrow} normal-case tracking-[0.12em] text-[var(--lp-text)]`}
            style={{ fontSize: "var(--lp-text-sm)", lineHeight: leading }}
          >
            {block.heading}
          </h2>
        ) : null}
      </div>

      <div className={block.heading ? "mt-8 sm:mt-10" : ""}>
        <div className={gridClass}>
          {items.map((item, i) => {
            const hasLogo = Boolean(item.imageUrl?.trim());
            const inner = (
              <div className="flex min-w-0 w-full flex-col items-center gap-2.5 text-center">
                <LandingMediaSlot
                  slot="commerce.trust.logoGrid"
                  src={item.imageUrl?.trim() || null}
                  alt={item.name}
                  loading="lazy"
                  className={`opacity-70 grayscale transition-[opacity,filter] duration-[var(--lp-duration-base)] ease-[var(--lp-ease)] hover:opacity-100 hover:grayscale-0 ${hasLogo ? "" : "opacity-90"}`}
                />
                {item.name.trim() ? (
                  <p
                    className={`w-full min-w-0 text-pretty font-medium break-words ${hasLogo ? "text-[var(--lp-text)]" : "text-[var(--lp-muted)]"}`}
                    style={{ fontSize: "var(--lp-text-xs)", lineHeight: leading }}
                  >
                    {item.name}
                  </p>
                ) : null}
              </div>
            );

            return (
              <div key={i} className="min-w-0">
                {item.href ? (
                  <a
                    href={item.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={item.name}
                    className="block min-w-0"
                  >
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
    </SceSectionShell>
  );
}
