"use client";

import type { LandingBlock, LandingThemeLocale } from "@/lib/landing-blocks";
import { EditableText } from "@/components/landing-builder/edit/EditableText";
import {
  AddItemButton,
  RemoveItemButton,
} from "@/components/landing-builder/edit/EditableItemControls";
import { SltrSectionShell } from "./SltrSectionShell";

type Block = Extract<LandingBlock, { type: "bullet-list" }>;

/**
 * Ingredient / sourcing rail — editorial lines with hairline rhythm, not checklist badges.
 */
export function SltrSourcingList({ block, locale }: { block: Block; locale: LandingThemeLocale }) {
  const leading = locale === "bn" ? "var(--lp-leading-bn)" : "var(--lp-leading-en)";

  return (
    <SltrSectionShell tone="warm" compact>
      <EditableText
        as="h2"
        blockId={block.id}
        path="heading"
        value={block.heading}
        hideWhenEmpty
        placeholder="Section heading"
        ariaLabel="Sourcing list heading"
        className="max-w-2xl font-display text-xl font-semibold tracking-tight text-[var(--lp-text)] sm:text-2xl"
        style={{ lineHeight: locale === "bn" ? 1.25 : 1.15 }}
      />
      <ul className="mt-8 divide-y divide-[var(--lp-border)]/70 border-t border-[var(--lp-border)]/70">
        {block.items.map((line, i) => (
          <li key={i} className="relative flex gap-4 py-5 sm:gap-6 sm:py-6">
            <RemoveItemButton blockId={block.id} arrayPath="items" index={i} />
            <span
              className="shrink-0 pt-0.5 font-display text-xs tabular-nums text-[var(--lp-muted)]"
              aria-hidden
            >
              {String(i + 1).padStart(2, "0")}
            </span>
            <EditableText
              as="p"
              blockId={block.id}
              path={`items.${i}`}
              value={line}
              multiline
              placeholder="Sourcing line"
              ariaLabel={`Sourcing line ${i + 1}`}
              className="min-w-0 flex-1 text-[var(--lp-text)]"
              style={{ fontSize: "var(--lp-text-base)", lineHeight: leading }}
            />
          </li>
        ))}
      </ul>
      <div className="mt-6 flex justify-center">
        <AddItemButton
          blockId={block.id}
          arrayPath="items"
          item="New line"
          label="Add line"
        />
      </div>
    </SltrSectionShell>
  );
}
