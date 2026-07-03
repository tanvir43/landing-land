"use client";

import { motion, useReducedMotion } from "framer-motion";
import { ArrowRight, X, Check } from "lucide-react";
import type { LandingBlock, LandingThemeLocale } from "@/lib/landing-blocks";
import { LandingMediaSlot } from "@/components/landing-builder/LandingMediaSlot";
import { VsfSectionShell } from "./VsfSectionShell";
import { vsfChapter, vsfH2, vsfLead } from "./vsf-layout";
import { vsfLeadingVar, vsfRevealOnScroll, vsfSectionEyebrow } from "./vsf-utils";

type PainBlock = Extract<LandingBlock, { type: "image-text" }>;
type SolutionBlock = Extract<LandingBlock, { type: "image-text" }>;

function PainPanel({
  block,
  locale,
}: {
  block: PainBlock;
  locale: LandingThemeLocale;
}) {
  const leading = vsfLeadingVar(locale);
  const imageFirst = block.side !== "right";
  const visual = (
    <LandingMediaSlot
      slot="vsf.problem.before"
      src={block.imageUrl?.trim() || null}
      alt=""
      loading="lazy"
      className="w-full"
      objectFit={block.imageObjectFit}
      objectPosition={block.imageObjectPosition}
    />
  );
  const text = (
    <div>
      <p className="font-display text-[10px] font-extrabold uppercase tracking-[0.2em] text-[#EF4444]">
        {locale === "bn" ? "আগে — সমস্যা" : "Before — the pain"}
      </p>
      {block.heading ? (
        <h3
          className="mt-3 font-display text-xl font-extrabold text-white sm:text-2xl"
          style={{ lineHeight: locale === "bn" ? 1.2 : 1.1 }}
        >
          {block.heading}
        </h3>
      ) : null}
      {block.body ? (
        <p className={`${vsfLead} mt-4 text-white/78`} style={{ lineHeight: leading }}>
          {block.body}
        </p>
      ) : null}
    </div>
  );
  return (
    <div className="grid min-w-0 grid-cols-1 items-center gap-8 lg:grid-cols-2">
      <div className={imageFirst ? "order-1" : "order-2"}>{visual}</div>
      <div className={imageFirst ? "order-2" : "order-1"}>{text}</div>
    </div>
  );
}

function SolutionPanel({
  block,
  locale,
  checkoutAnchorId,
}: {
  block: SolutionBlock;
  locale: LandingThemeLocale;
  checkoutAnchorId: string | null;
}) {
  const leading = vsfLeadingVar(locale);
  const href = checkoutAnchorId ? `#checkout-${checkoutAnchorId}` : "#lp-checkout";
  const visual = (
    <LandingMediaSlot
      slot="vsf.problem.after"
      src={block.imageUrl?.trim() || null}
      alt=""
      loading="lazy"
      className="w-full"
      objectFit={block.imageObjectFit}
      objectPosition={block.imageObjectPosition}
    />
  );
  return (
    <div className="relative mt-12 rounded-[28px] border border-[#38BDF8]/30 bg-[#F8FAFC] p-6 shadow-[0_28px_56px_-28px_rgba(56,189,248,0.35)] sm:p-8">
      <div className="grid min-w-0 grid-cols-1 items-center gap-8 lg:grid-cols-2">
        <div className="order-2 lg:order-1">{visual}</div>
        <div className="order-1 lg:order-2">
          <p className="font-display text-[10px] font-extrabold uppercase tracking-[0.2em] text-[#F97316]">
            {locale === "bn" ? "এখন — সমাধান" : "Now — the fix"}
          </p>
          {block.heading ? (
            <h3
              className="mt-3 font-display text-xl font-extrabold text-[#111827] sm:text-2xl"
              style={{ lineHeight: locale === "bn" ? 1.2 : 1.1 }}
            >
              {block.heading}
            </h3>
          ) : null}
          {block.body ? (
            <p
              className="mt-4 max-w-prose text-[#1E293B]/88"
              style={{ fontSize: "var(--lp-text-lg)", lineHeight: leading }}
            >
              {block.body}
            </p>
          ) : null}
          <a
            href={href}
            className="mt-6 inline-flex items-center gap-2 font-display text-sm font-extrabold uppercase tracking-[0.1em] text-[#F97316] hover:text-[#EF4444]"
          >
            {locale === "bn" ? "এখনই অর্ডার করুন" : "Order now"}
            <ArrowRight className="h-4 w-4" aria-hidden />
          </a>
        </div>
      </div>
    </div>
  );
}

/** Combined problem → solution flow (two image-text blocks). */
export function VsfProblemSolution({
  painBlock,
  solutionBlock,
  locale,
  checkoutAnchorId,
  preview,
  previewViewport,
}: {
  painBlock: PainBlock | null;
  solutionBlock: SolutionBlock | null;
  locale: LandingThemeLocale;
  checkoutAnchorId: string | null;
  preview?: boolean;
  previewViewport?: "mobile" | "desktop";
}) {
  const reduced = useReducedMotion();
  const reveal = vsfRevealOnScroll(reduced, preview, previewViewport);
  if (!painBlock && !solutionBlock) return null;

  return (
    <VsfSectionShell tone="reactor" breath id="lp-problem-solution-anchor">
      <motion.div
        data-maslama-vc="problem-solution"
        initial={reveal ? { opacity: 0, y: 20 } : false}
        whileInView={reveal ? { opacity: 1, y: 0 } : undefined}
        viewport={{ once: true, margin: "-8%" }}
        transition={{ duration: 0.45 }}
      >
        <p className={`${vsfChapter} text-[#38BDF8]`}>
          {vsfSectionEyebrow(locale, "problem-solution")}
        </p>
        <h2
          className={`${vsfH2} mt-3 max-w-2xl text-white`}
          style={{ lineHeight: locale === "bn" ? 1.2 : 1.08 }}
        >
          {locale === "bn"
            ? "ভিডিওতে যা দেখলেন — এখানেও সেটাই, আরও স্পষ্টভাবে"
            : "What you saw in the ad — clearer on this page"}
        </h2>
        {painBlock ? (
          <div className="mt-10">
            <PainPanel block={painBlock} locale={locale} />
          </div>
        ) : null}
        {solutionBlock ? (
          <SolutionPanel
            block={solutionBlock}
            locale={locale}
            checkoutAnchorId={checkoutAnchorId}
          />
        ) : null}
        <ul className="mt-10 grid gap-3 sm:grid-cols-3">
          {(locale === "bn"
            ? ["সমস্যা বুঝেছেন", "ডেমো দেখেছেন", "এখন অর্ডার করুন"]
            : ["You felt the pain", "You saw the demo", "Order now"]
          ).map((step, i) => (
            <li
              key={step}
              className="flex items-center gap-2 rounded-xl border border-white/10 bg-white/6 px-4 py-3 font-display text-[12px] font-extrabold uppercase tracking-[0.1em] text-white/90"
            >
              {i === 0 ? (
                <X className="h-4 w-4 text-[#EF4444]" aria-hidden />
              ) : (
                <Check className="h-4 w-4 text-[#FACC15]" aria-hidden />
              )}
              {step}
            </li>
          ))}
        </ul>
      </motion.div>
    </VsfSectionShell>
  );
}
