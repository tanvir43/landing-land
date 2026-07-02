"use client";

import { motion, useReducedMotion } from "framer-motion";
import { Quote, Star, BadgeCheck, MessageCircle } from "lucide-react";
import type { LandingBlock, LandingThemeLocale } from "@/lib/landing-blocks";
import { LandingMediaSlot } from "@/components/landing-builder/LandingMediaSlot";
import { BoceSectionShell } from "./BoceSectionShell";
import { boceChapter, boceH2 } from "./boce-layout";
import { boceAnimateEntrance, boceLeadingVar, boceSectionEyebrow } from "./boce-utils";

type Block = Extract<LandingBlock, { type: "testimonials" }>;

function Stars({ n }: { n: number }) {
  const filled = Math.min(5, Math.max(0, Math.round(n)));
  return (
    <span className="inline-flex items-center gap-0.5" aria-label={`${filled} of 5 stars`}>
      {Array.from({ length: 5 }).map((_, i) => (
        <Star
          key={i}
          className={`h-3.5 w-3.5 ${
            i < filled
              ? "fill-[var(--lp-accent)] text-[var(--lp-accent)]"
              : "fill-transparent text-[color-mix(in_srgb,var(--lp-muted)_50%,transparent)]"
          }`}
          aria-hidden
        />
      ))}
    </span>
  );
}

/**
 * Fresh Proof Wall — large customer visuals + dense social proof.
 *
 * Layout:
 *  - Lead testimonial gets a LARGE 4∶3 photo card on the left (or full
 *    width on mobile) — when no image is supplied, a typographic quote
 *    panel fills the same frame with a warm accent bloom.
 *  - The right rail packs THREE compact review cards in a vertical
 *    stack on desktop (collapsing to 2-up grid on tablet, 1-up on
 *    phones) so the page communicates DENSITY of trust at a glance.
 *  - An aside caption ("Verified buyers · N reviews") sits beside the
 *    heading to ground scale instantly.
 *
 * Designed for BD F-commerce buyers who scroll fast on phones — every
 * card carries verified-buyer iconography, star ratings, and a short
 * locale note (city / type) instead of long quotes.
 */
