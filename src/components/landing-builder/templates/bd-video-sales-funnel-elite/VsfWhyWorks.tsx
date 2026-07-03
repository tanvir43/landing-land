"use client";

import { motion, useReducedMotion } from "framer-motion";
import { Zap } from "lucide-react";
import type { LandingBlock, LandingThemeLocale } from "@/lib/landing-blocks";
import { VsfSectionShell } from "./VsfSectionShell";
import { vsfCardDark, vsfChapter, vsfH2 } from "./vsf-layout";
import { vsfLeadingVar, vsfRevealOnScroll, vsfSectionEyebrow } from "./vsf-utils";

type Block = Extract<LandingBlock, { type: "bullet-list" }>;

/**
 * Mechanism / trust explanation — stacked proof strips, NOT icon feature grid.
 */
export function VsfWhyWorks({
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
  const reveal = vsfRevealOnScroll(reduced, preview, previewViewport);
  const items = block.items;
  if (items.length === 0) return null;
  const leading = vsfLeadingVar(locale);

  return (
    <VsfSectionShell tone="pulse" breath>
      <div data-maslama-vc="why-works">
        <div className="mx-auto max-w-2xl text-center">
          <p className={`${vsfChapter} justify-center text-[#FACC15]`}>
            <Zap className="h-3.5 w-3.5" aria-hidden />
            {vsfSectionEyebrow(locale, "why-works")}
          </p>
          {block.heading ? (
            <h2
              className={`${vsfH2} mt-3 text-white`}
              style={{ lineHeight: locale === "bn" ? 1.2 : 1.08 }}
            >
              {block.heading}
            </h2>
          ) : null}
        </div>

        <ol className="mt-10 space-y-4">
          {items.map((line, i) => (
            <motion.li
              key={i}
              className={`${vsfCardDark} flex gap-4 p-5 sm:p-6 ${i % 2 === 1 ? "lg:ml-10" : "lg:mr-10"}`}
              initial={reveal ? { opacity: 0, x: i % 2 ? 20 : -20 } : false}
              whileInView={reveal ? { opacity: 1, x: 0 } : undefined}
              viewport={{ once: true, margin: "-80px" }}
            >
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#F97316] font-display text-sm font-black text-white">
                {String(i + 1).padStart(2, "0")}
              </span>
              <p
                className="min-w-0 flex-1 font-medium text-white/92"
                style={{ fontSize: "var(--lp-text-base)", lineHeight: leading }}
              >
                {line}
              </p>
            </motion.li>
          ))}
        </ol>
      </div>
    </VsfSectionShell>
  );
}
