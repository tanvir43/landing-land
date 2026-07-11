"use client";

import type { LandingBlock, LandingThemeLocale } from "@/lib/landing-blocks";
import { EditableText } from "@/components/landing-builder/edit/EditableText";
import {
  AddItemButton,
  RemoveItemButton,
} from "@/components/landing-builder/edit/EditableItemControls";
import { lbcChapter, lbcH2 } from "./lbc-layout";
import { LbcSectionShell } from "./LbcSectionShell";
import { lbcChapterLabel, lbcLeadingVar, lbcPreferCompactLayout } from "./lbc-utils";

type Block = Extract<LandingBlock, { type: "feature-grid" }>;

export function LbcCraftsmanship({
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

  return (
    <LbcSectionShell tone="noir">
      <div data-maslama-vc="craftsmanship">
        <p className={lbcChapter}>{lbcChapterLabel(locale, 4)}</p>
        <EditableText
          as="h2"
          blockId={block.id}
          path="heading"
          value={block.heading}
          hideWhenEmpty
          placeholder="Section heading"
          ariaLabel="Craftsmanship heading"
          className={`${lbcH2} mt-4 max-w-2xl`}
        />

        <ol
          className={`mt-10 grid min-w-0 gap-px border border-[var(--lp-border)]/50 bg-[var(--lp-border)]/30 sm:mt-14 ${
            compact ? "" : "md:grid-cols-3"
          }`}
        >
          {block.items.map((item, i) => (
            <li
              key={i}
              className="relative flex min-w-0 flex-col bg-[var(--lp-surface)]/80 p-6 sm:p-8 md:p-10"
            >
              <RemoveItemButton blockId={block.id} arrayPath="items" index={i} />
              <span className="font-display text-3xl font-light tabular-nums text-[var(--lp-accent)]/70">
                {String(i + 1).padStart(2, "0")}
              </span>
              <EditableText
                as="h3"
                blockId={block.id}
                path={`items.${i}.title`}
                value={item.title}
                placeholder="Feature title"
                ariaLabel={`Craftsmanship ${i + 1} title`}
                className="mt-6 break-words font-display text-lg font-semibold text-[var(--lp-text)]"
              />
              <EditableText
                as="p"
                blockId={block.id}
                path={`items.${i}.body`}
                value={item.body}
                multiline
                placeholder="Description"
                ariaLabel={`Craftsmanship ${i + 1} description`}
                className="mt-4 flex-1 break-words text-sm font-light leading-relaxed text-[var(--lp-muted)]"
                style={{ lineHeight: leading }}
              />
            </li>
          ))}
        </ol>
        <div className="mt-6 flex justify-center">
          <AddItemButton
            blockId={block.id}
            arrayPath="items"
            item={{ title: "New detail", body: "Description" }}
            label="Add detail"
          />
        </div>
      </div>
    </LbcSectionShell>
  );
}
