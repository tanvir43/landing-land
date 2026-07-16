"use client";

import { EyeOff, Plus, RotateCcw, X } from "lucide-react";

import {
  MARKETING_SECTION_LABELS,
  fieldLabel,
  type MarketingHomepageLayout,
  type MarketingSectionId,
} from "@/lib/marketing-homepage-layout";
import { useMarketingEdit } from "@/components/showcase/edit/MarketingEditContext";

/** Wraps a marketing section with hide control; hidden sections show an inline restore strip in the editor. */
export function MarketingSection({
  id,
  layout,
  children,
  className,
}: {
  id: MarketingSectionId;
  layout: MarketingHomepageLayout;
  children: React.ReactNode;
  className?: string;
}) {
  const edit = useMarketingEdit();
  const hidden = edit ? edit.isSectionHidden(id) : layout.hiddenSections.includes(id);

  if (!edit && hidden) return null;

  if (edit && hidden) {
    return (
      <div className="border-y border-dashed border-amber-300 bg-amber-50/80 px-4 py-4">
        <div className="so-marketing-container flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm font-medium text-amber-950">
            Hidden section: {MARKETING_SECTION_LABELS[id]}
          </p>
          <button
            type="button"
            onClick={() => edit.restoreSection(id)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-400 bg-white px-3 py-1.5 text-xs font-semibold text-emerald-800 hover:bg-emerald-50"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Restore section
          </button>
        </div>
      </div>
    );
  }

  if (!edit) {
    return <div className={className}>{children}</div>;
  }

  return (
    <div className={`group/mkt-section relative ${className ?? ""}`}>
      <button
        type="button"
        title={`Hide ${MARKETING_SECTION_LABELS[id]}`}
        aria-label={`Hide ${MARKETING_SECTION_LABELS[id]}`}
        onClick={(e) => {
          e.stopPropagation();
          edit.hideSection(id);
        }}
        className="absolute right-3 top-3 z-20 inline-flex items-center gap-1.5 rounded-full border border-neutral-300 bg-white/95 px-2.5 py-1 text-[11px] font-semibold text-neutral-700 opacity-0 shadow-sm transition hover:border-red-300 hover:text-red-700 group-hover/mkt-section:opacity-100"
      >
        <EyeOff className="h-3.5 w-3.5" />
        Hide block
      </button>
      {children}
    </div>
  );
}

/** Sticky restore drawer listing hidden fields + sections. */
export function MarketingRestorePanel() {
  const edit = useMarketingEdit();
  if (!edit) return null;

  const { hiddenFields, hiddenSections } = edit.doc.layout;
  if (hiddenFields.length === 0 && hiddenSections.length === 0) return null;

  return (
    <div className="border-t border-amber-200 bg-amber-50/95 px-4 py-3">
      <div className="mx-auto flex max-w-6xl flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-amber-900">
            Hidden — restore anytime
          </p>
          <div className="mt-2 flex flex-wrap gap-2">
            {hiddenSections.map((id) => (
              <button
                key={id}
                type="button"
                onClick={() => edit.restoreSection(id)}
                className="inline-flex items-center gap-1 rounded-full border border-emerald-300 bg-white px-2.5 py-1 text-xs font-semibold text-emerald-800 hover:bg-emerald-50"
              >
                <RotateCcw className="h-3 w-3" />
                Section: {MARKETING_SECTION_LABELS[id]}
              </button>
            ))}
            {hiddenFields.map((key) => (
              <button
                key={key}
                type="button"
                onClick={() => edit.restoreField(key)}
                className="inline-flex items-center gap-1 rounded-full border border-neutral-300 bg-white px-2.5 py-1 text-xs font-medium text-neutral-700 hover:bg-neutral-50"
              >
                <Plus className="h-3 w-3" />
                {fieldLabel(key)}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export function MarketingAddButton({
  label,
  onClick,
}: {
  label: string;
  onClick: () => void;
}) {
  const edit = useMarketingEdit();
  if (!edit) return null;
  return (
    <button
      type="button"
      onClick={(e) => {
        e.stopPropagation();
        onClick();
      }}
      className="inline-flex items-center gap-1.5 rounded-lg border border-dashed border-emerald-400 bg-emerald-50/70 px-3 py-1.5 text-xs font-semibold text-emerald-800 hover:bg-emerald-100"
    >
      <Plus className="h-3.5 w-3.5" />
      {label}
    </button>
  );
}

export function MarketingRemoveChipButton({
  label = "Remove",
  onClick,
}: {
  label?: string;
  onClick: () => void;
}) {
  const edit = useMarketingEdit();
  if (!edit) return null;
  return (
    <button
      type="button"
      title={label}
      aria-label={label}
      onClick={(e) => {
        e.stopPropagation();
        onClick();
      }}
      className="absolute -right-2 -top-2 z-10 inline-flex h-5 w-5 items-center justify-center rounded-full bg-red-600 text-white opacity-0 shadow-md transition hover:bg-red-700 group-hover/mkt-item:opacity-100"
    >
      <X className="h-3 w-3" />
    </button>
  );
}
