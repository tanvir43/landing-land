"use client";

import type { LandingBlock } from "@/lib/landing-blocks";
import { EditableText } from "@/components/landing-builder/edit/EditableText";
import {
  AddItemButton,
  RemoveItemButton,
} from "@/components/landing-builder/edit/EditableItemControls";
import { fdfContainer } from "./fdf-layout";

type MetricsBlock = Extract<LandingBlock, { type: "metrics" }>;

export function FdfUrgencyStrip({ block }: { block: MetricsBlock }) {
  return (
    <div className="lp-stretch-section w-full min-w-0 border-y border-[var(--lp-border)] bg-[var(--lp-surface-alt)] py-4 sm:py-5">
      <div className={fdfContainer}>
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-3 sm:gap-6">
          {block.items.map((item, i) => (
            <div
              key={i}
              className={`relative ${
                i > 0 ? "border-t border-[var(--lp-border)] pt-5 sm:border-l sm:border-t-0 sm:pl-6 sm:pt-0" : ""
              }`}
            >
              <RemoveItemButton blockId={block.id} arrayPath="items" index={i} />
              <div className="flex flex-wrap items-baseline gap-x-1.5 gap-y-0">
                <EditableText
                  as="span"
                  blockId={block.id}
                  path={`items.${i}.value`}
                  value={item.value}
                  placeholder="00"
                  ariaLabel={`Urgency ${i + 1} value`}
                  className="font-display text-lg font-semibold tabular-nums tracking-tight text-[var(--lp-text)] sm:text-xl"
                />
                <EditableText
                  as="span"
                  blockId={block.id}
                  path={`items.${i}.suffix`}
                  value={item.suffix}
                  hideWhenEmpty
                  placeholder="+"
                  ariaLabel={`Urgency ${i + 1} suffix`}
                  className="text-xs font-medium text-[var(--lp-muted)]"
                />
              </div>
              <EditableText
                as="p"
                blockId={block.id}
                path={`items.${i}.label`}
                value={item.label}
                placeholder="Label"
                ariaLabel={`Urgency ${i + 1} label`}
                className="mt-1 text-xs font-medium leading-snug text-[var(--lp-muted)]"
              />
            </div>
          ))}
        </div>
        <div className="mt-4 flex justify-center sm:justify-start">
          <AddItemButton
            blockId={block.id}
            arrayPath="items"
            item={{ value: "0", label: "Label" }}
            label="Add stat"
          />
        </div>
      </div>
    </div>
  );
}
