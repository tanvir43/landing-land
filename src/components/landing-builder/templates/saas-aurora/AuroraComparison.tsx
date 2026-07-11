"use client";

import { motion } from "framer-motion";
import { Check, Minus } from "lucide-react";
import type { LandingBlock, LandingThemeLocale } from "@/lib/landing-blocks";
import { EditableText } from "@/components/landing-builder/edit/EditableText";
import { useEditController } from "@/components/landing-builder/edit/EditController";
import {
  AddItemButton,
  RemoveItemButton,
} from "@/components/landing-builder/edit/EditableItemControls";
import { useViewFadeMotion } from "./_motion";

export function AuroraComparison({
  block,
  locale,
  animateEntrance = false,
}: {
  block: Extract<LandingBlock, { type: "comparison" }>;
  locale: LandingThemeLocale;
  animateEntrance?: boolean;
}) {
  const ctrl = useEditController();
  const editing = Boolean(ctrl);
  const fade = useViewFadeMotion(0, animateEntrance);
  const leading = locale === "bn" ? "var(--lp-leading-bn)" : "var(--lp-leading-en)";
  const cols = block.columns;
  const rows = block.rows;
  const usIdx = cols.findIndex((c) => c.isUs);
  const criteriaLabel = block.criteriaColumnLabel?.trim() || (locale === "bn" ? "ফিচার" : "Feature");
  const newRowValues = cols.map(() => false);

  if (cols.length === 0 && !editing) return null;

  return (
    <motion.section
      className="mx-auto min-w-0 max-w-5xl px-4"
      style={{ paddingTop: "var(--lp-section-y)", paddingBottom: "var(--lp-section-y)" }}
      {...fade}
    >
      <EditableText
        as="h2"
        blockId={block.id}
        path="heading"
        value={block.heading}
        hideWhenEmpty={!editing}
        placeholder="Section heading"
        ariaLabel="Comparison heading"
        className="mb-10 break-words text-center font-bold text-[var(--lp-text)]"
        style={{ fontSize: "var(--lp-text-3xl)", lineHeight: leading }}
      />
      <div
        className="overflow-x-auto rounded-[var(--lp-radius-lg)] border border-[var(--lp-border)] bg-[var(--lp-surface)] [-webkit-overflow-scrolling:touch]"
        style={{ boxShadow: "var(--lp-shadow-md)" }}
      >
        <table className="w-full min-w-[520px] border-collapse text-left">
          <thead>
            <tr className="border-b border-[var(--lp-border)] bg-[var(--lp-surface-alt)]">
              <th
                className="px-4 py-4 font-semibold text-[var(--lp-muted)]"
                style={{ fontSize: "var(--lp-text-sm)", width: "36%" }}
              >
                <EditableText
                  as="span"
                  blockId={block.id}
                  path="criteriaColumnLabel"
                  value={editing ? block.criteriaColumnLabel : criteriaLabel}
                  placeholder={locale === "bn" ? "ফিচার" : "Feature"}
                  ariaLabel="Criteria column label"
                />
              </th>
              {cols.map((col, i) => (
                <th
                  key={i}
                  className="relative px-4 py-4 font-bold"
                  style={{
                    fontSize: "var(--lp-text-sm)",
                    color: col.isUs ? "var(--lp-primary-700)" : "var(--lp-text)",
                    background: col.isUs ? "color-mix(in srgb, var(--lp-primary-50) 90%, transparent)" : undefined,
                  }}
                >
                  <EditableText
                    as="span"
                    blockId={block.id}
                    path={`columns.${i}.label`}
                    value={col.label}
                    placeholder="Column"
                    ariaLabel={`Column ${i + 1} label`}
                  />
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row, ri) => (
              <tr key={ri} className="border-b border-[var(--lp-border)] last:border-0">
                <td
                  className="relative px-4 py-3 font-medium text-[var(--lp-text)]"
                  style={{ fontSize: "var(--lp-text-sm)", lineHeight: leading }}
                >
                  {editing ? (
                    <RemoveItemButton
                      blockId={block.id}
                      arrayPath="rows"
                      index={ri}
                      className="absolute left-0 top-1/2 z-[8] inline-flex h-5 w-5 -translate-y-1/2 items-center justify-center rounded-full bg-red-600 text-white shadow hover:bg-red-700"
                    />
                  ) : null}
                  <EditableText
                    as="span"
                    blockId={block.id}
                    path={`rows.${ri}.feature`}
                    value={row.feature}
                    placeholder="Feature"
                    ariaLabel={`Row ${ri + 1} feature`}
                    className={editing ? "pl-6" : undefined}
                  />
                </td>
                {cols.map((_, vi) => {
                  const ok = row.values[vi] ?? false;
                  const isUsCol = usIdx === vi;
                  return (
                    <td
                      key={vi}
                      className="px-4 py-3"
                      style={{
                        background: cols[vi]?.isUs
                          ? "color-mix(in srgb, var(--lp-primary-50) 55%, transparent)"
                          : undefined,
                      }}
                    >
                      <div className="flex justify-center">
                        <CompareMark
                          on={ok}
                          emphasize={isUsCol}
                          editing={editing}
                          locale={locale}
                          onToggle={() =>
                            ctrl?.patchField(
                              block.id,
                              `rows.${ri}.values.${vi}`,
                              !(row.values[vi] === true),
                            )
                          }
                        />
                      </div>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {editing ? (
        <div className="mt-6 flex justify-center">
          <AddItemButton
            blockId={block.id}
            arrayPath="rows"
            item={{ feature: "New row", values: newRowValues }}
            label="Add row"
          />
        </div>
      ) : null}
    </motion.section>
  );
}

function CompareMark({
  on,
  emphasize,
  editing,
  locale,
  onToggle,
}: {
  on: boolean;
  emphasize: boolean;
  editing: boolean;
  locale: LandingThemeLocale;
  onToggle: () => void;
}) {
  const inner = on ? (
    <Check
      className={
        emphasize ? "h-5 w-5 text-[var(--lp-primary-600)]" : "h-5 w-5 text-emerald-600"
      }
      strokeWidth={2.5}
      aria-label={locale === "bn" ? "আছে" : "Yes"}
    />
  ) : (
    <Minus className="h-5 w-5 text-[var(--lp-muted)]" strokeWidth={2} aria-hidden />
  );

  if (!editing) return inner;

  return (
    <button
      type="button"
      title={on ? "Mark as not included" : "Mark as included"}
      aria-label="Toggle included"
      onClick={(e) => {
        e.stopPropagation();
        onToggle();
      }}
      className="rounded-full p-1 transition hover:ring-2 hover:ring-emerald-400"
    >
      {inner}
    </button>
  );
}