export function BoceFreshProofWall({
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
  const animate = boceAnimateEntrance(preview, reduced, previewViewport);
  const leading = boceLeadingVar(locale);
  const compact = previewViewport === "mobile";
  const items = block.items;
  if (items.length === 0) return null;

  const [first, ...rest] = items;
  const topThree = rest.slice(0, 3);
  const overflow = rest.slice(3);

  return (
    <BoceSectionShell tone="leaf" breath>
      <div data-maslama-vc="fresh-proof">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between sm:gap-8">
          <div className="min-w-0">
            <p className={boceChapter}>
              <Quote className="h-3.5 w-3.5" aria-hidden />
              {boceSectionEyebrow(locale, "fresh-proof")}
            </p>
            {block.heading ? (
              <h2 className={`${boceH2} mt-3`} style={{ lineHeight: locale === "bn" ? 1.22 : 1.1 }}>
                {block.heading}
              </h2>
            ) : null}
          </div>
          {block.asideCaption ? (
            <div className="inline-flex items-center gap-2 self-start rounded-full border border-[color-mix(in_srgb,var(--lp-primary)_22%,var(--lp-border))] bg-[var(--lp-surface)] px-3 py-1.5 text-[12.5px] font-bold text-[var(--lp-text)] shadow-[0_2px_6px_rgba(15,23,42,0.05)] sm:self-end">
              <BadgeCheck className="h-3.5 w-3.5 text-[var(--lp-accent)]" aria-hidden />
              {block.asideCaption}
            </div>
          ) : null}
        </div>

        <div
          className={
            compact
              ? "mt-10 flex flex-col gap-5"
              : "mt-12 grid gap-6 lg:grid-cols-12 lg:gap-8"
          }
        >
          {first ? (
            <FeatureReview review={first} leading={leading} locale={locale} animate={animate} />
          ) : null}

          {topThree.length > 0 ? (
            <ul
              className={
                compact
                  ? "flex flex-col gap-4"
                  : "min-w-0 lg:col-span-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-1"
              }
            >
              {topThree.map((it, i) => (
                <ReviewCard
                  key={i}
                  review={it}
                  leading={leading}
                  animate={animate}
                  index={i + 1}
                />
              ))}
            </ul>
          ) : null}
        </div>

        {/* Overflow reviews — dense bottom band signals abundance */}
        {overflow.length > 0 ? (
          <div className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {overflow.map((it, i) => (
              <CompactReview key={i} review={it} leading={leading} animate={animate} index={i} />
            ))}
          </div>
        ) : null}

        {/* WhatsApp soft-escalation row */}
        <div className="mt-10 flex flex-col items-center gap-3 text-center sm:flex-row sm:justify-center sm:gap-4">
          <p className="text-[12.5px] font-semibold text-[var(--lp-muted)]">
            {locale === "bn"
              ? "অর্ডারের আগে আরো ছবি/রিভিউ দেখতে চান?"
              : "Want to see more buyer photos before ordering?"}
          </p>
          <span className="inline-flex items-center gap-2 rounded-full bg-[var(--lp-primary)] px-4 py-2 text-[12px] font-bold text-[var(--lp-primary-ink)] shadow-[0_8px_18px_-6px_color-mix(in_srgb,var(--lp-primary)_55%,transparent)]">
            <MessageCircle className="h-3.5 w-3.5" aria-hidden />
            {locale === "bn" ? "WhatsApp এ দেখুন" : "View on WhatsApp"}
          </span>
        </div>
      </div>
    </BoceSectionShell>
  );
}

function FeatureReview({
  review,
  leading,
  locale,
  animate,
}: {
  review: Extract<LandingBlock, { type: "testimonials" }>["items"][number];
  leading: string;
  locale: LandingThemeLocale;
  animate: boolean;
}) {
  const hasImage = Boolean(review.imageUrl?.trim());
  const rating = review.rating ?? 5;
  return (
    <motion.article
      className="min-w-0 overflow-hidden rounded-3xl border border-[color-mix(in_srgb,var(--lp-primary)_18%,var(--lp-border))] bg-[var(--lp-surface)] shadow-[0_22px_44px_-22px_color-mix(in_srgb,var(--lp-primary)_30%,transparent)] lg:col-span-6"
      initial={animate ? { opacity: 0, y: 18 } : false}
      whileInView={animate ? { opacity: 1, y: 0 } : undefined}
      viewport={{ once: true, margin: "-80px" }}
      transition={{ duration: 0.55, ease: "easeOut" }}
    >
      {hasImage ? (
        <LandingMediaSlot
          slot="boce.proof.review"
          src={review.imageUrl!}
          alt={review.name || ""}
          className="w-full !rounded-none !border-0 !border-b"
        />
      ) : (
        <div
          className="relative flex aspect-[4/3] w-full items-center justify-center bg-[radial-gradient(ellipse_60%_50%_at_50%_30%,color-mix(in_srgb,var(--lp-accent)_22%,transparent),transparent_70%),color-mix(in_srgb,var(--lp-primary)_6%,var(--lp-surface-alt))]"
          aria-hidden
        >
          <Quote className="h-20 w-20 text-[var(--lp-primary)]/18" aria-hidden />
          <span className="absolute right-4 top-4 inline-flex items-center gap-1 rounded-full bg-[var(--lp-accent)] px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-[0.14em] text-[var(--lp-accent-ink)]">
            {locale === "bn" ? "শীর্ষ রিভিউ" : "Top review"}
          </span>
        </div>
      )}
      <div className="p-5 sm:p-6">
        <div className="flex items-center justify-between">
          <Stars n={rating} />
          <span className="inline-flex items-center gap-1 text-[11px] font-bold uppercase tracking-[0.14em] text-[var(--lp-primary)]">
            <BadgeCheck className="h-3 w-3" aria-hidden />
            {locale === "bn" ? "ভেরিফায়েড" : "Verified"}
          </span>
        </div>
        {!hasImage && review.body ? (
          <p
            className="mt-3 text-[var(--lp-text)]"
            style={{ fontSize: "var(--lp-text-base)", lineHeight: leading }}
          >
            “{review.body}”
          </p>
        ) : null}
        {review.name ? (
          <div className="mt-4 flex items-center gap-2 text-sm">
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-[var(--lp-primary)] text-[11px] font-extrabold text-[var(--lp-primary-ink)]">
              {review.name.trim().charAt(0)}
            </span>
            <span className="font-bold text-[var(--lp-text)]">{review.name}</span>
          </div>
        ) : null}
      </div>
    </motion.article>
  );
}

function ReviewCard({
  review,
  leading,
  animate,
  index,
}: {
  review: Extract<LandingBlock, { type: "testimonials" }>["items"][number];
  leading: string;
  animate: boolean;
  index: number;
}) {
  const hasImage = Boolean(review.imageUrl?.trim());
  const rating = review.rating ?? 5;
  return (
    <motion.li
      className="flex h-full flex-col overflow-hidden rounded-3xl border border-[color-mix(in_srgb,var(--lp-primary)_14%,var(--lp-border))] bg-[var(--lp-surface)] shadow-[0_2px_6px_rgba(15,23,42,0.05)] transition hover:-translate-y-0.5 hover:shadow-[0_16px_34px_-16px_color-mix(in_srgb,var(--lp-primary)_28%,transparent)]"
      initial={animate ? { opacity: 0, y: 14 } : false}
      whileInView={animate ? { opacity: 1, y: 0 } : undefined}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.45, ease: "easeOut", delay: index * 0.05 }}
    >
      {hasImage ? (
        <LandingMediaSlot
          slot="boce.proof.review"
          src={review.imageUrl!}
          alt={review.name || ""}
          className="w-full !rounded-none !border-0 !border-b"
        />
      ) : null}
      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-center justify-between gap-3">
          <Stars n={rating} />
          <BadgeCheck className="h-3.5 w-3.5 text-[var(--lp-accent)]" aria-hidden />
        </div>
        {!hasImage && review.body ? (
          <p
            className="mt-3 flex-1 text-[var(--lp-text)]"
            style={{ fontSize: "var(--lp-text-sm)", lineHeight: leading }}
          >
            “{review.body}”
          </p>
        ) : (
          <div className="mt-3 flex-1" />
        )}
        {review.name ? (
          <p className="mt-4 text-[12px] font-bold text-[var(--lp-muted)]">{review.name}</p>
        ) : null}
      </div>
    </motion.li>
  );
}

