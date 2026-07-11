"use client";

import type { LandingBlock, LandingThemeLocale } from "@/lib/landing-blocks";
import { EditableText } from "@/components/landing-builder/edit/EditableText";
import {
  AddItemButton,
  RemoveItemButton,
} from "@/components/landing-builder/edit/EditableItemControls";
import { useEditController } from "@/components/landing-builder/edit/EditController";
import { stcFrame, stcGutter, stcMax } from "./stc-layout";
import { StcSectionShell } from "./StcSectionShell";
import { stcPreferCompactLayout } from "./stc-utils";

type Block = Extract<LandingBlock, { type: "metrics" }>;

/**
 * Trust metrics grid classes — 2×2 until lg; single row of 4 only on wide screens.
 * (Editor desktop preview is 768px — sm:grid-cols-4 was crushing Bengali numerals.)
 */
function metricsGridClass(count: number, compact: boolean): string {
  const base = "grid min-w-0 divide-[var(--lp-border)]/80";
  if (compact || count <= 1) {
    if (count <= 1) return `${base} grid-cols-1 divide-y`;
    return `${base} grid-cols-2 divide-x divide-y`;
  }
  if (count === 2) return `${base} grid-cols-2 divide-x`;
  if (count === 3) return `${base} grid-cols-2 divide-x divide-y lg:grid-cols-3 lg:divide-y-0`;
  return `${base} grid-cols-2 divide-x divide-y lg:grid-cols-4 lg:divide-y-0`;
}

export function StcTrustMetricsBand({
  block,
  locale,
  previewViewport,
}: {
  block: Block;
  locale: LandingThemeLocale;
  previewViewport?: "mobile" | "desktop";
}) {
  const items = block.items;
  const leading = locale === "bn" ? "var(--lp-leading-bn)" : "var(--lp-leading-en)";
  const compact = stcPreferCompactLayout(previewViewport);
  const ctrl = useEditController();
  const editing = Boolean(ctrl);

  if (!items.length && !editing) return null;

  return (
    <StcSectionShell tone="band" compact>
      <div className={`${stcMax} ${stcGutter}`}>
        <EditableText
          as="p"
          blockId={block.id}
          path="heading"
          value={block.heading}
          hideWhenEmpty
          placeholder="Metrics heading"
          ariaLabel="Metrics heading"
          className="mb-6 text-center font-display text-[11px] font-medium uppercase tracking-[0.18em] text-[var(--lp-muted)]"
          style={{ lineHeight: leading }}
        />
        <div className={`${stcFrame} overflow-hidden`}>
          <div className={metricsGridClass(items.length || 1, compact)}>
            {items.map((it, i) => (
              <div
                key={i}
                className="relative flex min-w-0 flex-col items-center justify-center px-2 py-5 text-center sm:px-4 sm:py-7"
              >
                <RemoveItemButton blockId={block.id} arrayPath="items" index={i} />
                <div className="flex min-w-0 max-w-full flex-col items-center gap-0.5">
                  <EditableText
                    as="p"
                    blockId={block.id}
                    path={`items.${i}.value`}
                    value={it.value}
                    placeholder="00"
                    ariaLabel={`Metric ${i + 1} value`}
                    className={`font-display font-semibold tabular-nums tracking-tight text-[var(--lp-text)] break-words text-balance ${
                      compact ? "text-xl" : "text-xl sm:text-2xl lg:text-3xl"
                    }`}
                  />
                  <EditableText
                    as="p"
                    blockId={block.id}
                    path={`items.${i}.suffix`}
                    value={it.suffix}
                    hideWhenEmpty
                    placeholder="+"
                    ariaLabel={`Metric ${i + 1} suffix`}
                    className={`font-medium text-[var(--lp-muted)] break-words ${
                      compact ? "text-sm" : "text-sm sm:text-base lg:text-lg"
                    }`}
                  />
                </div>
                <EditableText
                  as="p"
                  blockId={block.id}
                  path={`items.${i}.label`}
                  value={it.label}
                  placeholder="Label"
                  ariaLabel={`Metric ${i + 1} label`}
                  className="mt-2 min-w-0 max-w-[16ch] text-pretty break-words text-[var(--lp-muted)] sm:max-w-[18ch] lg:max-w-none"
                  style={{ fontSize: "var(--lp-text-sm)", lineHeight: leading }}
                />
              </div>
            ))}
          </div>
        </div>
        {editing ? (
          <div className="mt-4 flex justify-center">
            <AddItemButton
              blockId={block.id}
              arrayPath="items"
              item={{ value: "0", label: "Metric", suffix: "+" }}
              label="Add metric"
            />
          </div>
        ) : null}
      </div>
    </StcSectionShell>
  );
}
