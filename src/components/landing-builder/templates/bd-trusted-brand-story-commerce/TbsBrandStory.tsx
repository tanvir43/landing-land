"use client";

import { motion, useReducedMotion } from "framer-motion";
import { HandHeart, MapPin, Sparkles, Users } from "lucide-react";
import type { LandingBlock, LandingThemeLocale } from "@/lib/landing-blocks";
import { EditableText } from "@/components/landing-builder/edit/EditableText";
import { EditableMediaSlot } from "@/components/landing-builder/edit/EditableMediaSlot";
import { useEditController } from "@/components/landing-builder/edit/EditController";
import {
  AddItemButton,
  RemoveItemButton,
} from "@/components/landing-builder/edit/EditableItemControls";
import { TbsSectionShell } from "./TbsSectionShell";
import { tbsChapter, tbsH2, tbsLead } from "./tbs-layout";
import {
  tbsDefaultStoryTags,
  tbsDefaultStoryTimeline,
  tbsLeadingVar,
  tbsResolveStringList,
  tbsResolveTimeline,
  tbsSectionEyebrow,
  tbsSplitBody,
} from "./tbs-utils";

type Block = Extract<LandingBlock, { type: "image-text"; body: string }>;

const TAG_ICONS = [MapPin, HandHeart, Users] as const;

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
  const editing = Boolean(useEditController());
  const leading = tbsLeadingVar(locale);
  const { lead, rest } = tbsSplitBody(block.body);
  const imageOnRight = (block.side ?? "right") === "right";
  const compact = previewViewport === "mobile";

  const tagDefaults = tbsDefaultStoryTags(locale);
  const farmTags = tbsResolveStringList(block.trustChips, tagDefaults, editing);
  const timelineDefaults = tbsDefaultStoryTimeline(locale);
  const timeline = tbsResolveTimeline(block.timeline, timelineDefaults, editing);
  const sealDefault = locale === "bn" ? "আসল ব্র্যান্ড গল্প" : "Real brand story";
  const sectionEyebrowDefault = tbsSectionEyebrow(locale, "brand-story");

  const figure = (
    <motion.div
      className="relative w-full min-w-0"
      initial={reduced ? false : { opacity: 0, scale: 0.97 }}
      whileInView={{ opacity: 1, scale: 1 }}
      viewport={{ once: true, margin: "-80px" }}
      transition={{ duration: 0.6, ease: "easeOut" }}
    >
      <EditableMediaSlot
        blockId={block.id}
        slot="tbs.story.figure"
        label="Brand story image"
        src={block.imageUrl?.trim() || null}
        alt=""
        className="w-full"
        objectFit={block.imageObjectFit}
        objectPosition={block.imageObjectPosition}
        urlPath="imageUrl"
        imageIdPath="imageTenantImageId"
        fitPath="imageObjectFit"
        positionPath="imageObjectPosition"
        currentImageId={block.imageTenantImageId}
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
        {farmTags.map(({ value, pathIndex }) => {
          const Icon = TAG_ICONS[pathIndex % TAG_ICONS.length] ?? MapPin;
          return (
            <li
              key={pathIndex}
              className="relative flex items-center gap-2.5 rounded-2xl border border-[color-mix(in_srgb,#166534_16%,#E7E5E4)] bg-white/96 px-3.5 py-2 text-[12px] font-semibold text-[#1C1917] shadow-[0_12px_28px_-14px_rgba(22,101,52,0.2)] backdrop-blur-sm"
            >
              <RemoveItemButton
                blockId={block.id}
                arrayPath="trustChips"
                index={pathIndex}
                variant="chip"
              />
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#166534] text-white">
                <Icon className="h-3.5 w-3.5" aria-hidden />
              </span>
              <EditableText
                as="span"
                blockId={block.id}
                path={`trustChips.${pathIndex}`}
                value={value}
                placeholder="Story tag"
                ariaLabel={`Story tag ${pathIndex + 1}`}
                className="leading-tight"
                removable={false}
              />
            </li>
          );
        })}
      </ul>
      {editing ? (
        <div className="mt-3 flex justify-start">
          <AddItemButton
            blockId={block.id}
            arrayPath="trustChips"
            item="Story tag"
            label="Add story tag"
          />
        </div>
      ) : null}
      <div
        className={`absolute z-10 hidden items-center gap-2 rounded-full bg-[#F59E0B] px-3.5 py-1.5 text-[11px] font-bold uppercase tracking-[0.14em] text-[#1C1917] shadow-[0_10px_22px_-8px_rgba(245,158,11,0.45)] md:inline-flex ${
          imageOnRight ? "md:-right-3 md:bottom-8" : "md:-left-3 md:bottom-8"
        }`}
      >
        <Sparkles className="h-3 w-3" aria-hidden />
        <EditableText
          as="span"
          blockId={block.id}
          path="imageCaption"
          value={block.imageCaption?.trim() || sealDefault}
          placeholder={sealDefault}
          ariaLabel="Brand story seal"
        />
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
        <EditableText
          as="span"
          blockId={block.id}
          path="sectionEyebrow"
          value={block.sectionEyebrow?.trim() || sectionEyebrowDefault}
          placeholder={sectionEyebrowDefault}
          ariaLabel="Brand story section eyebrow"
        />
      </p>
      {block.heading?.trim() || editing ? (
        <EditableText
          as="h2"
          blockId={block.id}
          path="heading"
          value={block.heading}
          hideWhenEmpty={!editing}
          placeholder="Section heading"
          ariaLabel="Brand story heading"
          className={`${tbsH2} mt-3`}
          style={{ lineHeight: locale === "bn" ? 1.22 : 1.1 }}
        />
      ) : null}
      {editing ? (
        <EditableText
          as="div"
          blockId={block.id}
          path="body"
          value={block.body}
          multiline
          placeholder="Body copy (blank line separates lead paragraph)"
          ariaLabel="Brand story body"
          className={`${tbsLead} mt-5 whitespace-pre-wrap`}
          style={{ lineHeight: leading }}
        />
      ) : (
        <>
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
        </>
      )}
      <ol className="mt-8 grid gap-3 sm:grid-cols-3">
        {timeline.map((t, i) => (
          <li
            key={t.pathIndex}
            className="relative flex flex-col gap-2 rounded-2xl border border-[color-mix(in_srgb,#166534_12%,#E7E5E4)] bg-white p-4 shadow-[0_2px_8px_rgba(28,25,23,0.04)]"
          >
            <RemoveItemButton blockId={block.id} arrayPath="timeline" index={t.pathIndex} />
            <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-[#166534] font-display text-[11px] font-bold text-white">
              {locale === "bn"
                ? String(i + 1).replace(/[0-9]/g, (d) => "০১২৩৪৫৬৭৮৯"[Number(d)]!)
                : String(i + 1).padStart(2, "0")}
            </span>
            <EditableText
              as="p"
              blockId={block.id}
              path={`timeline.${t.pathIndex}.title`}
              value={t.title}
              placeholder="Step title"
              ariaLabel={`Timeline step ${t.pathIndex + 1} title`}
              className="font-display text-[14px] font-bold text-[#1C1917]"
            />
            <EditableText
              as="p"
              blockId={block.id}
              path={`timeline.${t.pathIndex}.body`}
              value={t.body}
              multiline
              placeholder="Step body"
              ariaLabel={`Timeline step ${t.pathIndex + 1} body`}
              className="text-[12.5px] leading-snug text-[#78716C]"
            />
          </li>
        ))}
      </ol>
      {editing ? (
        <div className="mt-3 flex justify-start">
          <AddItemButton
            blockId={block.id}
            arrayPath="timeline"
            item={{ title: "Step title", body: "Step body" }}
            label="Add timeline step"
          />
        </div>
      ) : null}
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
            <div className={compact ? "min-w-0" : "min-w-0 lg:col-span-6"}>{copy}</div>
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
            <div className={compact ? "min-w-0" : "min-w-0 lg:col-span-6"}>{copy}</div>
          </>
        )}
      </div>
    </TbsSectionShell>
  );
}
