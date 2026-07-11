"use client";

import type { LandingBlock, LandingThemeLocale } from "@/lib/landing-blocks";
import { EditableText } from "@/components/landing-builder/edit/EditableText";
import {
  AddItemButton,
  RemoveItemButton,
} from "@/components/landing-builder/edit/EditableItemControls";
import { csfChapter } from "./csf-layout";
import { csfChapterLabel } from "./csf-utils";

type Block = Extract<LandingBlock, { type: "metrics" }>;

/**
 * Urgency layer — tasteful scarcity (no countdown spam).
 */
export function CsfUrgencyLayer({ block, locale }: { block: Block; locale: LandingThemeLocale }) {
  return (
    <div className="text-center">
      <EditableText
        as="p"
        blockId={block.id}
        path="sectionLabel"
        value={block.sectionLabel?.trim() || csfChapterLabel(locale, 8)}
        placeholder={csfChapterLabel(locale, 8)}
        ariaLabel="Section step label"
        className={csfChapter}
      />
      <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-3 sm:gap-8">
        {block.items.map((item, i) => (
          <div
            key={i}
            className={`relative ${
              i > 0
                ? "border-t border-[var(--lp-border)]/80 pt-6 sm:border-l sm:border-t-0 sm:pl-8 sm:pt-0"
                : ""
            }`}
          >
            <RemoveItemButton blockId={block.id} arrayPath="items" index={i} />
            <p className="font-display text-2xl font-semibold tabular-nums tracking-tight text-[var(--lp-text)] sm:text-3xl">
              <EditableText
                as="span"
                blockId={block.id}
                path={`items.${i}.value`}
                value={item.value}
                placeholder="00"
                ariaLabel={`Urgency ${i + 1} value`}
              />
              <EditableText
                as="span"
                blockId={block.id}
                path={`items.${i}.suffix`}
                value={item.suffix}
                hideWhenEmpty
                placeholder="+"
                ariaLabel={`Urgency ${i + 1} suffix`}
                className="ml-1 text-sm font-medium text-[var(--lp-muted)]"
              />
            </p>
            <EditableText
              as="p"
              blockId={block.id}
              path={`items.${i}.label`}
              value={item.label}
              placeholder="Label"
              ariaLabel={`Urgency ${i + 1} label`}
              className="mt-2 text-sm text-[var(--lp-muted)]"
            />
          </div>
        ))}
      </div>
      <div className="mt-6 flex justify-center">
        <AddItemButton
          blockId={block.id}
          arrayPath="items"
          item={{ value: "00", label: "Label" }}
          label="Add stat"
        />
      </div>
      <p className="mx-auto mt-8 max-w-md text-xs text-[var(--lp-muted)]">
        {locale === "bn"
          ? "স্টক বা ডেলিভারি স্লট শেষ হতে পারে — আগে মেসেজ করলে কনফার্ম করা সহজ।"
          : "Stock or delivery slots may run out — message us first if you want to confirm."}
      </p>
    </div>
  );
}
