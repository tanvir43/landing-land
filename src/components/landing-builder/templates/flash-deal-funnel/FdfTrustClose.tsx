"use client";

import type { LandingBlock } from "@/lib/landing-blocks";
import { EditableText } from "@/components/landing-builder/edit/EditableText";
import {
  AddItemButton,
  RemoveItemButton,
} from "@/components/landing-builder/edit/EditableItemControls";
import { fdfContainer } from "./fdf-layout";

type MetricsBlock = Extract<LandingBlock, { type: "metrics" }>;

export function FdfTrustClose({ block }: { block: MetricsBlock }) {
  return (
    <div className={fdfContainer}>
      <EditableText
        as="p"
        blockId={block.id}
        path="heading"
        value={block.heading}
        hideWhenEmpty
        placeholder="Section label"
        ariaLabel="Trust close heading"
        className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[var(--lp-muted)]"
      />
      <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3 sm:gap-4">
        {block.items.map((item, i) => (
          <div
            key={i}
            className="relative flex min-w-0 items-start gap-3 rounded-[var(--lp-radius-md)] border border-[var(--lp-border)] bg-[var(--lp-surface)] px-4 py-3.5 shadow-sm"
          >
            <RemoveItemButton blockId={block.id} arrayPath="items" index={i} />
            <span
              className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[var(--lp-border)] text-xs font-semibold text-[var(--lp-primary)]"
              aria-hidden
            >
              ✓
            </span>
            <div className="min-w-0">
              <div className="flex flex-wrap items-baseline gap-x-1 tabular-nums">
                <EditableText
                  as="span"
                  blockId={block.id}
                  path={`items.${i}.value`}
                  value={item.value}
                  placeholder="Value"
                  ariaLabel={`Trust ${i + 1} value`}
                  className="text-base font-semibold text-[var(--lp-text)]"
                />
                <EditableText
                  as="span"
                  blockId={block.id}
                  path={`items.${i}.suffix`}
                  value={item.suffix}
                  hideWhenEmpty
                  placeholder=""
                  ariaLabel={`Trust ${i + 1} suffix`}
                  className="text-xs text-[var(--lp-muted)]"
                />
              </div>
              <EditableText
                as="p"
                blockId={block.id}
                path={`items.${i}.label`}
                value={item.label}
                placeholder="Label"
                ariaLabel={`Trust ${i + 1} label`}
                className="mt-0.5 text-xs text-[var(--lp-muted)]"
              />
            </div>
          </div>
        ))}
      </div>
      <div className="mt-4 flex justify-center">
        <AddItemButton
          blockId={block.id}
          arrayPath="items"
          item={{ value: "✓", label: "Reassurance" }}
          label="Add reassurance"
        />
      </div>
    </div>
  );
}
