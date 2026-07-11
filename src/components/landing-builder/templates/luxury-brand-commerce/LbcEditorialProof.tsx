"use client";

import type { LandingBlock, LandingThemeLocale } from "@/lib/landing-blocks";
import { EditableText } from "@/components/landing-builder/edit/EditableText";
import { EditableMediaSlot } from "@/components/landing-builder/edit/EditableMediaSlot";
import { useEditController } from "@/components/landing-builder/edit/EditController";
import {
  AddItemButton,
  RemoveItemButton,
} from "@/components/landing-builder/edit/EditableItemControls";
import { lbcChapter, lbcH2 } from "./lbc-layout";
import { LbcSectionShell } from "./LbcSectionShell";
import { lbcChapterLabel, lbcLeadingVar, lbcPreferCompactLayout } from "./lbc-utils";

type Block = Extract<LandingBlock, { type: "testimonials" }>;

function cardClass(emphasized: boolean, rail: boolean, gridUpgrade: boolean) {
  const w = rail
    ? `w-[min(82vw,22rem)] shrink-0 snap-center${gridUpgrade ? " md:w-auto md:shrink" : ""}`
    : "w-full";
  return `${w} relative flex min-w-0 flex-col border p-6 sm:p-8 md:p-10 ${
    emphasized
      ? "border-[var(--lp-accent)]/35 bg-[var(--lp-surface)]"
      : "border-[var(--lp-border)]/50 bg-[var(--lp-surface)]/50"
  }`;
}

export function LbcEditorialProof({
  block,
  locale,
  previewViewport,
}: {
  block: Block;
  locale: LandingThemeLocale;
  previewViewport?: "mobile" | "desktop";
}) {
  const leading = lbcLeadingVar(locale);
  const compact = lbcPreferCompactLayout(previewViewport);
  const editing = Boolean(useEditController());
  const rail = compact || block.items.length > 1;
  const gridUpgrade = rail && !compact;

  const listClass = !rail
    ? "grid gap-8 md:grid-cols-3"
    : gridUpgrade
      ? "flex min-w-0 snap-x snap-mandatory gap-6 overflow-x-auto pb-2 [-webkit-overflow-scrolling:touch] [scrollbar-width:none] md:grid md:grid-cols-3 md:gap-8 md:overflow-visible md:snap-none [&::-webkit-scrollbar]:hidden"
      : "flex min-w-0 snap-x snap-mandatory gap-6 overflow-x-auto pb-2 [-webkit-overflow-scrolling:touch] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden";

  return (
    <LbcSectionShell tone="glow" breath>
      <div data-maslama-vc="editorial-proof">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div className="min-w-0">
            <p className={lbcChapter}>{lbcChapterLabel(locale, 5)}</p>
            <EditableText
              as="h2"
              blockId={block.id}
              path="heading"
              value={block.heading}
              hideWhenEmpty
              placeholder="Section heading"
              ariaLabel="Editorial proof heading"
              className={`${lbcH2} mt-4 break-words`}
            />
          </div>
          <EditableText
            as="p"
            blockId={block.id}
            path="asideCaption"
            value={block.asideCaption}
            hideWhenEmpty
            placeholder={locale === "bn" ? "ক্রেতার কণ্ঠ" : "Customer voices"}
            ariaLabel="Editorial proof aside caption"
            className="text-[10px] uppercase tracking-[0.2em] text-[var(--lp-muted)]"
          />
        </div>

        <ul className={`mt-10 sm:mt-12 ${listClass}`}>
          {block.items.map((item, i) => {
            const img = item.imageUrl?.trim();
            return (
              <li key={i} className={cardClass(i === 0, rail, gridUpgrade)}>
                <RemoveItemButton blockId={block.id} arrayPath="items" index={i} />
                {img || editing ? (
                  <EditableMediaSlot
                    blockId={block.id}
                    slot="commerce.socialProof"
                    label={`Testimonial ${i + 1} avatar`}
                    src={img || null}
                    alt=""
                    className="mb-6 w-16 rounded-full border border-[var(--lp-border)]"
                    urlPath={`items.${i}.imageUrl`}
                    imageIdPath={`items.${i}.imageTenantImageId`}
                    currentImageId={item.imageTenantImageId}
                  />
                ) : null}
                <p
                  className="flex-1 break-words font-display text-lg font-light italic leading-relaxed text-[var(--lp-text)]"
                  style={{ lineHeight: leading }}
                >
                  &ldquo;
                  <EditableText
                    as="span"
                    blockId={block.id}
                    path={`items.${i}.body`}
                    value={item.body}
                    multiline
                    placeholder="Quote"
                    ariaLabel={`Testimonial ${i + 1} quote`}
                  />
                  &rdquo;
                </p>
                <EditableText
                  as="p"
                  blockId={block.id}
                  path={`items.${i}.name`}
                  value={item.name}
                  placeholder="Name"
                  ariaLabel={`Testimonial ${i + 1} name`}
                  className="mt-8 break-words text-[11px] font-medium uppercase tracking-[0.16em] text-[var(--lp-muted)]"
                />
              </li>
            );
          })}
        </ul>
        {editing ? (
          <div className="mt-6 flex justify-center">
            <AddItemButton
              blockId={block.id}
              arrayPath="items"
              item={{ name: "Customer", body: "A wonderful experience." }}
              label="Add testimonial"
            />
          </div>
        ) : null}
      </div>
    </LbcSectionShell>
  );
}
