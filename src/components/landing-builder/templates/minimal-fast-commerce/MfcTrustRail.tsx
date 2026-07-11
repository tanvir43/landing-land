"use client";

import type { LandingBlock } from "@/lib/landing-blocks";
import { EditableText } from "@/components/landing-builder/edit/EditableText";
import { EditableMediaSlot } from "@/components/landing-builder/edit/EditableMediaSlot";
import { useEditController } from "@/components/landing-builder/edit/EditController";
import {
  AddItemButton,
  RemoveItemButton,
} from "@/components/landing-builder/edit/EditableItemControls";

type MetricsBlock = Extract<LandingBlock, { type: "metrics" }>;
type LogoStripBlock = Extract<LandingBlock, { type: "logo-strip" }>;

/**
 * Single-row trust band — pills or monochrome logo strip, not a centered stat grid.
 */
export function MfcTrustRail({ block }: { block: MetricsBlock | LogoStripBlock }) {
  const ctrl = useEditController();
  const editing = Boolean(ctrl);
  if (block.type === "metrics") {
    return (
      <div className="mx-auto min-w-0 max-w-6xl px-3 sm:px-6">
        <EditableText
          as="p"
          blockId={block.id}
          path="heading"
          value={block.heading}
          hideWhenEmpty
          placeholder="Trust heading"
          ariaLabel="Metrics heading"
          className="mb-3 font-display text-[10px] font-semibold uppercase tracking-[0.26em] text-[var(--lp-muted)]"
          style={{ fontSize: "var(--lp-text-xs)" }}
        />
        <div className="flex min-w-0 gap-2 overflow-x-auto pb-1 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {block.items.map((item, i) => (
            <div
              key={i}
              className="flex min-w-[9.5rem] shrink-0 flex-col rounded-full border border-[var(--lp-border)] bg-[var(--lp-surface)] px-4 py-2.5 shadow-sm"
            >
              <div className="flex flex-wrap items-baseline gap-x-1 tabular-nums">
                <EditableText
                  as="span"
                  blockId={block.id}
                  path={`items.${i}.value`}
                  value={item.value}
                  placeholder="Value"
                  ariaLabel={`Metric ${i + 1} value`}
                  className="font-display text-lg font-bold text-[var(--lp-text)]"
                />
                <EditableText
                  as="span"
                  blockId={block.id}
                  path={`items.${i}.suffix`}
                  value={item.suffix}
                  hideWhenEmpty
                  placeholder="+"
                  ariaLabel={`Metric ${i + 1} suffix`}
                  className="text-xs font-semibold text-[var(--lp-muted)]"
                />
              </div>
              <EditableText
                as="p"
                blockId={block.id}
                path={`items.${i}.label`}
                value={item.label}
                placeholder="Label"
                ariaLabel={`Metric ${i + 1} label`}
                className="mt-0.5 truncate text-[11px] font-medium text-[var(--lp-muted)]"
              />
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto min-w-0 max-w-6xl px-3 sm:px-6">
      <EditableText
        as="p"
        blockId={block.id}
        path="heading"
        value={block.heading}
        hideWhenEmpty
        placeholder="Trust heading"
        ariaLabel="Logo strip heading"
        className="mb-3 font-display text-[10px] font-semibold uppercase tracking-[0.26em] text-[var(--lp-muted)]"
        style={{ fontSize: "var(--lp-text-xs)" }}
      />
      <div className="flex min-w-0 items-center gap-6 overflow-x-auto pb-1 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {block.items.map((item, i) => {
          const hasLogo = Boolean(item.imageUrl?.trim());
          const inner = (
            <div className="flex flex-col items-center gap-1.5">
              <EditableMediaSlot
                blockId={block.id}
                slot="trust.logo"
                label={`Logo ${i + 1}`}
                src={item.imageUrl?.trim() || null}
                alt={item.name}
                loading="lazy"
                className={`transition-[opacity,filter] duration-200 ${hasLogo ? "" : "opacity-90"}`}
                wrapperClassName="w-full max-w-[220px]"
                urlPath={`items.${i}.imageUrl`}
                imageIdPath={`items.${i}.imageTenantImageId`}
                currentImageId={item.imageTenantImageId}
              />
              {!hasLogo ? (
                <EditableText
                  as="span"
                  blockId={block.id}
                  path={`items.${i}.name`}
                  value={item.name}
                  placeholder="Name"
                  ariaLabel={`Logo ${i + 1} name`}
                  className="max-w-[120px] text-center text-[11px] font-semibold tracking-wide text-[var(--lp-muted)]"
                />
              ) : null}
            </div>
          );
          return (
            <div key={i} className="relative shrink-0">
              {editing ? (
                <RemoveItemButton blockId={block.id} arrayPath="items" index={i} />
              ) : null}
              {!editing && item.href ? (
                <a href={item.href} target="_blank" rel="noopener noreferrer" className="inline-flex">
                  {inner}
                </a>
              ) : (
                inner
              )}
            </div>
          );
        })}
        {editing ? (
          <AddItemButton
            blockId={block.id}
            arrayPath="items"
            item={{ name: "Brand" }}
            label="Add logo"
            className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-dashed border-emerald-400 bg-emerald-50/60 px-3 py-2 text-xs font-semibold text-emerald-700 transition hover:bg-emerald-100"
          />
        ) : null}
      </div>
    </div>
  );
}
