"use client";

import { motion, useReducedMotion } from "framer-motion";
import { MessageCircle, Star, BadgeCheck } from "lucide-react";
import type { LandingBlock, LandingThemeLocale } from "@/lib/landing-blocks";
import { TbsSectionShell } from "./TbsSectionShell";
import { tbsChapter, tbsChatCard, tbsH2 } from "./tbs-layout";
import { tbsAnimateEntrance, tbsLeadingVar, tbsSectionEyebrow } from "./tbs-utils";

type Block = Extract<LandingBlock, { type: "testimonials" }>;

function Stars({ n }: { n: number }) {
  const filled = Math.min(5, Math.max(0, Math.round(n)));
  return (
    <span className="inline-flex items-center gap-0.5" aria-label={`${filled} of 5 stars`}>
      {Array.from({ length: 5 }).map((_, i) => (
        <Star
          key={i}
          className={`h-3 w-3 ${
            i < filled ? "fill-[#F59E0B] text-[#F59E0B]" : "fill-transparent text-[#D6D3D1]"
          }`}
          aria-hidden
        />
      ))}
    </span>
  );
}

/**
 * Messenger-style review thread — visually distinct from BOCE's large photo proof wall.
 */
export function TbsReviewShowcase({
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
  const animate = tbsAnimateEntrance(preview, reduced, previewViewport);
  const leading = tbsLeadingVar(locale);
  const items = block.items.filter((it) => it.name?.trim() || it.body?.trim());
  if (items.length === 0) return null;

  return (
    <TbsSectionShell tone="cream" breath>
      <div data-maslama-vc="customer-reviews">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div className="min-w-0">
            <p className={tbsChapter}>
              <MessageCircle className="h-3.5 w-3.5" aria-hidden />
              {tbsSectionEyebrow(locale, "customer-reviews")}
            </p>
            {block.heading ? (
              <h2 className={`${tbsH2} mt-3`} style={{ lineHeight: locale === "bn" ? 1.22 : 1.1 }}>
                {block.heading}
              </h2>
            ) : null}
          </div>
          {block.asideCaption ? (
            <p className="text-[12px] font-medium text-[#78716C] sm:text-right">{block.asideCaption}</p>
          ) : null}
        </div>

        <ul
          className="mt-8 flex gap-4 overflow-x-auto pb-2 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:gap-5"
          aria-label={locale === "bn" ? "ক্রেতার মেসেজ" : "Buyer messages"}
        >
          {items.map((review, i) => (
            <MessengerBubble
              key={`${review.name}-${i}`}
              review={review}
              leading={leading}
              animate={animate}
              index={i}
              locale={locale}
            />
          ))}
        </ul>

        <div className="mt-8 flex flex-col items-center gap-3 rounded-[20px] border border-[color-mix(in_srgb,#166534_12%,#E7E5E4)] bg-[#FEFCE8] px-4 py-4 text-center sm:flex-row sm:justify-between sm:text-left">
          <p className="text-[12.5px] font-medium text-[#57534E]">
            {locale === "bn"
              ? "আরো রিভিউ ও ছবি দেখতে চান? আমাদের WhatsApp-এ লিখুন।"
              : "Want more buyer photos and reviews? Message us on WhatsApp."}
          </p>
          <span className="inline-flex items-center gap-2 rounded-full bg-[#166534] px-4 py-2.5 font-[family-name:var(--lp-font-display)] text-[12px] font-semibold text-white shadow-[0_10px_22px_-8px_rgba(22,101,52,0.45)]">
            <MessageCircle className="h-4 w-4" aria-hidden />
            {locale === "bn" ? "WhatsApp এ দেখুন" : "View on WhatsApp"}
          </span>
        </div>
      </div>
    </TbsSectionShell>
  );
}

function MessengerBubble({
  review,
  leading,
  animate,
  index,
  locale,
}: {
  review: Extract<LandingBlock, { type: "testimonials" }>["items"][number];
  leading: string;
  animate: boolean;
  index: number;
  locale: LandingThemeLocale;
}) {
  const rating = review.rating ?? 5;
  const initial = review.name?.trim().charAt(0).toUpperCase() || "?";

  return (
    <motion.li
      className={`${tbsChatCard} w-[min(88vw,19rem)] shrink-0 p-4 sm:w-[18.5rem]`}
      initial={animate ? { opacity: 0, x: 16 } : false}
      whileInView={animate ? { opacity: 1, x: 0 } : undefined}
      viewport={{ once: true, margin: "-40px" }}
      transition={{ duration: 0.4, ease: "easeOut", delay: index * 0.06 }}
    >
      <div className="flex items-start gap-3">
        <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#166534] font-[family-name:var(--lp-font-display)] text-sm font-bold text-white">
          {initial}
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center justify-between gap-2">
            {review.name ? (
              <span className="font-[family-name:var(--lp-font-display)] text-[13px] font-bold text-[#1C1917]">
                {review.name}
              </span>
            ) : null}
            <span className="inline-flex items-center gap-1 text-[10px] font-semibold uppercase tracking-[0.1em] text-[#166534]">
              <BadgeCheck className="h-3 w-3" aria-hidden />
              {locale === "bn" ? "ভেরিফায়েড" : "Verified"}
            </span>
          </div>
          <div className="mt-1">
            <Stars n={rating} />
          </div>
          {review.body ? (
            <p
              className="mt-3 text-[#44403C]"
              style={{ fontSize: "var(--lp-text-sm)", lineHeight: leading }}
            >
              {review.body}
            </p>
          ) : null}
          <p className="mt-2 text-[10.5px] font-medium text-[#A8A29E]">
            {locale === "bn" ? "Messenger · ক্রেতার বার্তা" : "Messenger · buyer message"}
          </p>
        </div>
      </div>
    </motion.li>
  );
}
