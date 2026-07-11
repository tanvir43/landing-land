"use client";

import type { LandingBlock, LandingThemeLocale } from "@/lib/landing-blocks";
import { EditableText } from "@/components/landing-builder/edit/EditableText";
import { EditableMediaSlot } from "@/components/landing-builder/edit/EditableMediaSlot";
import { useEditController } from "@/components/landing-builder/edit/EditController";
import { lbcBody, lbcChapter, lbcH2, lbcLead } from "./lbc-layout";
import { LbcSectionShell } from "./LbcSectionShell";
import { lbcChapterLabel, lbcLeadingVar, lbcSplitBody } from "./lbc-utils";

type Block = Extract<LandingBlock, { type: "image-text"; body: string }>;

export function LbcSignatureExperience({
  block,
  locale,
}: {
  block: Block;
  locale: LandingThemeLocale;
}) {
  const ctrl = useEditController();
  const editing = Boolean(ctrl);
  const leading = lbcLeadingVar(locale);
  const { lead, rest } = lbcSplitBody(block.body);
  const imageRight = block.side === "right";

  const bodyCopy = editing ? (
    <EditableText
      as="div"
      blockId={block.id}
      path="body"
      value={block.body}
      multiline
      placeholder="Lead paragraph, then blank line, then detail copy"
      ariaLabel="Signature experience body"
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
        <div className={`${lbcBody} mt-6`} style={{ lineHeight: leading }}>
          {rest}
        </div>
      ) : null}
    </>
  );

  return (
    <LbcSectionShell tone="atelier" breath>
      <div
        className={`grid gap-10 lg:grid-cols-2 lg:items-center lg:gap-16 ${
          imageRight ? "" : "[&>div:first-child]:lg:order-2"
        }`}
        data-maslama-vc="signature-experience"
      >
        <div className="relative min-h-[280px] overflow-hidden border border-[var(--lp-border)]/40 sm:min-h-[360px]">
          <EditableMediaSlot
            blockId={block.id}
            slot="lbc.signature.figure"
            label="Signature image"
            src={block.imageUrl?.trim() || null}
            alt=""
            className="h-full min-h-[280px] w-full object-cover sm:min-h-[360px]"
            objectFit={block.imageObjectFit ?? "cover"}
            objectPosition={block.imageObjectPosition}
            urlPath="imageUrl"
            imageIdPath="imageTenantImageId"
            fitPath="imageObjectFit"
            positionPath="imageObjectPosition"
            currentImageId={block.imageTenantImageId}
          />
          <div
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_30%_70%,color-mix(in_srgb,var(--lp-accent)_15%,transparent),transparent_55%),radial-gradient(circle_at_78%_22%,color-mix(in_srgb,var(--lp-primary)_18%,transparent),transparent_60%)]"
            aria-hidden
          />
        </div>
        <div>
          <p className={lbcChapter}>{lbcChapterLabel(locale, 3)}</p>
          {block.heading || editing ? (
            <EditableText
              as="h2"
              blockId={block.id}
              path="heading"
              value={block.heading}
              hideWhenEmpty={!editing}
              placeholder="Section heading"
              ariaLabel="Signature experience heading"
              className={`${lbcH2} mt-4`}
              style={{ lineHeight: locale === "bn" ? 1.2 : 1.1 }}
            />
          ) : null}
          {block.body?.trim() || editing ? bodyCopy : null}
        </div>
      </div>
    </LbcSectionShell>
  );
}
