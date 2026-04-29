"use client";

import { motion } from "framer-motion";
import type { LandingBlock, LandingThemeLocale } from "@/lib/landing-blocks";
import { useViewFadeMotion } from "./_motion";

export function AuroraFaq({
  block,
  locale,
}: {
  block: Extract<LandingBlock, { type: "faq" }>;
  locale: LandingThemeLocale;
}) {
  const fade = useViewFadeMotion();
  const leading = locale === "bn" ? "var(--lp-leading-bn)" : "var(--lp-leading-en)";

  return (
    <motion.section
      className="mx-auto max-w-3xl px-4"
      style={{ paddingTop: "var(--lp-section-y)", paddingBottom: "var(--lp-section-y)" }}
      {...fade}
    >
      {block.heading ? (
        <h2
          className="mb-10 text-center font-bold text-[var(--lp-text)]"
          style={{ fontSize: "var(--lp-text-3xl)", lineHeight: leading }}
        >
          {block.heading}
        </h2>
      ) : null}
      <div className="space-y-3">
        {block.items.map((item, i) => (
          <details
            key={i}
            className="group rounded-[var(--lp-radius-md)] border border-[var(--lp-border)] bg-[var(--lp-surface)] px-4 py-1 transition-[box-shadow] duration-[var(--lp-duration-base)] ease-[var(--lp-ease)] open:shadow-[var(--lp-shadow-md)]"
          >
            <summary
              className="cursor-pointer list-none py-3 font-semibold text-[var(--lp-text)] outline-none marker:content-none [&::-webkit-details-marker]:hidden"
              style={{ fontSize: "var(--lp-text-base)", lineHeight: leading }}
            >
              <span className="flex items-center justify-between gap-3">
                {item.q}
                <span className="text-[var(--lp-muted)] transition group-open:rotate-180">⌄</span>
              </span>
            </summary>
            <p
              className="border-t border-[var(--lp-border)] pb-4 pt-3 text-[var(--lp-muted)]"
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
