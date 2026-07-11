"use client";

import { motion, useReducedMotion } from "framer-motion";
import { Sprout, MapPin, Sun, Leaf } from "lucide-react";
import type { LandingBlock, LandingThemeLocale } from "@/lib/landing-blocks";
import { EditableText } from "@/components/landing-builder/edit/EditableText";
import { EditableMediaSlot } from "@/components/landing-builder/edit/EditableMediaSlot";
import { useEditController } from "@/components/landing-builder/edit/EditController";
import {
  AddItemButton,
  RemoveItemButton,
} from "@/components/landing-builder/edit/EditableItemControls";
import { BoceSectionShell } from "./BoceSectionShell";
import { boceChapter, boceH2 } from "./boce-layout";
import {
  boceAnimateEntrance,
  boceDefaultFreshnessTags,
  boceDefaultFreshnessTimeline,
  boceLeadingVar,
  boceResolveStringList,
  boceResolveTimeline,
  boceSectionEyebrow,
} from "./boce-utils";

type Block = Extract<LandingBlock, { type: "image-text"; body: string }>;

const TAG_ICONS = [MapPin, Sun, Sprout] as const;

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
  const editing = Boolean(useEditController());
  const imageOnRight = (block.side ?? "right") === "right";
  const compact = previewViewport === "mobile";

  const tagDefaults = boceDefaultFreshnessTags(locale);
  const farmTags = boceResolveStringList(block.trustChips, tagDefaults, editing);
  const timelineDefaults = boceDefaultFreshnessTimeline(locale);
  const timeline = boceResolveTimeline(block.timeline, timelineDefaults, editing);
  const certDefault = locale === "bn" ? "অর্গানিক সার্টিফাইড" : "Organic certified";
  const sectionEyebrowDefault = boceSectionEyebrow(locale, "freshness-source");

  const figure = (
    <motion.div
      className="relative w-full min-w-0"
      initial={animate ? { opacity: 0, scale: 0.97 } : false}
      whileInView={animate ? { opacity: 1, scale: 1 } : undefined}
      viewport={{ once: true, margin: "-80px" }}
      transition={{ duration: 0.6, ease: "easeOut" }}
    >
      <EditableMediaSlot
        blockId={block.id}
        slot="boce.freshness.farm"
        label="Farm / sourcing image"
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
        className="pointer-events-none absolute -inset-4 -z-10 rounded-[36px] bg-[radial-gradient(ellipse_60%_55%_at_70%_30%,color-mix(in_srgb,var(--lp-primary)_22%,transparent),transparent_70%)]"
        aria-hidden
      />

      <ul
        className={
          compact
            ? "mt-5 grid gap-2.5"
            : "absolute z-10 hidden flex-col gap-2.5 md:flex " +
              (imageOnRight ? "md:-left-6 md:top-8" : "md:-right-6 md:top-8")
        }
      >
        {farmTags.map(({ value, pathIndex }) => {
          const Icon = TAG_ICONS[pathIndex % TAG_ICONS.length] ?? MapPin;
          return (
            <li
              key={pathIndex}
              className="relative flex items-center gap-2.5 rounded-2xl border border-[color-mix(in_srgb,var(--lp-primary)_18%,var(--lp-border))] bg-[var(--lp-surface)]/96 px-3.5 py-2 text-[12px] font-bold text-[var(--lp-text)] shadow-[0_12px_28px_-14px_color-mix(in_srgb,var(--lp-primary)_35%,transparent)] backdrop-blur-sm"
            >
              <RemoveItemButton
                blockId={block.id}
                arrayPath="trustChips"
                index={pathIndex}
                variant="chip"
              />
              <span
                className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[var(--lp-primary)] text-[var(--lp-primary-ink)]"
                aria-hidden
              >
                <Icon className="h-3.5 w-3.5" />
              </span>
              <EditableText
                as="span"
                blockId={block.id}
                path={`trustChips.${pathIndex}`}
                value={value}
                placeholder="Farm tag"
                ariaLabel={`Farm tag ${pathIndex + 1}`}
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
            item="Farm tag"
            label="Add farm tag"
          />
        </div>
      ) : null}

      <div
        className={
          "absolute z-10 hidden items-center gap-2 rounded-full bg-[var(--lp-accent)] px-3.5 py-1.5 text-[11px] font-extrabold uppercase tracking-[0.14em] text-[var(--lp-accent-ink)] shadow-[0_10px_22px_-8px_color-mix(in_srgb,var(--lp-accent)_60%,transparent)] md:inline-flex " +
          (imageOnRight ? "md:-right-3 md:bottom-6" : "md:-left-3 md:bottom-6")
        }
      >
        <Leaf className="h-3 w-3" aria-hidden />
        <EditableText
          as="span"
          blockId={block.id}
          path="imageCaption"
          value={block.imageCaption?.trim() || certDefault}
          placeholder={certDefault}
          ariaLabel="Organic certified seal"
        />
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
        <EditableText
          as="span"
          blockId={block.id}
          path="sectionEyebrow"
          value={block.sectionEyebrow?.trim() || sectionEyebrowDefault}
          placeholder={sectionEyebrowDefault}
          ariaLabel="Freshness section eyebrow"
        />
      </p>
      <EditableText
        as="h2"
        blockId={block.id}
        path="heading"
        value={block.heading}
        hideWhenEmpty
        placeholder="Section heading"
        ariaLabel="Freshness heading"
        className={`${boceH2} mt-3`}
        style={{ lineHeight: locale === "bn" ? 1.22 : 1.1 }}
      />
      <EditableText
        as="div"
        blockId={block.id}
        path="body"
        value={block.body}
        multiline
        placeholder="Body copy"
        ariaLabel="Freshness body"
        className="mt-5 max-w-prose whitespace-pre-wrap text-[var(--lp-muted)]"
        style={{ fontSize: "var(--lp-text-base)", lineHeight: leading }}
      />

      <ol className="mt-8 grid gap-3 sm:grid-cols-3">
        {timeline.map((t, i) => (
          <li
            key={t.pathIndex}
            className="relative flex flex-col gap-2 rounded-2xl border border-[color-mix(in_srgb,var(--lp-primary)_14%,var(--lp-border))] bg-[var(--lp-surface)] p-4 shadow-[0_2px_6px_rgba(15,23,42,0.04)]"
          >
            <RemoveItemButton blockId={block.id} arrayPath="timeline" index={t.pathIndex} />
            <div className="flex items-center gap-2">
              <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-[var(--lp-primary)] font-display text-[11px] font-extrabold tabular-nums text-[var(--lp-primary-ink)]">
                {locale === "bn"
                  ? String(i + 1).replace(/[0-9]/g, (d) => "০১২৩৪৫৬৭৮৯"[Number(d)]!)
                  : String(i + 1).padStart(2, "0")}
              </span>
              {i < timeline.length - 1 ? (
                <span
                  className="hidden h-px flex-1 bg-[color-mix(in_srgb,var(--lp-primary)_25%,transparent)] sm:block"
                  aria-hidden
                />
              ) : null}
            </div>
            <EditableText
              as="p"
              blockId={block.id}
              path={`timeline.${t.pathIndex}.title`}
              value={t.title}
              placeholder="Step title"
              ariaLabel={`Timeline step ${t.pathIndex + 1} title`}
              className="font-display text-[14px] font-bold leading-tight text-[var(--lp-text)]"
            />
            <EditableText
              as="p"
              blockId={block.id}
              path={`timeline.${t.pathIndex}.body`}
              value={t.body}
              multiline
              placeholder="Step body"
              ariaLabel={`Timeline step ${t.pathIndex + 1} body`}
              className="text-[12.5px] leading-snug text-[var(--lp-muted)]"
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
