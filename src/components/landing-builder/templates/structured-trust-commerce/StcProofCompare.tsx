"use client";

import type { LandingBlock, LandingThemeLocale } from "@/lib/landing-blocks";
import { Check, X } from "lucide-react";
import { EditableText } from "@/components/landing-builder/edit/EditableText";
import { useEditController } from "@/components/landing-builder/edit/EditController";
import {
  AddItemButton,
  RemoveItemButton,
} from "@/components/landing-builder/edit/EditableItemControls";
import { stcFrame, stcGutter, stcMax } from "./stc-layout";
import { StcSectionShell } from "./StcSectionShell";
import { stcCommercialIndex } from "./stc-utils";

type Block = Extract<LandingBlock, { type: "comparison" }>;

function CompareCell({
  on,
  emphasize,
  editing,
  onToggle,
}: {
  on: boolean;
  emphasize: boolean;
  editing: boolean;
  onToggle: () => void;
}) {
  const inner = on ? (
    <span
      className={
        emphasize
          ? "inline-flex h-8 w-8 items-center justify-center rounded-full bg-[var(--lp-primary)]/12 text-[var(--lp-primary)]"
          : "inline-flex h-8 w-8 items-center justify-center rounded-full border border-[var(--lp-border)] bg-[var(--lp-surface-alt)] text-[var(--lp-muted)]"
      }
      aria-label="Included"
    >
      <Check className="h-4 w-4" strokeWidth={2.5} aria-hidden />
    </span>
  ) : (
    <span
      className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[var(--lp-border)]/80 bg-[var(--lp-surface-alt)] text-[var(--lp-muted)]/55"
      aria-label="Not included"
    >
      <X className="h-4 w-4" strokeWidth={2} aria-hidden />
    </span>
  );

  if (!editing) return inner;

  return (
    <button
      type="button"
      title={on ? "Click to mark as not included" : "Click to mark as included"}
      aria-label="Toggle included"
      onClick={(e) => {
        e.stopPropagation();
        onToggle();
      }}
      className="rounded-full transition hover:ring-2 hover:ring-emerald-400"
    >
      {inner}
    </button>
  );
}

/**
 * Proof comparison — calm framed table; “us” column emphasized, typical market muted.
 */
