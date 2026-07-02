"use client";

import { motion, useReducedMotion } from "framer-motion";
import { ArrowRight, MessageCircle, ShoppingBag, Sprout } from "lucide-react";
import type { LandingBlock, LandingThemeLocale } from "@/lib/landing-blocks";
import type { LandingSettings } from "@/components/landing/types";
import { BoceSectionShell } from "./BoceSectionShell";
import { boceChapter, boceCtaPrimary, boceCtaSecondary, boceH2 } from "./boce-layout";
import { boceAnimateEntrance, boceCheckoutHref, boceLeadingVar, boceSectionEyebrow } from "./boce-utils";

type Block = Extract<LandingBlock, { type: "cta" }>;

/**
 * Final Assurance CTA — paired primary (order) + secondary (WhatsApp)
 * close. By this point the buyer has seen product, sourcing, packs,
 * benefits, proof, urgency, and checkout — this section closes warmly
 * with a confidence ribbon and a soft escalation path.
 *
 * Sits on the glow surface so the page ends with warmth rather than
 * fading into a flat band. Inline assurance row underlines the
 * commerce guarantees one final time.
 */
export function BoceFinalAssurance({
  block,
  settings,
  checkoutAnchorId,
  locale,
  preview,
  previewViewport,
}: {
  block: Block;
  settings: LandingSettings;
  checkoutAnchorId: string | null;
  locale: LandingThemeLocale;
  preview?: boolean;
  previewViewport?: "mobile" | "desktop";
}) {
  const reduced = useReducedMotion();
  const animate = boceAnimateEntrance(preview, reduced, previewViewport);
  const leading = boceLeadingVar(locale);
  const href = boceCheckoutHref(checkoutAnchorId);
  const waDigits = settings.whatsappNumber.replace(/\D/g, "");
  const waHref = `https://wa.me/${waDigits}`;
  const waLabel = locale === "bn" ? "WhatsApp এ প্রশ্ন করুন" : "Ask on WhatsApp";

  return (
    <BoceSectionShell tone="glow" breath>
      <motion.div
        className="mx-auto max-w-3xl text-center"
        data-maslama-vc="final-assurance"
        initial={animate ? { opacity: 0, y: 18 } : false}
        whileInView={animate ? { opacity: 1, y: 0 } : undefined}
        viewport={{ once: true, margin: "-80px" }}
        transition={{ duration: 0.55, ease: "easeOut" }}
      >
        <p className={`${boceChapter} justify-center`}>
          <Sprout className="h-3.5 w-3.5" aria-hidden />
          {boceSectionEyebrow(locale, "final-assurance")}
        </p>
        <h2
          className={`${boceH2} mt-3 text-balance`}
          style={{ lineHeight: locale === "bn" ? 1.22 : 1.1 }}
        >
          {block.heading}
        </h2>
        {block.body ? (
          <p
            className="mx-auto mt-5 max-w-2xl whitespace-pre-wrap text-[var(--lp-muted)]"
            style={{ fontSize: "var(--lp-text-lg)", lineHeight: leading }}
          >
            {block.body}
          </p>
        ) : null}

        <div className="mt-9 flex flex-col items-center justify-center gap-3 sm:flex-row sm:gap-4">
          <a href={href} className={boceCtaPrimary}>
            <ShoppingBag className="h-4 w-4" aria-hidden />
            {block.ctaLabel}
            <ArrowRight
              className="ml-1 h-4 w-4 transition-transform group-hover:translate-x-0.5"
              aria-hidden
            />
          </a>
          <a
            href={waHref}
            target="_blank"
            rel="noopener noreferrer"
            className={boceCtaSecondary}
          >
            <MessageCircle className="h-4 w-4" aria-hidden />
            {waLabel}
          </a>
        </div>

        <div className="mt-7 flex flex-wrap items-center justify-center gap-x-3 gap-y-1.5 text-[11.5px] font-bold uppercase tracking-[0.14em] text-[var(--lp-muted)]">
          <span className="inline-flex items-center gap-1.5">
            <span
              className="inline-block h-1.5 w-1.5 rounded-full bg-[var(--lp-primary)]"
              aria-hidden
            />
            {locale === "bn" ? "Cash on Delivery" : "Cash on Delivery"}
          </span>
          <span aria-hidden>·</span>
          <span className="inline-flex items-center gap-1.5">
            <span
              className="inline-block h-1.5 w-1.5 rounded-full bg-[var(--lp-accent)]"
              aria-hidden
            />
            {locale === "bn" ? "ফ্রেশনেস গ্যারান্টি" : "Freshness guarantee"}
          </span>
          <span aria-hidden>·</span>
          <span className="inline-flex items-center gap-1.5">
            <span
              className="inline-block h-1.5 w-1.5 rounded-full bg-[var(--lp-primary)]"
              aria-hidden
            />
            {locale === "bn" ? "১০০% অর্গানিক" : "100% organic"}
          </span>
        </div>
      </motion.div>
    </BoceSectionShell>
  );
}
