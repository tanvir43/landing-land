"use client";

import { motion } from "framer-motion";
import type { LandingBlock, LandingThemeLocale } from "@/lib/landing-blocks";
import { useViewFadeMotion } from "./_motion";

export function AuroraFaq({
  block,
  locale,
  animateEntrance = false,
}: {
  block: Extract<LandingBlock, { type: "faq" }>;
  locale: LandingThemeLocale;
  animateEntrance?: boolean;
}) {
  const fade = useViewFadeMotion(0, animateEntrance);
  const leading = locale === "bn" ? "var(--lp-leading-bn)" : "var(--lp-leading-en)";

  return (
    <motion.section
      className="mx-auto min-w-0 max-w-3xl px-3 sm:px-4"
      style={{ paddingTop: "var(--lp-section-y)", paddingBottom: "var(--lp-section-y)" }}
      {...fade}
    >
      {block.heading ? (
        <h2
          className="mb-6 break-words px-1 text-center font-bold text-[var(--lp-text)] text-balance sm:mb-10"
          style={{ fontSize: "var(--lp-text-3xl)", lineHeight: leading }}
        >
          {block.heading}
        </h2>
      ) : null}
      <div className="space-y-3">
        {block.items.map((item, i) => (
          <details
            key={i}
            className="group min-w-0 rounded-[var(--lp-radius-md)] border border-[var(--lp-border)] bg-[var(--lp-surface)] px-3 py-1 transition-[box-shadow] duration-[var(--lp-duration-base)] ease-[var(--lp-ease)] open:shadow-[var(--lp-shadow-md)] sm:px-4"
          >
            <summary
              className="cursor-pointer list-none py-3 font-semibold text-[var(--lp-text)] outline-none marker:content-none [&::-webkit-details-marker]:hidden"
              style={{ fontSize: "var(--lp-text-base)", lineHeight: leading }}
            >
              <span className="flex items-start justify-between gap-3">
                <span className="min-w-0 flex-1 break-words text-left">{item.q}</span>
                <span className="shrink-0 pt-0.5 text-[var(--lp-muted)] transition group-open:rotate-180">⌄</span>
              </span>
            </summary>
            <p
              className="border-t border-[var(--lp-border)] pb-4 pt-3 break-words text-[var(--lp-muted)]"
              style={{ fontSize: "var(--lp-text-sm)", lineHeight: leading }}
            >
              {item.a}
            </p>
          </details>
        ))}
      </div>
    </motion.section>
  );
}
