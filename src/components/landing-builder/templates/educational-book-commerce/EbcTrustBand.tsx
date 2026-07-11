"use client";

import type { LandingBlock, LandingThemeLocale } from "@/lib/landing-blocks";
import { EditableText } from "@/components/landing-builder/edit/EditableText";
import { useEditController } from "@/components/landing-builder/edit/EditController";
import {
  AddItemButton,
  RemoveItemButton,
} from "@/components/landing-builder/edit/EditableItemControls";
import { EbcSectionShell } from "./EbcSectionShell";
import { ebcLeadingVar } from "./ebc-utils";

type Block = Extract<LandingBlock, { type: "metrics" }>;

/**
 * Trust metrics band — COD, dispatch, support window.
 */
export function EbcTrustBand({
  block,
  locale,
  toneIndex,
}: {
  block: Block;
  locale: LandingThemeLocale;
  toneIndex: number;
}) {
  const leading = ebcLeadingVar(locale);
  const editing = Boolean(useEditController());
  const items = block.items;
  if (items.length === 0 && !editing) return null;

  return (
    <EbcSectionShell toneIndex={toneIndex}>
      <div className="mx-auto w-full max-w-4xl min-w-0 px-4 sm:px-6" data-maslama-vc="trust">
        <EditableText
          as="h2"
          blockId={block.id}
          path="heading"
          value={block.heading}
          hideWhenEmpty
          placeholder={locale === "bn" ? "কেন আমাদের বিশ্বাস করবেন" : "Why trust us"}
          ariaLabel="Trust band heading"
          className="text-center text-xl font-semibold text-[var(--lp-text)] sm:text-2xl"
          style={{ lineHeight: leading }}
        />

        <div
          className={`grid gap-4 rounded-[var(--lp-radius-md)] border border-[var(--lp-border)] bg-[var(--lp-surface)] p-4 sm:grid-cols-3 sm:gap-6 sm:p-6 ${
            block.heading?.trim() ? "mt-6 sm:mt-8" : ""
          }`}
        >
          {items.map((item, i) => (
            <div key={i} className="relative flex min-w-0 flex-col items-center gap-1 text-center">
              <RemoveItemButton blockId={block.id} arrayPath="items" index={i} />
              <div className="flex flex-wrap items-baseline justify-center gap-x-1 font-bold tabular-nums text-[var(--lp-primary)]">
                <EditableText
                  as="span"
                  blockId={block.id}
                  path={`items.${i}.value`}
                  value={item.value}
                  placeholder="00"
                  ariaLabel={`Trust metric ${i + 1} value`}
                  className="text-2xl sm:text-3xl"
                />
                <EditableText
                  as="span"
                  blockId={block.id}
                  path={`items.${i}.suffix`}
                  value={item.suffix}
                  hideWhenEmpty
                  placeholder=""
                  ariaLabel={`Trust metric ${i + 1} suffix`}
                  className="text-base font-semibold text-[var(--lp-muted)]"
                />
              </div>
              <EditableText
                as="p"
                blockId={block.id}
                path={`items.${i}.label`}
                value={item.label}
                placeholder="Label"
                ariaLabel={`Trust metric ${i + 1} label`}
                className="text-sm font-medium text-[var(--lp-muted)]"
                style={{ lineHeight: leading }}
              />
            </div>
          ))}
        </div>

        {editing ? (
          <div className="mt-6 flex justify-center">
            <AddItemButton
              blockId={block.id}
              arrayPath="items"
              item={{ value: "New", label: "Label" }}
              label="Add metric"
            />
          </div>
        ) : null}
      </div>
    </EbcSectionShell>
  );
}
