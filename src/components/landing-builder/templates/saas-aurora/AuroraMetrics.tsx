"use client";

import { motion } from "framer-motion";
import type { LandingBlock, LandingThemeLocale } from "@/lib/landing-blocks";
import { useViewFadeMotion } from "./_motion";

export function AuroraMetrics({
  block,
  locale,
  animateEntrance = false,
}: {
  block: Extract<LandingBlock, { type: "metrics" }>;
  locale: LandingThemeLocale;
  animateEntrance?: boolean;
}) {
  const fade = useViewFadeMotion(0, animateEntrance);
  const leading = locale === "bn" ? "var(--lp-leading-bn)" : "var(--lp-leading-en)";

  return (
    <motion.section
      className="relative overflow-hidden border-y border-[var(--lp-border)]"
      style={{
        paddingTop: "var(--lp-section-y)",
        paddingBottom: "var(--lp-section-y)",
        background:
          "linear-gradient(180deg, color-mix(in srgb, var(--lp-primary-50) 65%, var(--lp-bg)) 0%, var(--lp-bg) 100%)",
      }}
      {...fade}
    >
      <div className="mx-auto min-w-0 max-w-6xl px-3 sm:px-4">
        {block.heading ? (
          <h2
            className="mb-6 break-words px-1 text-center font-bold leading-snug text-[var(--lp-text)] text-balance sm:mb-10"
            style={{ fontSize: "var(--lp-text-2xl)", lineHeight: leading }}
          >
            {block.heading}
          </h2>
        ) : null}
        <div className="grid min-w-0 gap-6 [grid-template-columns:repeat(auto-fit,minmax(min(100%,17rem),1fr))] sm:gap-8">
          {block.items.map((item, i) => (
            <div key={i} className="min-w-0 w-full max-w-full text-center">
              <p className="flex min-w-0 w-full flex-wrap items-baseline justify-center gap-x-1 font-bold tracking-tight text-[var(--lp-text)]">
                <span className="break-words [font-size:clamp(1.65rem,5.5vw+0.6rem,3.25rem)] [line-height:1.05]">
                  {item.value}
                </span>
                {item.suffix ? (
                  <span className="break-words font-semibold text-[var(--lp-muted)] [font-size:clamp(1.1rem,3vw+0.4rem,1.75rem)]">
                    {item.suffix}
                  </span>
                ) : null}
              </p>
              <p
                className="mt-2 break-words font-medium text-[var(--lp-muted)]"
                style={{ fontSize: "var(--lp-text-sm)", lineHeight: leading }}
              >
                {item.label}
              </p>
            </div>
          ))}
        </div>
      </div>
    </motion.section>
  );
}
