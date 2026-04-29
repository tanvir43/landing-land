"use client";

import type { ReactNode } from "react";

/**
 * Focus-linking contract between the admin editor's Blocks list and the
 * live preview. When supplied to the preview tree, rendered blocks are
 * wrapped so hover/click events on either side highlight — and scroll
 * into view — the counterpart on the other side.
 *
 * `scrollSource` tracks which side initiated the latest selection so
 * the opposite side can decide whether to auto-scroll; this avoids
 * feedback loops where both sides scroll each other.
 */
export type BlockHighlight = {
  hoveredBlockId: string | null;
  selectedBlockId: string | null;
  scrollSource: "left" | "right" | null;
  /**
   * Called on mouseenter/mouseleave. `source` identifies which panel
   * triggered the hover so the editor can align the opposite panel
   * beside it. Omitted on mouseleave (where `id` is null).
   */
  onHover: (id: string | null, source?: "left" | "right") => void;
  onSelect: (id: string | null, source: "left" | "right") => void;
};

/**
 * Wraps a single preview block with editor-linking affordances.
 *
 * When `highlight` is omitted, renders children as a plain fragment —
 * no wrapper DOM, no listeners — so public `/landing/[slug]` pages
 * stay identical to before.
 */
export function BlockHighlightWrap({
  blockId,
  blockType,
  highlight,
  children,
}: {
  blockId: string;
  blockType: string;
  highlight?: BlockHighlight;
  children: ReactNode;
}) {
  const isHovered = highlight?.hoveredBlockId === blockId;
  const isSelected = highlight?.selectedBlockId === blockId;

  if (!highlight) {
    return <>{children}</>;
  }

  const showOverlay = isHovered || isSelected;

  return (
    <div
      data-editor-block-id={blockId}
      onMouseEnter={() => highlight.onHover(blockId, "right")}
      onMouseLeave={() => {
        if (highlight.hoveredBlockId === blockId) highlight.onHover(null);
      }}
      onClick={() => highlight.onSelect(blockId, "right")}
      className="relative"
    >
      {children}
      {showOverlay ? (
        <div
          aria-hidden
          className={`pointer-events-none absolute inset-0 z-[5] transition-[box-shadow] ${
            isSelected
              ? "ring-2 ring-inset ring-emerald-600"
              : "ring-1 ring-inset ring-emerald-400/80"
          }`}
        />
      ) : null}
      {isSelected ? (
        <div className="pointer-events-none absolute left-2 top-2 z-[6] rounded-md bg-emerald-700 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-white shadow">
          Editing · {blockType}
        </div>
      ) : null}
    </div>
  );
}
