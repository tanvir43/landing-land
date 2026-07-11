"use client";

import type { LandingBlock } from "@/lib/landing-blocks";
import { Check, X } from "lucide-react";
import { EditableText } from "@/components/landing-builder/edit/EditableText";
import { useEditController } from "@/components/landing-builder/edit/EditController";
import {
  AddItemButton,
  RemoveItemButton,
} from "@/components/landing-builder/edit/EditableItemControls";

/**
 * Us-vs-them checkmark matrix. Columns are labeled (typically one
 * flagged `isUs: true` for the brand column and one or more generic
 * competitor columns) and each row lists a feature plus one boolean
 * per column.
 *
 * The `isUs` column gets a primary-tinted background treatment across
 * the full row so the brand's win stands out at a glance. Renders two
 * layouts: a proper `<table>` on sm+ screens, and a stacked card view
 * on very narrow viewports where horizontal scrolling would feel
 * awkward.
 *
 * Inside the visual editor every text field is inline-editable and each
 * checkmark toggles on click; on public pages it renders read-only.
 */
export function ComparisonBlock({
  block,
}: {
  block: Extract<LandingBlock, { type: "comparison" }>;
}) {
  const ctrl = useEditController();
  const editing = Boolean(ctrl);
  const { columns, rows } = block;
  if (columns.length === 0 && !editing) return null;

  const criteriaLabel = block.criteriaColumnLabel?.trim() || "Feature";
  const newRowValues = columns.map(() => false);

  return (
    <section
      className="mx-auto max-w-5xl px-4"
      style={{ paddingTop: "var(--lp-section-y)", paddingBottom: "var(--lp-section-y)" }}
    >
      {block.heading || editing ? (
        <EditableText
          as="h2"
          blockId={block.id}
          path="heading"
          value={block.heading}
          hideWhenEmpty={!editing}
          placeholder="Section heading"
          ariaLabel="Comparison heading"
          className="mb-3 text-center font-bold text-[var(--lp-text)]"
          style={{ fontSize: "var(--lp-text-3xl)" }}
        />
      ) : null}

      {block.subheading || editing ? (
        <EditableText
          as="p"
          blockId={block.id}
          path="subheading"
          value={block.subheading}
          hideWhenEmpty={!editing}
          multiline
          placeholder="Intro line (optional)"
          ariaLabel="Comparison subheading"
          className="mx-auto mb-10 max-w-2xl break-words text-center text-[var(--lp-muted)]"
        />
      ) : (
        <div className="mb-10" />
      )}

      <div
        className="hidden overflow-hidden rounded-[var(--lp-radius-xl)] border border-[var(--lp-border)] bg-[var(--lp-surface)] sm:block"
        style={{ boxShadow: "var(--lp-shadow-md)" }}
      >
        <table className="w-full border-collapse text-left">
          <thead>
            <tr className="border-b border-[var(--lp-border)]">
              <th
                scope="col"
                className="p-5 font-semibold uppercase tracking-wide text-[var(--lp-muted)]"
                style={{ fontSize: "var(--lp-text-xs)" }}
              >
                <EditableText
                  as="span"
                  blockId={block.id}
                  path="criteriaColumnLabel"
                  value={editing ? block.criteriaColumnLabel : criteriaLabel}
                  placeholder="Feature"
                  ariaLabel="Criteria column label"
                />
              </th>
              {columns.map((col, i) => (
                <th
                  key={i}
                  scope="col"
                  className={
                    col.isUs
                      ? "relative bg-[var(--lp-primary-50)] p-5 text-center font-bold text-[var(--lp-primary-700)]"
                      : "relative p-5 text-center font-semibold text-[var(--lp-text)]"
                  }
                  style={{ fontSize: "var(--lp-text-base)" }}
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
                className={
                  ri < rows.length - 1 ? "border-b border-[var(--lp-border)]" : undefined
                }
              >
                <th
                  scope="row"
                  className="relative p-5 font-medium text-[var(--lp-text)]"
                  style={{ fontSize: "var(--lp-text-base)" }}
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
                      col.isUs ? "bg-[var(--lp-primary-50)] p-5 text-center" : "p-5 text-center"
                    }
                  >
                    <CheckMark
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

      <div className="space-y-4 sm:hidden">
        {rows.map((row, ri) => (
          <div
            key={ri}
            className="relative rounded-[var(--lp-radius-lg)] border border-[var(--lp-border)] bg-[var(--lp-surface)] p-4"
            style={{ boxShadow: "var(--lp-shadow-sm)" }}
          >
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
              className="mb-3 break-words font-semibold text-[var(--lp-text)]"
              style={{ fontSize: "var(--lp-text-base)" }}
            />
            <dl className="space-y-2">
              {columns.map((col, ci) => (
                <div
                  key={ci}
                  className={
                    col.isUs
                      ? "flex items-center justify-between rounded-[var(--lp-radius-sm)] bg-[var(--lp-primary-50)] px-3 py-2"
                      : "flex items-center justify-between px-3 py-2"
                  }
                >
                  <dt
                    className={
                      col.isUs
                        ? "min-w-0 shrink font-bold text-[var(--lp-primary-700)]"
                        : "min-w-0 shrink font-medium text-[var(--lp-muted)]"
                    }
                    style={{ fontSize: "var(--lp-text-sm)" }}
                  >
                    <EditableText
                      as="span"
                      blockId={block.id}
                      path={`columns.${ci}.label`}
                      value={col.label}
                      placeholder="Column"
                      ariaLabel={`Column ${ci + 1} label`}
                    />
                  </dt>
                  <dd>
                    <CheckMark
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
    </section>
  );
}

function CheckMark({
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
      aria-label="Included"
      className={
        emphasize
          ? "inline-flex h-7 w-7 items-center justify-center rounded-full bg-[var(--lp-primary)] text-[var(--lp-primary-ink)]"
          : "inline-flex h-7 w-7 items-center justify-center rounded-full bg-[var(--lp-primary-100)] text-[var(--lp-primary-700)]"
      }
    >
      <Check className="h-4 w-4" strokeWidth={3} />
    </span>
  ) : (
    <span
      aria-label="Not included"
      className="inline-flex h-7 w-7 items-center justify-center rounded-full border border-[var(--lp-border)] text-[var(--lp-muted)]"
    >
      <X className="h-4 w-4" strokeWidth={2.5} />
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
