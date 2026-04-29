"use client";

import { motion } from "framer-motion";
import type { LandingBlock, LandingThemeLocale } from "@/lib/landing-blocks";
import { useViewFadeMotion } from "./_motion";

export function AuroraLogoStrip({
  block,
  locale,
}: {
  block: Extract<LandingBlock, { type: "logo-strip" }>;
  locale: LandingThemeLocale;
}) {
  const fade = useViewFadeMotion();
  const trust =
    locale === "bn" ? "যাদের উপর নির্ভর করছে আপনার মতো টিমগুলো" : "Trusted by teams like yours";

  return (
    <motion.section
      className="border-y border-[var(--lp-border)] bg-[var(--lp-surface-alt)]/60"
      style={{ paddingTop: "var(--lp-section-y)", paddingBottom: "var(--lp-section-y)" }}
      {...fade}
    >
      <div className="mx-auto max-w-6xl px-4">
        <p
          className="mb-8 text-center font-semibold uppercase tracking-wide text-[var(--lp-muted)]"
          style={{ fontSize: "var(--lp-text-xs)" }}
        >
          {block.heading?.trim() || trust}
        </p>
        <div className="flex flex-wrap items-center justify-center gap-x-10 gap-y-8">
          {block.items.map((item, i) => (
            <a
              key={`${item.name}-${i}`}
              href={item.href || undefined}
              className="group flex min-w-[100px] flex-col items-center gap-2 grayscale transition-[filter,transform] duration-[var(--lp-duration-base)] ease-[var(--lp-ease)] hover:grayscale-0 hover:scale-105"
            >
              {item.imageUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={item.imageUrl}
                  alt={item.name}
                  className="h-8 max-w-[120px] object-contain opacity-70 transition-opacity group-hover:opacity-100 sm:h-9"
                  loading="lazy"
                />
              ) : (
                <span
                  className="flex h-9 min-w-[72px] items-center justify-center rounded-[var(--lp-radius-sm)] border border-[var(--lp-border)] bg-[var(--lp-surface)] px-2 font-bold text-[var(--lp-text)]"
                  style={{ fontSize: "var(--lp-text-sm)" }}
                >
                  {item.name}
                </span>
              )}
            </a>
          ))}
        </div>
      </div>
    </motion.section>
  );
}
