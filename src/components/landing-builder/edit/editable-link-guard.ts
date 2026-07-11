import type { MouseEvent as ReactMouseEvent } from "react";

/** True when the event target is an inline editor field (or inside one). */
export function isInlineEditableTarget(target: EventTarget | null): boolean {
  return (
    target instanceof HTMLElement &&
    Boolean(target.closest("[data-lp-editable], [contenteditable='true']"))
  );
}

export function hasNonEmptyTextSelection(): boolean {
  const selection = window.getSelection();
  return Boolean(selection && selection.toString().trim().length > 0);
}

/**
 * Handlers for `<a>` CTAs that wrap inline editors. Prevents hash navigation
 * while editing button copy or finishing a text selection inside the link.
 */
export function editableLinkMouseDownGuard(
  editing: boolean,
  e: ReactMouseEvent,
): void {
  if (editing && isInlineEditableTarget(e.target)) {
    e.preventDefault();
  }
}

export function editableLinkClickGuard(
  editing: boolean,
  e: ReactMouseEvent,
): void {
  if (
    editing &&
    (isInlineEditableTarget(e.target) || hasNonEmptyTextSelection())
  ) {
    e.preventDefault();
  }
}
