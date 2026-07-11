"use client";

import type { LandingBlock, LandingThemeLocale } from "@/lib/landing-blocks";
import { EditableText } from "@/components/landing-builder/edit/EditableText";
import { EditableMediaSlot } from "@/components/landing-builder/edit/EditableMediaSlot";
import { useEditController } from "@/components/landing-builder/edit/EditController";
import { lbcBody, lbcEyebrow, lbcH2, lbcLead } from "./lbc-layout";
import { LbcSectionShell } from "./LbcSectionShell";
import {
  lbcLeadingVar,
  lbcPhilosophyEyebrow,
  lbcPreferCompactLayout,
  lbcSplitBody,
} from "./lbc-utils";

type Block = Extract<LandingBlock, { type: "image-text"; body: string }>;

export function LbcBrandPhilosophy({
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
  const leading = lbcLeadingVar(locale);
  const compact = lbcPreferCompactLayout(previewViewport);
  const imageFirst = block.side !== "right";
  const { lead, rest } = lbcSplitBody(block.body);

  const imageCol = compact
    ? "min-w-0"
    : `min-w-0 md:col-span-5 ${imageFirst ? "md:order-1" : "md:order-2"}`;
  const copyCol = compact
    ? "min-w-0"
    : `min-w-0 md:col-span-7 ${imageFirst ? "md:order-2 md:pl-6 lg:pl-12" : "md:order-1 md:pr-6 lg:pr-12"}`;

  const bodyCopy = editing ? (
    <EditableText
      as="div"
      blockId={block.id}
      path="body"
      value={block.body}
      multiline
      placeholder="Lead paragraph, then blank line, then detail copy"
      ariaLabel="Brand philosophy body"
      className={`${lbcLead} mt-6 whitespace-pre-wrap font-light`}
      style={{ lineHeight: leading }}
    />
  ) : (
    <>
      {lead ? (
        <p className={`${lbcLead} mt-6 font-light`} style={{ lineHeight: leading }}>
          {lead}
        </p>
      ) : null}
      {rest ? (
        <div
          className={`${lbcBody} mt-8 border-l border-[var(--lp-accent)]/35 pl-6`}
          style={{ lineHeight: leading }}
        >
          {rest}
        </div>
      ) : null}
    </>
  );

  return (
    <LbcSectionShell tone="veil" breath>
      <div
        className={
          compact ? "flex flex-col gap-12" : "grid gap-12 md:grid-cols-12 md:items-center md:gap-16"
        }
        data-maslama-vc="brand-philosophy"
      >
        <div className={imageCol}>
          <EditableMediaSlot
            blockId={block.id}
            slot="lbc.philosophy.figure"
            label="Philosophy image"
            src={block.imageUrl?.trim() || null}
            alt=""
            className="w-full border border-[var(--lp-border)]/40"
            objectFit={block.imageObjectFit}
            objectPosition={block.imageObjectPosition}
            urlPath="imageUrl"
            imageIdPath="imageTenantImageId"
            fitPath="imageObjectFit"
            positionPath="imageObjectPosition"
            currentImageId={block.imageTenantImageId}
          />
        </div>
        <div className={copyCol}>
          <p className={lbcEyebrow}>{lbcPhilosophyEyebrow(locale)}</p>
          {block.heading || editing ? (
            <EditableText
              as="h2"
              blockId={block.id}
              path="heading"
              value={block.heading}
              hideWhenEmpty={!editing}
              placeholder="Section heading"
              ariaLabel="Brand philosophy heading"
              className={`${lbcH2} mt-4 max-w-prose`}
              style={{ lineHeight: locale === "bn" ? 1.2 : 1.1 }}
            />
          ) : null}
          {block.body?.trim() || editing ? bodyCopy : null}
        </div>
      </div>
    </LbcSectionShell>
  );
}
