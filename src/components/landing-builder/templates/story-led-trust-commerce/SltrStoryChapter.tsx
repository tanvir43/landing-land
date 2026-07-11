"use client";

import type { LandingBlock, LandingThemeLocale } from "@/lib/landing-blocks";
import { EditableText } from "@/components/landing-builder/edit/EditableText";
import { EditableMediaSlot } from "@/components/landing-builder/edit/EditableMediaSlot";
import { EditableImageCaption } from "@/components/landing-builder/edit/EditableImageCaption";
import { SltrSectionShell } from "./SltrSectionShell";

type Block = Extract<LandingBlock, { type: "image-text"; body: string }>;

const labelByLocale: Record<LandingThemeLocale, string> = {
  bn: "অধ্যায়",
  en: "Chapter",
};

/**
 * Origin / trust chapter — documentary split, serif rhythm, no marketplace card frame.
 */
export function SltrStoryChapter({
  block,
  locale,
  chapterIndex,
}: {
  block: Block;
  locale: LandingThemeLocale;
  /** Visual alternation for layered pacing (0 = default). */
  chapterIndex: number;
}) {
  const imageFirst = block.side === "left";
  const label = labelByLocale[locale];
  const num =
    locale === "bn"
      ? ["০১", "০২", "০৩"][chapterIndex] ?? String(chapterIndex + 1)
      : String(chapterIndex + 1).padStart(2, "0");
  const tone = chapterIndex % 2 === 0 ? "mist" : "paper";

  return (
    <SltrSectionShell tone={tone}>
      <div className="grid gap-10 md:grid-cols-12 md:items-center md:gap-8 lg:gap-12">
        <div
          className={`min-w-0 md:col-span-5 ${imageFirst ? "md:order-1" : "md:order-2"} ${
            chapterIndex === 1 ? "md:translate-y-2" : ""
          }`}
        >
          <EditableMediaSlot
            blockId={block.id}
            slot="commerce.editorial.split"
            label="Chapter image"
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
            placeholder={
              locale === "bn"
                ? "ছবির ক্যাপশন (ঐচ্ছিক)"
                : "Image caption (optional)"
            }
          />
        </div>
        <div
          className={`min-w-0 md:col-span-7 ${imageFirst ? "md:order-2" : "md:order-1"} ${
            chapterIndex === 1 ? "md:pr-4 lg:pr-8" : "md:pl-2 lg:pl-6"
          }`}
        >
          <EditableText
            as="p"
            blockId={block.id}
            path="sectionLabel"
            value={block.sectionLabel?.trim() || `${label} · ${num}`}
            placeholder={`${label} · ${num}`}
            ariaLabel="Chapter label"
            className="font-display text-[11px] font-medium uppercase tracking-[0.2em] text-[var(--lp-muted)]"
          />
          <EditableText
            as="h2"
            blockId={block.id}
            path="heading"
            value={block.heading}
            hideWhenEmpty
            placeholder="Chapter heading"
            ariaLabel="Chapter heading"
            className="mt-3 max-w-prose font-display text-2xl font-semibold leading-snug tracking-tight text-[var(--lp-text)] sm:text-3xl"
            style={{ lineHeight: locale === "bn" ? 1.22 : 1.14 }}
          />
          <EditableText
            as="div"
            blockId={block.id}
            path="body"
            value={block.body}
            multiline
            placeholder="Chapter body"
            ariaLabel="Chapter body"
            className="mt-6 max-w-prose whitespace-pre-wrap border-l-2 border-[var(--lp-accent)]/50 pl-5 text-[var(--lp-text)]/95"
            style={{
              fontSize: "var(--lp-text-base)",
              lineHeight: locale === "bn" ? "var(--lp-leading-bn)" : "var(--lp-leading-en)",
            }}
          />
        </div>
      </div>
    </SltrSectionShell>
  );
}
