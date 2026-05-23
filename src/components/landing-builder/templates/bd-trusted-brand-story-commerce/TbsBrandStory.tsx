"use client";

import { motion, useReducedMotion } from "framer-motion";
import { HandHeart, MapPin, Sparkles, Users } from "lucide-react";
import type { LandingBlock, LandingThemeLocale } from "@/lib/landing-blocks";
import { LandingMediaSlot } from "@/components/landing-builder/LandingMediaSlot";
import { TbsSectionShell } from "./TbsSectionShell";
import { tbsChapter, tbsH2, tbsLead } from "./tbs-layout";
import { tbsLeadingVar, tbsSectionEyebrow, tbsSplitBody } from "./tbs-utils";

type Block = Extract<LandingBlock, { type: "image-text" }>;

export function TbsBrandStory({
  block,
  locale,
  previewViewport,
}: {
  block: Block;
  locale: LandingThemeLocale;
  previewViewport?: "mobile" | "desktop";
}) {
  const reduced = useReducedMotion();
  const leading = tbsLeadingVar(locale);
  const { lead, rest } = tbsSplitBody(block.body);
  const imageOnRight = (block.side ?? "right") === "right";
  const compact = previewViewport === "mobile";

  const storyTags =
    locale === "bn"
      ? [
          { icon: MapPin, label: "নিজস্ব উৎস · স্বচ্ছ সাপ্লাই চেইন" },
          { icon: HandHeart, label: "হাতে তৈরি · সীমিত ব্যাচ" },
          { icon: Users, label: "পরিবার-চালিত ব্র্যান্ড" },
        ]
      : [
          { icon: MapPin, label: "Own sourcing · transparent supply" },
          { icon: HandHeart, label: "Handcrafted · limited batches" },
          { icon: Users, label: "Family-run brand" },
        ];

  const timeline =
    locale === "bn"
      ? [
          { step: "০১", title: "উৎপত্তি", body: "ছোট রান্নাঘর থেকে — পরিবারের রেসিপি ও যত্ন।" },
          { step: "০২", title: "প্রসেস", body: "প্রতিটি ব্যাচ আলাদাভাবে তৈরি, চেক ও প্যাক।" },
          { step: "০৩", title: "আপনার কাছে", body: "স্বচ্ছ প্যাকেজিং সহ নির্ভরযোগ্য ডেলিভারি।" },
        ]
      : [
          { step: "01", title: "Origin", body: "From a small kitchen — family recipes and care." },
          { step: "02", title: "Process", body: "Each batch made, checked, and packed separately." },
          { step: "03", title: "To you", body: "Reliable delivery with transparent packaging." },
        ];

  const figure = (
    <motion.div
      className="relative w-full min-w-0"
      initial={reduced ? false : { opacity: 0, scale: 0.97 }}
      whileInView={{ opacity: 1, scale: 1 }}
      viewport={{ once: true, margin: "-80px" }}
      transition={{ duration: 0.6, ease: "easeOut" }}
    >
      <LandingMediaSlot
        slot="tbs.story.figure"
        src={block.imageUrl?.trim() || null}
        alt=""
        className="w-full"
        objectFit={block.imageObjectFit}
        objectPosition={block.imageObjectPosition}
      />
      <div
        className="pointer-events-none absolute -inset-3 -z-10 rounded-[32px] bg-[radial-gradient(ellipse_60%_55%_at_70%_30%,color-mix(in_srgb,#F59E0B_18%,transparent),transparent_70%)]"
        aria-hidden
      />
      <ul
        className={
          compact
            ? "mt-5 grid gap-2.5"
            : `absolute z-10 hidden flex-col gap-2.5 md:flex ${
                imageOnRight ? "md:-left-6 md:top-10" : "md:-right-6 md:top-10"
              }`
        }
      >
        {storyTags.map(({ icon: Icon, label }) => (
          <li
            key={label}
            className="flex items-center gap-2.5 rounded-2xl border border-[color-mix(in_srgb,#166534_16%,#E7E5E4)] bg-white/96 px-3.5 py-2 text-[12px] font-semibold text-[#1C1917] shadow-[0_12px_28px_-14px_rgba(22,101,52,0.2)] backdrop-blur-sm"
          >
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#166534] text-white">
              <Icon className="h-3.5 w-3.5" aria-hidden />
            </span>
            <span className="leading-tight">{label}</span>
          </li>
        ))}
      </ul>
      <div
        className={`absolute z-10 hidden items-center gap-2 rounded-full bg-[#F59E0B] px-3.5 py-1.5 text-[11px] font-bold uppercase tracking-[0.14em] text-[#1C1917] shadow-[0_10px_22px_-8px_rgba(245,158,11,0.45)] md:inline-flex ${
          imageOnRight ? "md:-right-3 md:bottom-8" : "md:-left-3 md:bottom-8"
        }`}
      >
        <Sparkles className="h-3 w-3" aria-hidden />
        {locale === "bn" ? "আসল ব্র্যান্ড গল্প" : "Real brand story"}
      </div>
    </motion.div>
  );

  const copy = (
    <motion.div
      className="min-w-0"
      initial={reduced ? false : { opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-80px" }}
      transition={{ duration: 0.55, ease: "easeOut" }}
    >
      <p className={tbsChapter}>
        <HandHeart className="h-3.5 w-3.5" aria-hidden />
        {tbsSectionEyebrow(locale, "brand-story")}
      </p>
      {block.heading ? (
        <h2 className={`${tbsH2} mt-3`} style={{ lineHeight: locale === "bn" ? 1.22 : 1.1 }}>
          {block.heading}
        </h2>
      ) : null}
      {lead ? (
        <p className={`${tbsLead} mt-5`} style={{ lineHeight: leading }}>
          {lead}
        </p>
      ) : null}
      {rest ? (
        <div
          className="mt-6 max-w-prose whitespace-pre-wrap border-l-[3px] border-[#F59E0B] pl-5 text-[#44403C]"
          style={{ fontSize: "var(--lp-text-base)", lineHeight: leading }}
        >
          {rest}
        </div>
      ) : null}
      <ol className="mt-8 grid gap-3 sm:grid-cols-3">
        {timeline.map((t) => (
          <li
            key={t.step}
            className="flex flex-col gap-2 rounded-2xl border border-[color-mix(in_srgb,#166534_12%,#E7E5E4)] bg-white p-4 shadow-[0_2px_8px_rgba(28,25,23,0.04)]"
          >
            <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-[#166534] font-display text-[11px] font-bold text-white">
              {t.step}
            </span>
            <p className="font-display text-[14px] font-bold text-[#1C1917]">{t.title}</p>
            <p className="text-[12.5px] leading-snug text-[#78716C]">{t.body}</p>
          </li>
        ))}
      </ol>
    </motion.div>
  );

  return (
    <TbsSectionShell tone="cream" breath>
      <div
        data-maslama-vc="brand-story"
        className={
          compact
            ? "flex flex-col gap-10"
            : "grid items-center gap-12 lg:grid-cols-12 lg:gap-16"
        }
      >
        {imageOnRight ? (
          <>
            <div className={compact ? "min-w-0" : "min-w-0 lg:col-span-6"}>
              {copy}
            </div>
            <div
              className={compact ? "min-w-0" : "relative min-w-0 lg:col-span-6 lg:pl-6"}
            >
              {figure}
            </div>
          </>
        ) : (
          <>
            <div
              className={compact ? "min-w-0" : "relative min-w-0 lg:col-span-6 lg:pr-6"}
            >
              {figure}
            </div>
            <div className={compact ? "min-w-0" : "min-w-0 lg:col-span-6"}>
              {copy}
            </div>
          </>
        )}
      </div>
    </TbsSectionShell>
  );
}
