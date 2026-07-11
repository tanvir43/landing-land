"use client";

import type { LandingBlock, LandingThemeLocale } from "@/lib/landing-blocks";
import { ArrowRight } from "lucide-react";
import { EditableText } from "@/components/landing-builder/edit/EditableText";
import { useEditController } from "@/components/landing-builder/edit/EditController";
import {
  AddItemButton,
  RemoveItemButton,
} from "@/components/landing-builder/edit/EditableItemControls";
import { csfChapter, csfH2 } from "./csf-layout";
import { csfChapterLabel, csfLeadingVar } from "./csf-utils";

type Block = Extract<LandingBlock, { type: "comparison" }>;

/**
 * Transformation showcase — before/after outcome framing (not marketplace compare).
 */
export function CsfTransformationShowcase({
  block,
  locale,
}: {
  block: Block;
  locale: LandingThemeLocale;
}) {
  const ctrl = useEditController();
  const editing = Boolean(ctrl);
  const leading = csfLeadingVar(locale);
  const { columns, rows } = block;
  if (columns.length < 2 && !editing) return null;

  let beforeIdx = columns.findIndex((c) => !c.isUs);
  if (beforeIdx < 0) beforeIdx = 0;
  let afterIdx = columns.findIndex((c) => c.isUs);
  if (afterIdx < 0) afterIdx = columns.length > 1 ? 1 : 0;
  const beforeCol = columns[beforeIdx];
  const afterCol = columns[afterIdx] ?? columns[1];
  const newRowValues = columns.map(() => false);

  return (
    <div>
      <EditableText
        as="p"
        blockId={block.id}
        path="sectionLabel"
        value={block.sectionLabel?.trim() || csfChapterLabel(locale, 4)}
        placeholder={csfChapterLabel(locale, 4)}
        ariaLabel="Section step label"
        className={csfChapter}
      />
      <EditableText
        as="h2"
        blockId={block.id}
        path="heading"
        value={block.heading}
        hideWhenEmpty
        placeholder="Section heading"
        ariaLabel="Transformation heading"
        className={`${csfH2} mt-4 max-w-2xl`}
        style={{ lineHeight: locale === "bn" ? 1.2 : 1.12 }}
      />
      <EditableText
        as="p"
        blockId={block.id}
        path="subheading"
        value={block.subheading}
        hideWhenEmpty
        placeholder="Supporting text"
        ariaLabel="Transformation subheading"
        className="mt-3 max-w-xl text-[var(--lp-muted)]"
        style={{ fontSize: "var(--lp-text-base)", lineHeight: leading }}
      />

      <div className="mt-10 grid gap-4 md:grid-cols-2 md:gap-6">
        <div className="rounded-[var(--lp-radius-lg)] border border-[var(--lp-border)] bg-[var(--lp-surface-alt)]/80 p-5 sm:p-6">
          <EditableText
            as="p"
            blockId={block.id}
            path={`columns.${beforeIdx}.label`}
            value={beforeCol?.label}
            placeholder="Before label"
            ariaLabel="Before column label"
            className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[var(--lp-muted)]"
          />
          <ul className="mt-4 space-y-3">
            {rows.map((row, i) => (
              <li
                key={i}
                className="relative flex items-start gap-2 text-sm text-[var(--lp-muted)] line-through decoration-[var(--lp-border)]"
              >
                {editing ? (
                  <RemoveItemButton blockId={block.id} arrayPath="rows" index={i} />
                ) : null}
                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--lp-muted)]/40" />
                <EditableText
                  as="span"
                  blockId={block.id}
                  path={`rows.${i}.feature`}
                  value={row.feature}
                  placeholder="Outcome"
                  ariaLabel={`Row ${i + 1} feature`}
                  className={editing ? "min-w-0 flex-1 pl-5" : "min-w-0 flex-1"}
                />
              </li>
            ))}
          </ul>
        </div>

        <div className="relative rounded-[var(--lp-radius-lg)] border border-[var(--lp-accent)]/35 bg-[var(--lp-surface)] p-5 shadow-[0_20px_40px_-24px_rgba(0,0,0,0.18)] sm:p-6">
          <EditableText
            as="p"
            blockId={block.id}
            path={`columns.${afterIdx}.label`}
            value={afterCol?.label}
            placeholder="After label"
            ariaLabel="After column label"
            className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[var(--lp-accent)]"
          />
          <ul className="mt-4 space-y-3">
            {rows.map((row, i) => {
              const afterOn = row.values[afterIdx] ?? row.values[1];
              if (!afterOn && !editing) return null;
              return (
                <li key={i} className="flex items-start gap-2 text-sm font-medium text-[var(--lp-text)]">
                  <ArrowRight className="mt-0.5 h-4 w-4 shrink-0 text-[var(--lp-accent)]" aria-hidden />
                  <EditableText
                    as="span"
                    blockId={block.id}
                    path={`rows.${i}.feature`}
                    value={row.feature}
                    placeholder="Outcome"
                    ariaLabel={`Row ${i + 1} feature`}
                    className="min-w-0 flex-1"
                  />
                </li>
              );
            })}
          </ul>
        </div>
      </div>
      {editing ? (
        <div className="mt-4 flex justify-center">
          <AddItemButton
            blockId={block.id}
            arrayPath="rows"
            item={{ feature: "New outcome", values: newRowValues }}
            label="Add outcome"
          />
        </div>
      ) : null}
    </div>
  );
}
