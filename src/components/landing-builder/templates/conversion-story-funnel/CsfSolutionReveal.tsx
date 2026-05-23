"use client";

import { motion, useReducedMotion } from "framer-motion";
import type { LandingBlock, LandingThemeLocale } from "@/lib/landing-blocks";
import { LandingMediaSlot } from "@/components/landing-builder/LandingMediaSlot";
import { csfBody, csfChapter, csfCtaPrimary, csfH2, csfLead } from "./csf-layout";
import {
  csfChapterLabel,
  csfCheckoutHref,
  csfLeadingVar,
  csfSolutionEyebrow,
  csfSplitBody,
} from "./csf-utils";

type Block = Extract<LandingBlock, { type: "image-text" }>;

/**
 * Solution reveal — product becomes hero; confidence-building presentation.
 */
export function CsfSolutionReveal({
  block,
  checkoutAnchorId,
  locale,
}: {
  block: Block;
  checkoutAnchorId: string | null;
  locale: LandingThemeLocale;
}) {
  const reduced = useReducedMotion();
  const leading = csfLeadingVar(locale);
  const { lead, rest } = csfSplitBody(block.body);
  const href = csfCheckoutHref(checkoutAnchorId);
  const cta = locale === "bn" ? "এই পণ্য অর্ডার করুন" : "Order this product";

  return (
    <div className="grid min-w-0 grid-cols-1 items-center gap-10 lg:grid-cols-[1.05fr_0.95fr] lg:gap-16">
      <motion.div
        className="order-2 lg:order-1"
        initial={reduced ? false : { opacity: 0, scale: 0.98 }}
        whileInView={reduced ? undefined : { opacity: 1, scale: 1 }}
        viewport={{ once: true, margin: "-6%" }}
        transition={{ duration: 0.5, ease: "easeOut" }}
      >
        <div className="overflow-hidden rounded-[var(--lp-radius-lg)] border border-[var(--lp-accent)]/25 bg-[var(--lp-surface)] shadow-[0_32px_64px_-32px_rgba(0,0,0,0.2)]">
          <LandingMediaSlot
            slot="csf.solution.product"
            src={block.imageUrl?.trim() || null}
            alt=""
            loading="lazy"
            className="w-full"
            objectFit={block.imageObjectFit}
            objectPosition={block.imageObjectPosition}
          />
        </div>
      </motion.div>

      <motion.div
        className="order-1 lg:order-2"
        initial={reduced ? false : { opacity: 0, y: 14 }}
        whileInView={reduced ? undefined : { opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-8%" }}
        transition={{ duration: 0.45, ease: "easeOut" }}
      >
        <p className={csfChapter}>{csfChapterLabel(locale, 3)}</p>
        <p className="mt-2 font-display text-sm font-semibold text-[var(--lp-primary)]">
          {csfSolutionEyebrow(locale)}
        </p>
        {block.heading ? (
          <h2 className={`${csfH2} mt-4`} style={{ lineHeight: locale === "bn" ? 1.2 : 1.12 }}>
            {block.heading}
          </h2>
        ) : null}
        {lead ? (
          <p className={`${csfLead} mt-5`} style={{ lineHeight: leading }}>
            {lead}
          </p>
        ) : null}
        {rest ? (
          <p className={`${csfBody} mt-4`} style={{ lineHeight: leading }}>
            {rest}
          </p>
        ) : null}
        <a href={href} className={`${csfCtaPrimary} mt-8`}>
          {cta}
        </a>
      </motion.div>
    </div>
  );
}
