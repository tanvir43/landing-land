"use client";

import type { LandingBlock, LandingThemeLocale } from "@/lib/landing-blocks";
import { Check, X } from "lucide-react";
import { EditableText } from "@/components/landing-builder/edit/EditableText";
import { useEditController } from "@/components/landing-builder/edit/EditController";
import {
  AddItemButton,
  RemoveItemButton,
} from "@/components/landing-builder/edit/EditableItemControls";
import { fdfContainer } from "./fdf-layout";

type ComparisonBlock = Extract<LandingBlock, { type: "comparison" }>;

function CheckCell({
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
          ? "inline-flex h-9 w-9 items-center justify-center rounded-full bg-[var(--lp-primary)] text-[var(--lp-primary-ink)] sm:h-8 sm:w-8"
          : "inline-flex h-9 w-9 items-center justify-center rounded-full border border-[var(--lp-border)] bg-[var(--lp-surface)] text-[var(--lp-primary)] sm:h-8 sm:w-8"
      }
    >
      <Check className="h-4 w-4 sm:h-3.5 sm:w-3.5" strokeWidth={2.5} />
    </span>
  ) : (
    <span
      aria-label="Not included"
      className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[var(--lp-border)] text-[var(--lp-muted)] sm:h-8 sm:w-8"
    >
      <X className="h-4 w-4 sm:h-3.5 sm:w-3.5" strokeWidth={2} />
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
 * Offer matrix — editorial table, single-column mobile stack; minimal decoration.
 */
export function FdfOfferCompare({
  block,
  locale = "en",
}: {
  block: ComparisonBlock;
  locale?: LandingThemeLocale;
}) {
  const ctrl = useEditController();
  const editing = Boolean(ctrl);
  const { columns, rows } = block;
  if (columns.length === 0 && !editing) return null;

  const subDefault =
    locale === "bn" ? "আপনার বান্ডেল বনাম আলাদা কেনাকাটা" : "Your bundle vs buying separately";
  const criteriaDefault = locale === "bn" ? "ক্রাইটেরিয়া" : "Criteria";
  const newRowValues = columns.map(() => false);

  return (
    <div className={fdfContainer}>
      <div className="max-w-2xl">
        <EditableText
          as="h2"
          blockId={block.id}
          path="heading"
          value={block.heading}
          hideWhenEmpty
          placeholder="Section heading"
          ariaLabel="Comparison heading"
          className="break-words font-display font-bold tracking-tight text-[var(--lp-text)]"
          style={{ fontSize: "var(--lp-text-2xl)", lineHeight: 1.2 }}
        />
        <EditableText
          as="p"
          blockId={block.id}
          path="subheading"
          value={block.subheading?.trim() || subDefault}
          placeholder={subDefault}
          ariaLabel="Comparison subheading"
          className="mt-2 text-sm text-[var(--lp-muted)]"
        />
      </div>

      <div className="mt-8 hidden overflow-x-auto sm:block">
        <div className="min-w-[36rem] overflow-hidden rounded-[var(--lp-radius-lg)] border border-[var(--lp-border)] bg-[var(--lp-surface)] shadow-sm lg:min-w-0">
          <table className="w-full min-w-0 border-collapse text-left">
            <thead>
              <tr className="border-b border-[var(--lp-border)] bg-[var(--lp-surface-alt)]">
                <th
                  scope="col"
                  className="p-4 text-xs font-semibold uppercase tracking-wide text-[var(--lp-muted)] sm:p-5"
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
                        ? "border-l-2 border-l-[var(--lp-accent)] p-4 text-center text-sm font-semibold text-[var(--lp-text)] sm:p-5"
                        : "p-4 text-center text-sm font-medium text-[var(--lp-muted)] sm:p-5"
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
                <tr key={ri} className={ri < rows.length - 1 ? "border-b border-[var(--lp-border)]" : undefined}>
                  <th
                    scope="row"
                    className="relative p-4 text-left text-sm font-medium text-[var(--lp-text)] sm:p-5"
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
                          ? "border-l-2 border-l-[var(--lp-accent)]/80 bg-[var(--lp-surface-alt)]/60 p-4 text-center sm:p-5"
                          : "p-4 text-center sm:p-5"
                      }
                    >
                      <CheckCell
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
      </div>

      <div className="mt-6 space-y-4 sm:hidden">
        {rows.map((row, ri) => (
          <div
            key={ri}
            className="relative rounded-[var(--lp-radius-lg)] border border-[var(--lp-border)] bg-[var(--lp-surface)] p-4 shadow-sm"
          >
            {editing ? <RemoveItemButton blockId={block.id} arrayPath="rows" index={ri} /> : null}
            <EditableText
              as="p"
              blockId={block.id}
              path={`rows.${ri}.feature`}
              value={row.feature}
              placeholder="Feature"
              ariaLabel={`Row ${ri + 1} feature`}
              className="mb-3 text-sm font-semibold text-[var(--lp-text)]"
            />
            <dl className="space-y-1">
              {columns.map((col, ci) => (
                <div
                  key={ci}
                  className={`flex min-h-[48px] items-center justify-between gap-3 rounded-[var(--lp-radius-sm)] px-2 py-2 ${
                    col.isUs ? "bg-[var(--lp-surface-alt)]" : ""
                  }`}
                >
                  <dt className="min-w-0 shrink text-xs font-medium leading-snug text-[var(--lp-muted)]">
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
                    <CheckCell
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
    </div>
  );
}
