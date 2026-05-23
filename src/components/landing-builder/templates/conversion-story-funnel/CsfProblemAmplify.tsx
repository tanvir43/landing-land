"use client";

import { motion, useReducedMotion } from "framer-motion";
import type { LandingBlock, LandingThemeLocale } from "@/lib/landing-blocks";
import { LandingMediaSlot } from "@/components/landing-builder/LandingMediaSlot";
import { csfBody, csfChapter, csfH2, csfLead } from "./csf-layout";
import { csfChapterLabel, csfLeadingVar, csfPainEyebrow, csfSplitBody } from "./csf-utils";

type Block = Extract<LandingBlock, { type: "image-text" }>;

/**
 * Problem amplification — emotional pain storytelling, not feature cards.
 */
export function CsfProblemAmplify({
  block,
  locale,
}: {
  block: Block;
  locale: LandingThemeLocale;
}) {
  const reduced = useReducedMotion();
  const leading = csfLeadingVar(locale);
  const { lead, rest } = csfSplitBody(block.body);
  const imageFirst = block.side !== "right";

  const visual = (
    <LandingMediaSlot
      slot="csf.problem.visual"
      src={block.imageUrl?.trim() || null}
      alt=""
      loading="lazy"
      className="w-full"
      objectFit={block.imageObjectFit}
      objectPosition={block.imageObjectPosition}
    />
  );

  const text = (
    <motion.div
      initial={reduced ? false : { opacity: 0, x: imageFirst ? 12 : -12 }}
      whileInView={reduced ? undefined : { opacity: 1, x: 0 }}
      viewport={{ once: true, margin: "-8%" }}
      transition={{ duration: 0.45, ease: "easeOut" }}
    >
      <p className={csfChapter}>{csfChapterLabel(locale, 2)}</p>
      <p className="mt-2 font-display text-sm font-medium text-[var(--lp-accent)]">
        {csfPainEyebrow(locale)}
      </p>
      {block.heading ? (
        <h2 className={`${csfH2} mt-4`} style={{ lineHeight: locale === "bn" ? 1.2 : 1.12 }}>
          {block.heading}
        </h2>
      ) : null}
      {lead ? (
        <p className={`${csfLead} mt-5 font-medium text-[var(--lp-text)]`} style={{ lineHeight: leading }}>
          {lead}
        </p>
      ) : null}
      {rest ? (
        <p className={`${csfBody} mt-4`} style={{ lineHeight: leading }}>
          {rest}
        </p>
      ) : null}
    </motion.div>
  );

  return (
    <div className="grid min-w-0 grid-cols-1 items-center gap-10 lg:grid-cols-2 lg:gap-14">
      <div className={imageFirst ? "order-1" : "order-2 lg:order-2"}>{visual}</div>
      <div className={imageFirst ? "order-2" : "order-1 lg:order-1"}>{text}</div>
    </div>
  );
}