export function StcProofCompare({ block, locale }: { block: Block; locale: LandingThemeLocale }) {
  const ctrl = useEditController();
  const editing = Boolean(ctrl);
  const { columns, rows } = block;
  const leading = locale === "bn" ? "var(--lp-leading-bn)" : "var(--lp-leading-en)";
  if (columns.length === 0 && !editing) return null;

  const compareLabel = locale === "bn" ? "তুলনা" : "Compare";
  const criteriaDefault = locale === "bn" ? "মানদণ্ড" : "Criteria";
  const newRowValues = columns.map(() => false);

  return (
    <StcSectionShell tone="panel">
      <div className={`${stcMax} ${stcGutter}`}>
        <div className="mx-auto max-w-2xl text-center md:mx-0 md:max-w-none md:text-left">
          <p className="font-display text-[11px] font-medium uppercase tracking-[0.18em] text-[var(--lp-accent)]">
            <EditableText
              as="span"
              blockId={block.id}
              path="sectionLabel"
              value={block.sectionLabel?.trim() || stcCommercialIndex(locale, 2)}
              placeholder={stcCommercialIndex(locale, 2)}
              ariaLabel="Section index"
              className="text-[var(--lp-muted)]"
            />
            <span className="mx-2 text-[var(--lp-border)]" aria-hidden>
              /
            </span>
            <EditableText
              as="span"
              blockId={block.id}
              path="sectionEyebrow"
              value={block.sectionEyebrow?.trim() || compareLabel}
              placeholder={compareLabel}
              ariaLabel="Section tag"
            />
          </p>
          <EditableText
            as="h2"
            blockId={block.id}
            path="heading"
            value={block.heading}
            hideWhenEmpty
            placeholder="Section heading"
            ariaLabel="Comparison heading"
            className="mt-3 font-display text-2xl font-semibold tracking-tight text-[var(--lp-text)] sm:text-3xl"
            style={{ lineHeight: locale === "bn" ? 1.22 : 1.12 }}
          />
          <EditableText
            as="p"
            blockId={block.id}
            path="subheading"
            value={block.subheading}
            hideWhenEmpty
            multiline
            placeholder="Subheading"
            ariaLabel="Comparison subheading"
            className="mt-3 text-[var(--lp-muted)]"
            style={{ fontSize: "var(--lp-text-base)", lineHeight: leading }}
          />
        </div>

        <div className={`${stcFrame} mt-10 overflow-hidden bg-[var(--lp-surface)] md:mt-12`}>
          <div className="hidden md:block">
            <table className="w-full border-collapse text-left">
              <thead>
                <tr className="border-b border-[var(--lp-border)] bg-[var(--lp-highlight,var(--lp-bg))]">
                  <th
                    scope="col"
                    className="px-5 py-4 font-display text-[11px] font-medium uppercase tracking-[0.14em] text-[var(--lp-muted)]"
                  >
                    <EditableText
                      as="span"
                      blockId={block.id}
                      path="criteriaColumnLabel"
                      value={block.criteriaColumnLabel}
                      placeholder={criteriaDefault}
                      ariaLabel="Criteria column label"
                    />
                  </th>
                  {columns.map((col, i) => (
                    <th
                      key={i}
                      scope="col"
                      className={
                        col.isUs
                          ? "border-l-2 border-l-[var(--lp-accent)]/80 px-5 py-4 text-center font-display text-sm font-semibold text-[var(--lp-text)]"
                          : "px-5 py-4 text-center font-display text-sm font-medium text-[var(--lp-muted)]"
                      }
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
                  <tr
                    key={ri}
                    className={ri < rows.length - 1 ? "border-b border-[var(--lp-border)]/80" : ""}
                  >
                    <th
                      scope="row"
                      className="relative px-5 py-4 font-medium text-[var(--lp-text)]"
                      style={{ fontSize: "var(--lp-text-sm)", lineHeight: leading }}
                    >
                      {editing ? (
                        <RemoveItemButton
                          blockId={block.id}
                          arrayPath="rows"
                          index={ri}
                          className="absolute left-1 top-1/2 z-[8] inline-flex h-5 w-5 -translate-y-1/2 items-center justify-center rounded-full bg-red-600 text-white shadow hover:bg-red-700"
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
                    </th>
                    {columns.map((col, ci) => (
                      <td
                        key={ci}
                        className={
                          col.isUs
                            ? "border-l-2 border-l-[var(--lp-accent)]/50 bg-[var(--lp-highlight,var(--lp-bg))]/50 px-5 py-4 text-center"
                            : "px-5 py-4 text-center"
                        }
                      >
                        <CompareCell
                          on={row.values[ci] === true}
                          emphasize={col.isUs === true}
                          editing={editing}
                          onToggle={() =>
                            ctrl?.patchField(
                              block.id,
                              `rows.${ri}.values.${ci}`,
                              !(row.values[ci] === true),
                            )
                          }
                        />
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="divide-y divide-[var(--lp-border)]/80 md:hidden">
            {rows.map((row, ri) => (
              <div key={ri} className="relative px-4 py-5">
                {editing ? (
                  <RemoveItemButton blockId={block.id} arrayPath="rows" index={ri} />
                ) : null}
                <EditableText
                  as="p"
                  blockId={block.id}
                  path={`rows.${ri}.feature`}
                  value={row.feature}
                  placeholder="Feature"
                  ariaLabel={`Row ${ri + 1} feature`}
                  className="font-semibold text-[var(--lp-text)]"
                  style={{ fontSize: "var(--lp-text-sm)" }}
                />
                <dl className="mt-4 space-y-2">
                  {columns.map((col, ci) => (
                    <div
                      key={ci}
                      className={`flex min-h-[44px] items-center justify-between gap-3 rounded-[var(--lp-radius-sm)] px-2 py-2 ${
                        col.isUs ? "bg-[var(--lp-highlight,var(--lp-bg))]/60" : ""
                      }`}
                    >
                      <dt className="min-w-0 text-xs font-medium leading-snug text-[var(--lp-muted)]">
                        <EditableText
                          as="span"
                          blockId={block.id}
                          path={`columns.${ci}.label`}
                          value={col.label}
                          placeholder="Column"
                          ariaLabel={`Column ${ci + 1} label`}
                        />
                      </dt>
                      <dd className="flex shrink-0 items-center justify-center">
                        <CompareCell
                          on={row.values[ci] === true}
                          emphasize={col.isUs === true}
                          editing={editing}
                          onToggle={() =>
                            ctrl?.patchField(
                              block.id,
                              `rows.${ri}.values.${ci}`,
                              !(row.values[ci] === true),
                            )
                          }
                        />
                      </dd>
                    </div>
                  ))}
                </dl>
              </div>
            ))}
          </div>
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
      </div>
    </StcSectionShell>
  );
}
