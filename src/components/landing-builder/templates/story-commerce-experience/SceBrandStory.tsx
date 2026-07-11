"use client";

import type { LandingBlock, LandingThemeLocale } from "@/lib/landing-blocks";
import { EditableText } from "@/components/landing-builder/edit/EditableText";
import { EditableMediaSlot } from "@/components/landing-builder/edit/EditableMediaSlot";
import { EditableImageCaption } from "@/components/landing-builder/edit/EditableImageCaption";
import { useEditController } from "@/components/landing-builder/edit/EditController";
import { sceBody, sceEyebrow, sceH2, sceLead } from "./sce-layout";
import { SceSectionShell } from "./SceSectionShell";
import {
  sceLeadingVar,
  scePreferCompactLayout,
  sceSplitBody,
  sceStoryEyebrow,
} from "./sce-utils";

type Block = Extract<LandingBlock, { type: "image-text"; body: string }>;

/**
 * Brand story — editorial split with lead paragraph and accent border detail.
 */
export function SceBrandStory({
  block,
  locale,
  previewViewport,
}: {
  block: Block;
  locale: LandingThemeLocale;
  previewViewport?: "mobile" | "desktop";
}) {
  const ctrl = useEditController();
  const editing = Boolean(ctrl);
  const leading = sceLeadingVar(locale);
  const compact = scePreferCompactLayout(previewViewport);
  const imageFirst = block.side !== "right";
  const { lead, rest } = sceSplitBody(block.body);

  const imageCol = compact
    ? "min-w-0"
    : `min-w-0 md:col-span-5 ${imageFirst ? "md:order-1" : "md:order-2"}`;
  const copyCol = compact
    ? "min-w-0"
    : `min-w-0 md:col-span-7 ${imageFirst ? "md:order-2 md:pl-4 lg:pl-8" : "md:order-1 md:pr-4 lg:pr-8"}`;

  const bodyCopy = editing ? (
    <EditableText
      as="div"
      blockId={block.id}
      path="body"
      value={block.body}
      multiline
      placeholder="Lead paragraph, then blank line, then detail copy"
      ariaLabel="Brand story body"
      className={`${sceLead} mt-5 whitespace-pre-wrap`}
      style={{ lineHeight: leading }}
    />
  ) : (
    <>
      {lead ? (
        <p className={`${sceLead} mt-5`} style={{ lineHeight: leading }}>
          {lead}
        </p>
      ) : null}
      {rest ? (
        <div
          className={`${sceBody} mt-6 border-l-2 border-[var(--lp-accent)]/40 pl-5 text-[var(--lp-text)]/95`}
          style={{ fontSize: "var(--lp-text-base)", lineHeight: leading }}
        >
          {rest}
        </div>
      ) : null}
    </>
  );

  return (
    <SceSectionShell tone="canvas" breath>
      <div
        className={compact ? "flex flex-col gap-10" : "grid gap-10 md:grid-cols-12 md:items-center md:gap-12"}
        data-maslama-vc="brand-story"
      >
        <div className={imageCol}>
          <EditableMediaSlot
            blockId={block.id}
            slot="sce.story.figure"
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
          <EditableImageCaption
            block={block}
            placeholder={locale === "bn" ? "ছবির ক্যাপশন (ঐচ্ছিক)" : "Image caption (optional)"}
          />
        </div>
        <div className={copyCol}>
          <EditableText
            as="p"
            blockId={block.id}
            path="sectionEyebrow"
            value={block.sectionEyebrow?.trim() || sceStoryEyebrow(locale)}
            placeholder={sceStoryEyebrow(locale)}
            ariaLabel="Section eyebrow"
            className={sceEyebrow}
          />
          {block.heading || editing ? (
            <EditableText
              as="h2"
              blockId={block.id}
              path="heading"
              value={block.heading}
              hideWhenEmpty={!editing}
              placeholder="Brand story heading"
              ariaLabel="Brand story heading"
              className={`${sceH2} mt-3 max-w-prose`}
              style={{ lineHeight: locale === "bn" ? 1.22 : 1.14 }}
            />
          ) : null}
          {block.body?.trim() || editing ? bodyCopy : null}
        </div>
      </div>
    </SceSectionShell>
  );
}
