"use client";

import type { LandingBlock, LandingThemeLocale } from "@/lib/landing-blocks";
import { EditableText } from "@/components/landing-builder/edit/EditableText";
import { EditableMediaSlot } from "@/components/landing-builder/edit/EditableMediaSlot";
import { fdfContainer } from "./fdf-layout";

type ImageTextBlock = Extract<LandingBlock, { type: "image-text"; body: string }>;

export function FdfProblemSolution({
  block,
}: {
  block: ImageTextBlock;
  locale?: LandingThemeLocale;
}) {
  const imageFirst = block.side === "left";

  const visual = (
    <EditableMediaSlot
      blockId={block.id}
      slot="fdf.editorial.hero"
      label="Section image"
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
  );

  const text = (
    <div className="min-w-0">
      <EditableText
        as="h2"
        blockId={block.id}
        path="heading"
        value={block.heading}
        hideWhenEmpty
        placeholder="Section heading"
        ariaLabel="Problem/solution heading"
        className="break-words font-display font-bold tracking-tight text-[var(--lp-text)]"
        style={{ fontSize: "var(--lp-text-2xl)", lineHeight: 1.2 }}
      />
      <EditableText
        as="div"
        blockId={block.id}
        path="body"
        value={block.body}
        multiline
        placeholder="Body copy"
        ariaLabel="Problem/solution body"
        className="mt-4 break-words whitespace-pre-wrap text-sm leading-relaxed text-[var(--lp-text)]"
      />
    </div>
  );

  return (
    <div className={fdfContainer}>
      <div className="flex min-w-0 flex-col gap-8 lg:grid lg:grid-cols-2 lg:items-center lg:gap-12">
        <div className={`min-w-0 ${imageFirst ? "order-1 lg:order-1" : "order-2 lg:order-2"}`}>{visual}</div>
        <div className={`min-w-0 ${imageFirst ? "order-2 lg:order-2" : "order-1 lg:order-1"}`}>{text}</div>
      </div>
    </div>
  );
}
