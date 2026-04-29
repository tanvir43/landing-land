"use client";

import { motion } from "framer-motion";
import type { LandingBlock, LandingThemeLocale } from "@/lib/landing-blocks";
import { useViewFadeMotion } from "./_motion";

export function AuroraMetrics({
  block,
  locale,
}: {
  block: Extract<LandingBlock, { type: "metrics" }>;
  locale: LandingThemeLocale;
}) {
  const fade = useViewFadeMotion();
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
      <div className="mx-auto max-w-6xl px-4">
        {block.heading ? (
          <h2
            className="mb-10 text-center font-bold text-[var(--lp-text)]"
            style={{ fontSize: "var(--lp-text-2xl)", lineHeight: leading }}
          >
            {block.heading}
          </h2>
        ) : null}
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {block.items.map((item, i) => (
            <div key={i} className="text-center">
              <p
                className="font-bold tracking-tight text-[var(--lp-text)]"
                style={{ fontSize: "var(--lp-text-4xl)", lineHeight: 1.1 }}
              >
                {item.value}
                {item.suffix ? (
                  <span style={{ fontSize: "var(--lp-text-2xl)" }} className="text-[var(--lp-muted)]">
                    {item.suffix}
                  </span>
                ) : null}
              </p>
              <p
                className="mt-2 font-medium text-[var(--lp-muted)]"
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