function CompactReview({
  review,
  leading,
  animate,
  index,
}: {
  review: Extract<LandingBlock, { type: "testimonials" }>["items"][number];
  leading: string;
  animate: boolean;
  index: number;
}) {
  const rating = review.rating ?? 5;
  return (
    <motion.div
      className="rounded-2xl border border-[color-mix(in_srgb,var(--lp-primary)_14%,var(--lp-border))] bg-[var(--lp-surface)] p-4"
      initial={animate ? { opacity: 0, y: 10 } : false}
      whileInView={animate ? { opacity: 1, y: 0 } : undefined}
      viewport={{ once: true, margin: "-40px" }}
      transition={{ duration: 0.4, ease: "easeOut", delay: index * 0.04 }}
    >
      <div className="flex items-center justify-between gap-3">
        <Stars n={rating} />
        <BadgeCheck className="h-3 w-3 text-[var(--lp-primary)]" aria-hidden />
      </div>
      {review.body ? (
        <p
          className="mt-2 line-clamp-3 text-[12.5px] text-[var(--lp-text)]"
          style={{ lineHeight: leading }}
        >
          “{review.body}”
        </p>
      ) : null}
      {review.name ? (
        <p className="mt-3 text-[11px] font-bold uppercase tracking-[0.1em] text-[var(--lp-muted)]">
          {review.name}
        </p>
      ) : null}
    </motion.div>
  );
}
