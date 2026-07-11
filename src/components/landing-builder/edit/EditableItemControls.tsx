"use client";

import { Plus, X } from "lucide-react";
import { useEditController } from "./EditController";
import { hideTextField, restoreTextField } from "./hidden-text-fields";

/**
 * "＋ Add" affordance for array-backed sections (feature items, testimonials,
 * product cards, …). Renders nothing on public pages / outside the editor.
 */
export function AddItemButton({
  blockId,
  arrayPath,
  item,
  label = "Add item",
  className,
}: {
  blockId: string;
  arrayPath: string;
  /** Default-shaped item appended to the array. */
  item: unknown;
  label?: string;
  className?: string;
}) {
  const ctrl = useEditController();
  if (!ctrl) return null;
  return (
    <button
      type="button"
      onClick={(e) => {
        e.stopPropagation();
        ctrl.addArrayItem(blockId, arrayPath, item);
      }}
      className={
        className ??
        "inline-flex items-center gap-1.5 rounded-lg border border-dashed border-emerald-400 bg-emerald-50/60 px-3 py-2 text-xs font-semibold text-emerald-700 transition hover:bg-emerald-100"
      }
    >
      <Plus className="h-3.5 w-3.5" />
      {label}
    </button>
  );
}

/**
 * Small "remove" corner button for a single array item. Place inside a
 * `relative` item container. Editor-only.
 */
export function RemoveItemButton({
  blockId,
  arrayPath,
  index,
  className,
  variant = "card",
}: {
  blockId: string;
  arrayPath: string;
  index: number;
  className?: string;
  /** `chip` keeps the control inside compact pills without overlapping copy. */
  variant?: "card" | "chip";
}) {
  const ctrl = useEditController();
  if (!ctrl) return null;
  const defaultClass =
    variant === "chip"
      ? "absolute -right-5 top-1/2 z-[10] inline-flex h-5 w-5 -translate-y-1/2 items-center justify-center rounded-full bg-red-600 text-white shadow-md transition hover:bg-red-700"
      : "absolute right-1.5 top-1.5 z-[10] inline-flex h-6 w-6 items-center justify-center rounded-full bg-red-600 text-white shadow-md transition hover:bg-red-700";
  const iconClass = variant === "chip" ? "h-3 w-3" : "h-3.5 w-3.5";
  return (
    <button
      type="button"
      title="Remove"
      aria-label="Remove item"
      onClick={(e) => {
        e.stopPropagation();
        ctrl.removeArrayItem(blockId, arrayPath, index);
      }}
      className={className ?? defaultClass}
    >
      <X className={iconClass} />
    </button>
  );
}

/**
 * Hide an optional hero sub-section (e.g. the offer/price card). Sets
 * `hiddenPath` to `true` on the block. Editor-only.
 */
export function RemoveSectionButton({
  blockId,
  hiddenPath,
  title = "Remove",
  className,
  hideValue = true,
}: {
  blockId: string;
  /** Block boolean field, e.g. `dealPanelHidden`. */
  hiddenPath: string;
  title?: string;
  className?: string;
  /** Value written when hiding (default `true`; use `false` for `imageSectionEnabled`). */
  hideValue?: unknown;
}) {
  const ctrl = useEditController();
  if (!ctrl) return null;
  return (
    <button
      type="button"
      title={title}
      aria-label={title}
      onClick={(e) => {
        e.stopPropagation();
        ctrl.patchField(blockId, hiddenPath, hideValue);
      }}
      className={
        className ??
        "absolute right-1.5 top-1.5 z-[10] inline-flex h-6 w-6 items-center justify-center rounded-full bg-red-600 text-white shadow-md transition hover:bg-red-700"
      }
    >
      <X className="h-3.5 w-3.5" />
    </button>
  );
}

/** Restore a section hidden via {@link RemoveSectionButton}. Editor-only. */
export function RestoreSectionButton({
  blockId,
  hiddenPath,
  label = "Add section",
  className,
  restoreValue = false,
}: {
  blockId: string;
  hiddenPath: string;
  label?: string;
  className?: string;
  /** Value written when restoring (default `false`; use `true` for `imageSectionEnabled`). */
  restoreValue?: unknown;
}) {
  const ctrl = useEditController();
  if (!ctrl) return null;
  return (
    <button
      type="button"
      onClick={(e) => {
        e.stopPropagation();
        ctrl.patchField(blockId, hiddenPath, restoreValue);
      }}
      className={
        className ??
        "inline-flex items-center gap-1.5 rounded-lg border border-dashed border-emerald-400 bg-emerald-50/60 px-3 py-2 text-xs font-semibold text-emerald-700 transition hover:bg-emerald-100"
      }
    >
      <Plus className="h-3.5 w-3.5" />
      {label}
    </button>
  );
}

/** Hide a single inline text field on a block (restorable in the editor). */
export function RemoveTextFieldButton({
  blockId,
  path,
  title = "Remove text",
  className,
}: {
  blockId: string;
  path: string;
  title?: string;
  className?: string;
}) {
  const ctrl = useEditController();
  if (!ctrl) return null;
  return (
    <button
      type="button"
      title={title}
      aria-label={title}
      onClick={(e) => {
        e.stopPropagation();
        hideTextField(ctrl, blockId, path);
      }}
      className={
        className ??
        "absolute -right-1.5 -top-1.5 z-[12] inline-flex h-5 w-5 items-center justify-center rounded-full bg-red-600 text-white opacity-0 shadow-md transition hover:bg-red-700 group-hover/lp-txt:opacity-100 group-focus-within/lp-txt:opacity-100"
      }
    >
      <X className="h-3 w-3" />
    </button>
  );
}

/** Restore a text field hidden via {@link RemoveTextFieldButton}. */
export function RestoreTextFieldButton({
  blockId,
  path,
  label = "Restore text",
  className,
}: {
  blockId: string;
  path: string;
  label?: string;
  className?: string;
}) {
  const ctrl = useEditController();
  if (!ctrl) return null;
  return (
    <button
      type="button"
      onClick={(e) => {
        e.stopPropagation();
        restoreTextField(ctrl, blockId, path);
      }}
      className={
        className ??
        "inline-flex items-center gap-1.5 rounded-lg border border-dashed border-emerald-400 bg-emerald-50/60 px-3 py-1.5 text-xs font-semibold text-emerald-700 transition hover:bg-emerald-100"
      }
    >
      <Plus className="h-3.5 w-3.5" />
      {label}
    </button>
  );
}
