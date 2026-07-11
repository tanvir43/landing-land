"use client";

import { motion, useReducedMotion } from "framer-motion";
import type { LandingBlock, LandingThemeLocale } from "@/lib/landing-blocks";
import { EditableText } from "@/components/landing-builder/edit/EditableText";
import { EditableMediaSlot } from "@/components/landing-builder/edit/EditableMediaSlot";
import { EditableImageCaption } from "@/components/landing-builder/edit/EditableImageCaption";
import { useEditController } from "@/components/landing-builder/edit/EditController";
import { csfBody, csfChapter, csfH2, csfLead } from "./csf-layout";
import { csfChapterLabel, csfLeadingVar, csfPainEyebrow, csfSplitBody } from "./csf-utils";

type Block = Extract<LandingBlock, { type: "image-text"; body: string }>;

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
  const editing = Boolean(useEditController());
  const { lead, rest } = csfSplitBody(block.body);
  const imageFirst = block.side !== "right";

  const visual = (
    <>
      <EditableMediaSlot
        blockId={block.id}
        slot="csf.problem.visual"
        label="Problem visual"
        src={block.imageUrl?.trim() || null}
        alt=""
        loading="lazy"
        className="w-full"
        objectFit={block.imageObjectFit}
        objectPosition={block.imageObjectPosition}
        urlPath="imageUrl"
        imageIdPath="imageTenantImageId"
        fitPath="imageObjectFit"
        positionPath="imageObjectPosition"
        currentImageId={block.imageTenantImageId}
      />
      <EditableImageCaption
        block={block}
        placeholder={locale === "bn" ? "ছবির ক্যাপশন (ঐচ্ছিক)" : "Image caption (optional)"}
      />
    </>
  );

  const text = (
    <motion.div
      initial={reduced ? false : { opacity: 0, x: imageFirst ? 12 : -12 }}
      whileInView={reduced ? undefined : { opacity: 1, x: 0 }}
      viewport={{ once: true, margin: "-8%" }}
      transition={{ duration: 0.45, ease: "easeOut" }}
    >
      <EditableText
        as="p"
        blockId={block.id}
        path="sectionLabel"
        value={block.sectionLabel?.trim() || csfChapterLabel(locale, 2)}
        placeholder={csfChapterLabel(locale, 2)}
        ariaLabel="Section step label"
        className={csfChapter}
      />
      <EditableText
        as="p"
        blockId={block.id}
        path="sectionEyebrow"
        value={block.sectionEyebrow?.trim() || csfPainEyebrow(locale)}
        placeholder={csfPainEyebrow(locale)}
        ariaLabel="Section eyebrow"
        className="mt-2 font-display text-sm font-medium text-[var(--lp-accent)]"
      />
      <EditableText
        as="h2"
        blockId={block.id}
        path="heading"
        value={block.heading}
        hideWhenEmpty
        placeholder="Section heading"
        ariaLabel="Problem heading"
        className={`${csfH2} mt-4`}
        style={{ lineHeight: locale === "bn" ? 1.2 : 1.12 }}
      />
      {editing ? (
        <EditableText
          as="div"
          blockId={block.id}
          path="body"
          value={block.body}
          multiline
          placeholder="Body copy (blank line separates lead paragraph)"
          ariaLabel="Problem body"
          className={`${csfLead} mt-5 font-medium text-[var(--lp-text)] whitespace-pre-wrap`}
          style={{ lineHeight: leading }}
        />
      ) : (
        <>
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
        </>
      )}
    </motion.div>
  );

  return (
    <div className="grid min-w-0 grid-cols-1 items-center gap-10 lg:grid-cols-2 lg:gap-14">
      <div className={imageFirst ? "order-1" : "order-2 lg:order-2"}>{visual}</div>
      <div className={imageFirst ? "order-2" : "order-1 lg:order-1"}>{text}</div>
    </div>
  );
}
