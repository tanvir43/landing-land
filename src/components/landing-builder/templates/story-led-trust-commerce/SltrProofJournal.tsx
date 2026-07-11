"use client";

import type { LandingBlock, LandingThemeLocale } from "@/lib/landing-blocks";
import { EditableText } from "@/components/landing-builder/edit/EditableText";
import {
  AddItemButton,
  RemoveItemButton,
} from "@/components/landing-builder/edit/EditableItemControls";
import { SltrSectionShell } from "./SltrSectionShell";

type Block = Extract<LandingBlock, { type: "metrics" }>;

/**
 * Authenticity proof — journal lines instead of shouty stat tiles.
 */
export function SltrProofJournal({ block, locale }: { block: Block; locale: LandingThemeLocale }) {
  const leading = locale === "bn" ? "var(--lp-leading-bn)" : "var(--lp-leading-en)";

  return (
    <SltrSectionShell tone="mist">
      <EditableText
        as="h2"
        blockId={block.id}
        path="heading"
        value={block.heading}
        hideWhenEmpty
        placeholder="Section heading"
        ariaLabel="Proof journal heading"
        className="max-w-2xl font-display text-xl font-semibold tracking-tight text-[var(--lp-text)] sm:text-2xl"
        style={{ lineHeight: locale === "bn" ? 1.25 : 1.15 }}
      />
      <dl className="mt-10 grid gap-8 sm:mt-12 sm:grid-cols-3 sm:gap-6">
        {block.items.map((row, i) => (
          <div key={i} className="relative min-w-0 border-t border-[var(--lp-border)]/80 pt-5">
            <RemoveItemButton blockId={block.id} arrayPath="items" index={i} />
            <dt className="font-display text-lg font-semibold tracking-tight text-[var(--lp-text)] sm:text-xl">
              <EditableText
                as="span"
                blockId={block.id}
                path={`items.${i}.value`}
                value={row.value}
                placeholder="Value"
                ariaLabel={`Proof ${i + 1} value`}
              />
              <EditableText
                as="span"
                blockId={block.id}
                path={`items.${i}.suffix`}
                value={row.suffix}
                hideWhenEmpty
                placeholder="+"
                ariaLabel={`Proof ${i + 1} suffix`}
                className="ml-1 text-base font-normal text-[var(--lp-muted)]"
              />
            </dt>
            <dd
              className="mt-2 text-[var(--lp-muted)]"
              style={{ fontSize: "var(--lp-text-sm)", lineHeight: leading }}
            >
              <EditableText
                as="span"
                blockId={block.id}
                path={`items.${i}.label`}
                value={row.label}
                placeholder="Label"
                ariaLabel={`Proof ${i + 1} label`}
              />
            </dd>
          </div>
        ))}
      </dl>
      <div className="mt-6 flex justify-center">
        <AddItemButton
          blockId={block.id}
          arrayPath="items"
          item={{ value: "00", label: "Label" }}
          label="Add proof line"
        />
      </div>
    </SltrSectionShell>
  );
}
