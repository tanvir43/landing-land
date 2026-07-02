"use client";

import { motion } from "framer-motion";
import type { LandingBlock, LandingThemeLocale } from "@/lib/landing-blocks";
import { LandingMediaSlot } from "@/components/landing-builder/LandingMediaSlot";
import { useViewFadeMotion } from "./_motion";

export function AuroraLogoStrip({
  block,
  locale,
  animateEntrance = false,
}: {
  block: Extract<LandingBlock, { type: "logo-strip" }>;
  locale: LandingThemeLocale;
  animateEntrance?: boolean;
}) {
  const fade = useViewFadeMotion(0, animateEntrance);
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
          {block.items.map((item, i) => {
            const hasLogo = Boolean(item.imageUrl?.trim());
            return (
            <a
              key={`${item.name}-${i}`}
              href={item.href || undefined}
              className="group flex min-w-[100px] flex-col items-center gap-2 grayscale transition-[filter,transform] duration-[var(--lp-duration-base)] ease-[var(--lp-ease)] hover:grayscale-0 hover:scale-105"
            >
              <LandingMediaSlot
                slot="commerce.trust.logoGrid"
                src={item.imageUrl?.trim() || null}
                alt={item.name}
                loading="lazy"
                className="opacity-70 transition-opacity group-hover:opacity-100"
              />
              {!hasLogo ? (
                <span
                  className="max-w-[140px] text-center font-semibold text-[var(--lp-muted)]"
                  style={{ fontSize: "var(--lp-text-xs)" }}
                >
                  {item.name}
                </span>
              ) : null}
            </a>
            );
          })}
        </div>
      </div>
    </motion.section>
  );
}
