"use client";

import { motion, useReducedMotion } from "framer-motion";
import { Sprout, MapPin, Sun, Leaf } from "lucide-react";
import type { LandingBlock, LandingThemeLocale } from "@/lib/landing-blocks";
import { LandingMediaSlot } from "@/components/landing-builder/LandingMediaSlot";
import { BoceSectionShell } from "./BoceSectionShell";
import { boceChapter, boceH2 } from "./boce-layout";
import { boceAnimateEntrance, boceLeadingVar, boceSectionEyebrow, boceSplitBody } from "./boce-utils";

type Block = Extract<LandingBlock, { type: "image-text" }>;

/**
 * Freshness / Sourcing Section — premium "from farm to kitchen" trust story.
 *
 * Asymmetric layout (NOT a tidy 50/50 split): the farm/process photo
 * lives in a tall portrait frame with stacked floating "atmosphere" tags
 * (sourcing pin, sun-ripened, harvest hours) that drift over the edge.
 *
 * On the copy side, a 3-step "from gaach to ghor" timeline summarizes
 * the sourcing pipeline — Pick → Cold-chain → Door — without breaking
 * the reading flow. This is the section that builds organic credibility
 * for BD F-commerce buyers who've been burnt before.
 */
export function BoceFreshnessSourcing({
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
  const { lead, rest } = boceSplitBody(block.body);
  const imageOnRight = (block.side ?? "right") === "right";
  const compact = previewViewport === "mobile";

  const farmTags =
    locale === "bn"
      ? [
          { icon: MapPin, label: "নিজস্ব কৃষক, রংপুর + চাঁপাইনবাবগঞ্জ" },
          { icon: Sun, label: "সূর্যপাকা · প্রাকৃতিক স্বাদ" },
          { icon: Sprout, label: "অর্গানিক সার, জিরো কেমিক্যাল" },
        ]
      : [
          { icon: MapPin, label: "Own farmers · Rangpur + Chapainawabganj" },
          { icon: Sun, label: "Sun-ripened · natural sweetness" },
          { icon: Sprout, label: "Organic fertilizer, zero chemicals" },
        ];

  const timeline =
    locale === "bn"
      ? [
          { step: "০১", title: "গাছ থেকে পাড়া", body: "অভিজ্ঞ কৃষক, সঠিক পাকা অবস্থায় হাতে পাড়া।" },
          { step: "০২", title: "কোল্ড চেইন", body: "২৪ ঘণ্টায় টেম্পারেচার কন্ট্রোল্ড স্টোরেজে।" },
          { step: "০৩", title: "আপনার দরজায়", body: "প্যাক করে সর্বোচ্চ ৭২ ঘণ্টায় ডেলিভারি।" },
        ]
      : [
          { step: "01", title: "Hand-picked from tree", body: "Trained farmers harvest each piece at peak ripeness." },
          { step: "02", title: "Cold chain", body: "Reaches temperature-controlled storage within 24 hours." },
          { step: "03", title: "At your door", body: "Sealed and shipped to your home within 72 hours." },
        ];

  const figure = (
    <motion.div
      className="relative w-full min-w-0"
      initial={animate ? { opacity: 0, scale: 0.97 } : false}
      whileInView={animate ? { opacity: 1, scale: 1 } : undefined}
      viewport={{ once: true, margin: "-80px" }}
      transition={{ duration: 0.6, ease: "easeOut" }}
    >
      <LandingMediaSlot
        slot="boce.freshness.farm"
        src={block.imageUrl?.trim() || null}
        alt=""
        className="w-full"
        objectFit={block.imageObjectFit}
        objectPosition={block.imageObjectPosition}
      />

      {/* Decorative leaf bloom behind the figure */}
      <div
        className="pointer-events-none absolute -inset-4 -z-10 rounded-[36px] bg-[radial-gradient(ellipse_60%_55%_at_70%_30%,color-mix(in_srgb,var(--lp-primary)_22%,transparent),transparent_70%)]"
        aria-hidden
      />

      {/* Floating atmosphere tags — overlap design (mobile inlines below figure) */}
      <ul
        className={
          compact
            ? "mt-5 grid gap-2.5"
            : "absolute z-10 hidden flex-col gap-2.5 md:flex " +
              (imageOnRight ? "md:-left-6 md:top-8" : "md:-right-6 md:top-8")
        }
      >
        {farmTags.map(({ icon: Icon, label }) => (
          <li
            key={label}
            className="flex items-center gap-2.5 rounded-2xl border border-[color-mix(in_srgb,var(--lp-primary)_18%,var(--lp-border))] bg-[var(--lp-surface)]/96 px-3.5 py-2 text-[12px] font-bold text-[var(--lp-text)] shadow-[0_12px_28px_-14px_color-mix(in_srgb,var(--lp-primary)_35%,transparent)] backdrop-blur-sm"
          >
            <span
              className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[var(--lp-primary)] text-[var(--lp-primary-ink)]"
              aria-hidden
            >
              <Icon className="h-3.5 w-3.5" />
            </span>
            <span className="leading-tight">{label}</span>
          </li>
        ))}
      </ul>

      {/* Bottom corner harvest seal */}
      <div
        className={
          "absolute z-10 hidden items-center gap-2 rounded-full bg-[var(--lp-accent)] px-3.5 py-1.5 text-[11px] font-extrabold uppercase tracking-[0.14em] text-[var(--lp-accent-ink)] shadow-[0_10px_22px_-8px_color-mix(in_srgb,var(--lp-accent)_60%,transparent)] md:inline-flex " +
          (imageOnRight ? "md:-right-3 md:bottom-6" : "md:-left-3 md:bottom-6")
        }
      >
        <Leaf className="h-3 w-3" aria-hidden />
        {locale === "bn" ? "অর্গানিক সার্টিফাইড" : "Organic certified"}
      </div>
    </motion.div>
  );

  const copy = (
    <motion.div
      className="min-w-0"
      initial={animate ? { opacity: 0, y: 16 } : false}
      whileInView={animate ? { opacity: 1, y: 0 } : undefined}
      viewport={{ once: true, margin: "-80px" }}
      transition={{ duration: 0.55, ease: "easeOut" }}
    >
      <p className={boceChapter}>
        <Sprout className="h-3.5 w-3.5" aria-hidden />
        {boceSectionEyebrow(locale, "freshness-source")}
      </p>
      {block.heading ? (
        <h2 className={`${boceH2} mt-3`} style={{ lineHeight: locale === "bn" ? 1.22 : 1.1 }}>
          {block.heading}
        </h2>
      ) : null}
      {lead ? (
        <p
          className="mt-5 max-w-prose text-[var(--lp-text)]"
          style={{ fontSize: "var(--lp-text-lg)", lineHeight: leading }}
        >
          {lead}
        </p>
      ) : null}
      {rest ? (
        <p
          className="mt-4 max-w-prose whitespace-pre-wrap text-[var(--lp-muted)]"
          style={{ fontSize: "var(--lp-text-base)", lineHeight: leading }}
        >
          {rest}
        </p>
      ) : null}

      {/* 3-step timeline — Pick → Cold-chain → Door */}
      <ol className="mt-8 grid gap-3 sm:grid-cols-3">
        {timeline.map((t, i) => (
          <li
            key={t.step}
            className="relative flex flex-col gap-2 rounded-2xl border border-[color-mix(in_srgb,var(--lp-primary)_14%,var(--lp-border))] bg-[var(--lp-surface)] p-4 shadow-[0_2px_6px_rgba(15,23,42,0.04)]"
          >
            <div className="flex items-center gap-2">
              <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-[var(--lp-primary)] font-display text-[11px] font-extrabold tabular-nums text-[var(--lp-primary-ink)]">
                {t.step}
              </span>
              {i < timeline.length - 1 ? (
                <span
                  className="hidden h-px flex-1 bg-[color-mix(in_srgb,var(--lp-primary)_25%,transparent)] sm:block"
                  aria-hidden
                />
              ) : null}
            </div>
            <p className="font-display text-[14px] font-bold leading-tight text-[var(--lp-text)]">
              {t.title}
            </p>
            <p className="text-[12.5px] leading-snug text-[var(--lp-muted)]">{t.body}</p>
          </li>
        ))}
      </ol>
    </motion.div>
  );

  return (
    <BoceSectionShell tone="cream" breath>
      <div
        data-maslama-vc="freshness-source"
        className={
          compact
            ? "flex flex-col gap-10"
            : "grid items-center gap-12 lg:grid-cols-12 lg:gap-16"
        }
      >
        {imageOnRight ? (
          <>
            <div className={compact ? "min-w-0" : "min-w-0 lg:col-span-6 lg:order-1"}>{copy}</div>
            <div
              className={
                compact
                  ? "min-w-0"
                  : "relative min-w-0 lg:col-span-6 lg:order-2 lg:pl-6"
              }
            >
              {figure}
            </div>
          </>
        ) : (
          <>
            <div
              className={
                compact
                  ? "min-w-0"
                  : "relative min-w-0 lg:col-span-6 lg:order-1 lg:pr-6"
              }
            >
              {figure}
            </div>
            <div className={compact ? "min-w-0" : "min-w-0 lg:col-span-6 lg:order-2"}>{copy}</div>
          </>
        )}
      </div>
    </BoceSectionShell>
  );
}
