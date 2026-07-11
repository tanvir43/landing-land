"use client";

import {
  useRef,
  useState,
  type CSSProperties,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
} from "react";
import {
  ArrowDown,
  ArrowUp,
  Copy,
  Maximize2,
  Minimize2,
  Plus,
  RotateCcw,
  Settings2,
  Trash2,
} from "lucide-react";
import {
  ALLOWED_TYPES,
  type LandingBlockLayout,
  type LandingBlockStyles,
  type LandingBlockType,
} from "@/lib/landing-blocks";
import { useEditController } from "./edit/EditController";
import { BlockFieldStylesProvider } from "./edit/BlockFieldStyles";
import {
  SectionStretchHeightProvider,
} from "./edit/SectionStretchContext";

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

const ADD_MENU_LABELS: Partial<Record<LandingBlockType, string>> = {
  hero: "Hero",
  "feature-grid": "Feature grid",
  "package-grid": "Product cards",
  "section-nav": "Section nav",
  "image-text": "Image + text",
  video: "Video",
  "bullet-list": "Bullet list",
  usecases: "Use cases",
  testimonials: "Testimonials",
  faq: "FAQ",
  cta: "Call to action",
  checkout: "Checkout",
  "logo-strip": "Logo strip",
  metrics: "Metrics",
  integrations: "Integrations",
  comparison: "Comparison",
  "product-price": "Price compare",
};

/** Minimum height a section can be dragged down to. */
const MIN_SECTION_HEIGHT = 40;

/** Hero blocks store minHeight for the banner image only — not the outer wrap. */
function blockLayoutAppliesToWrapper(blockType: string): boolean {
  return blockType !== "hero";
}

/**
 * Outer container style for a section from its `blockLayout`. Currently only
 * applies an editor-set `minHeight`; unset leaves the section untouched so
 * templates render exactly as designed.
 */
export function blockLayoutContainerStyle(
  layout: LandingBlockLayout | undefined,
  blockType?: string,
): CSSProperties | undefined {
  if (!layout?.minHeight) return undefined;
  if (blockType && !blockLayoutAppliesToWrapper(blockType)) return undefined;
  const px = `${layout.minHeight}px`;
  return { minHeight: px, height: px };
}

/** True when the editor (or saved layout) set an explicit section height. */
export function blockHasCustomHeight(
  layout: LandingBlockLayout | undefined,
  blockType?: string,
): boolean {
  if (!layout?.minHeight) return false;
  if (blockType && !blockLayoutAppliesToWrapper(blockType)) return false;
  return true;
}

function resizeBaseHeight(
  wrapEl: HTMLDivElement | null,
  blockType: string,
  stored?: number,
): number {
  if (typeof stored === "number" && stored > 0) return stored;
  if (!wrapEl) return MIN_SECTION_HEIGHT;
  if (blockType === "hero") {
    const banner = wrapEl.querySelector("[data-lp-hero-banner]");
    if (banner instanceof HTMLElement && banner.offsetHeight > 0) {
      return banner.offsetHeight;
    }
  }
  return wrapEl.offsetHeight || MIN_SECTION_HEIGHT;
}

/**
 * Floating per-section controls shown on the selected block in the canvas.
 * Rendered only when the visual edit controller is present.
 */
function SelectionToolbar({
  blockId,
  blockType,
  hasHeight,
  onTaller,
  onShorter,
  onResetHeight,
}: {
  blockId: string;
  blockType: string;
  hasHeight: boolean;
  onTaller: () => void;
  onShorter: () => void;
  onResetHeight: () => void;
}) {
  const ctrl = useEditController();
  const [addOpen, setAddOpen] = useState(false);
  if (!ctrl) return null;

  const btn =
    "inline-flex h-7 w-7 items-center justify-center rounded-md text-white/90 hover:bg-white/20";

  return (
    <div
      className="pointer-events-auto absolute right-2 top-2 z-[8] flex h-auto w-auto shrink-0 flex-row flex-nowrap items-center gap-0.5 self-start rounded-lg bg-emerald-700 px-1 py-1 shadow-lg"
      data-lp-editor-chrome
      onClick={(e) => e.stopPropagation()}
    >
      <span className="px-1 text-[10px] font-semibold uppercase tracking-wide text-white/80">
        {blockType}
      </span>
      <button
        type="button"
        className={btn}
        title="Edit settings"
        aria-label="Edit section settings"
        onClick={() => ctrl.openBlockSettings(blockId)}
      >
        <Settings2 className="h-3.5 w-3.5" />
      </button>
      <button type="button" className={btn} title="Move up" aria-label="Move section up" onClick={() => ctrl.moveBlock(blockId, -1)}>
        <ArrowUp className="h-3.5 w-3.5" />
      </button>
      <button type="button" className={btn} title="Move down" aria-label="Move section down" onClick={() => ctrl.moveBlock(blockId, 1)}>
        <ArrowDown className="h-3.5 w-3.5" />
      </button>
      <button type="button" className={btn} title="Duplicate" aria-label="Duplicate section" onClick={() => ctrl.duplicateBlock(blockId)}>
        <Copy className="h-3.5 w-3.5" />
      </button>
      <span className="mx-0.5 h-4 w-px bg-white/25" aria-hidden />
      <button
        type="button"
        className={btn}
        title="Taller section"
        aria-label="Make section taller"
        onClick={(e) => {
          e.stopPropagation();
          onTaller();
        }}
      >
        <Maximize2 className="h-3.5 w-3.5" />
      </button>
      <button
        type="button"
        className={btn}
        title="Shorter section"
        aria-label="Make section shorter"
        onClick={(e) => {
          e.stopPropagation();
          onShorter();
        }}
      >
        <Minimize2 className="h-3.5 w-3.5" />
      </button>
      {hasHeight ? (
        <button
          type="button"
          className={btn}
          title="Reset height"
          aria-label="Reset section height"
          onClick={(e) => {
            e.stopPropagation();
            onResetHeight();
          }}
        >
          <RotateCcw className="h-3.5 w-3.5" />
        </button>
      ) : null}
      <span className="mx-0.5 h-4 w-px bg-white/25" aria-hidden />
      <div className="relative">
        <button
          type="button"
          className={btn}
          title="Add section below"
          aria-label="Add section below"
          aria-expanded={addOpen}
          onClick={() => setAddOpen((v) => !v)}
        >
          <Plus className="h-3.5 w-3.5" />
        </button>
        {addOpen ? (
          <div className="absolute right-0 top-8 z-[9] max-h-64 w-40 overflow-y-auto rounded-lg border border-neutral-200 bg-white py-1 text-left shadow-xl">
            {ALLOWED_TYPES.map((t) => (
              <button
                key={t}
                type="button"
                className="block w-full px-3 py-1.5 text-left text-xs text-neutral-700 hover:bg-emerald-50"
                onClick={() => {
                  ctrl.insertBlockAfter(blockId, t);
                  setAddOpen(false);
                }}
              >
                {ADD_MENU_LABELS[t] ?? t}
              </button>
            ))}
          </div>
        ) : null}
      </div>
      <button
        type="button"
        className={`${btn} hover:bg-red-500/40`}
        title="Delete section"
        aria-label="Delete section"
        onClick={() => ctrl.removeBlock(blockId)}
      >
        <Trash2 className="h-3.5 w-3.5" />
      </button>
    </div>
  );
}

/**
 * Wraps a single preview block with editor-linking affordances.
 *
 * When `highlight` is omitted, renders children as a plain fragment —
 * no wrapper DOM, no listeners — so public `/landing/[slug]` pages
 * stay identical to before (aside from an editor-set `minHeight`, which
 * is intentionally honored on the public page too).
 */
export function BlockHighlightWrap({
  blockId,
  blockType,
  highlight,
  children,
  blockLayout,
  styles,
  hiddenTextFields,
}: {
  blockId: string;
  blockType: string;
  highlight?: BlockHighlight;
  children: ReactNode;
  /** Generic per-section layout (currently `minHeight`); applied as an outer container. */
  blockLayout?: LandingBlockLayout;
  /** Per-field style overrides (font scale) provided to editable primitives. */
  styles?: LandingBlockStyles;
  /** Inline text field paths hidden from the live page (editor can restore). */
  hiddenTextFields?: string[];
}) {
  const ctrl = useEditController();
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const [isResizing, setIsResizing] = useState(false);
  const isHovered = highlight?.hoveredBlockId === blockId;
  const isSelected = highlight?.selectedBlockId === blockId;

  const layoutStyle = blockLayoutContainerStyle(blockLayout, blockType);
  const stretched = blockHasCustomHeight(blockLayout, blockType);
  const stretchHeight = stretched ? blockLayout?.minHeight : undefined;

  if (!highlight) {
    const plain = (
      <SectionStretchHeightProvider height={stretchHeight}>
        <BlockFieldStylesProvider styles={styles} hiddenTextFields={hiddenTextFields}>
          {children}
        </BlockFieldStylesProvider>
      </SectionStretchHeightProvider>
    );
    if (layoutStyle) {
      return (
        <div style={layoutStyle} data-lp-stretched={stretched ? "true" : undefined}>
          <div data-lp-stretch-slot className="flex min-h-0 min-w-0 flex-1 flex-col">
            {plain}
          </div>
        </div>
      );
    }
    return plain;
  }

  const showOverlay = isHovered || isSelected;

  // Drag the bottom edge to grow (or shrink) the section's height. Sections
  // below reflow down naturally since this only changes this section's box.
  const startResize = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (!ctrl) return;
    e.preventDefault();
    e.stopPropagation();
    const handle = e.currentTarget;
    handle.setPointerCapture(e.pointerId);
    setIsResizing(true);
    const startY = e.clientY;
    const startH = resizeBaseHeight(wrapRef.current, blockType, blockLayout?.minHeight);
    const move = (ev: PointerEvent) => {
      const next = Math.max(
        MIN_SECTION_HEIGHT,
        Math.round(startH + (ev.clientY - startY)),
      );
      ctrl.patchField(blockId, "blockLayout.minHeight", next);
    };
    const up = (ev: PointerEvent) => {
      if (ev.pointerId !== e.pointerId) return;
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
      document.body.style.userSelect = "";
      document.body.style.cursor = "";
      if (handle.hasPointerCapture(ev.pointerId)) {
        handle.releasePointerCapture(ev.pointerId);
      }
      // Keep section content inert through the trailing click so resize
      // release cannot hit "Remove image" or other editable controls.
      requestAnimationFrame(() => {
        requestAnimationFrame(() => setIsResizing(false));
      });
    };
    document.body.style.userSelect = "none";
    document.body.style.cursor = "ns-resize";
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
  };

  // Explicit +/- height stepping from the toolbar (a discoverable alternative
  // to dragging the bottom edge). Base off the current dragged height, or the
  // section's live rendered height when it hasn't been resized yet.
  const HEIGHT_STEP = 80;
  const stepHeight = (delta: number) => {
    if (!ctrl) return;
    const base = resizeBaseHeight(wrapRef.current, blockType, blockLayout?.minHeight);
    const next = Math.max(MIN_SECTION_HEIGHT, Math.round(base + delta));
    ctrl.patchField(blockId, "blockLayout.minHeight", next);
  };
  const resetHeight = () => {
    if (!ctrl) return;
    ctrl.patchField(blockId, "blockLayout.minHeight", undefined);
  };

  return (
    <div
      className="relative max-w-full overflow-x-clip"
      onMouseEnter={() => highlight.onHover(blockId, "right")}
      onMouseLeave={() => {
        if (highlight.hoveredBlockId === blockId) highlight.onHover(null);
      }}
      onClick={() => highlight.onSelect(blockId, "right")}
    >
      <div
        ref={wrapRef}
        data-editor-block-id={blockId}
        className="max-w-full"
        style={layoutStyle}
        data-lp-stretched={stretched ? "true" : undefined}
      >
        <div
          data-lp-stretch-slot
          className={`flex min-h-0 min-w-0 flex-1 flex-col${isResizing ? " pointer-events-none" : ""}`}
        >
          <SectionStretchHeightProvider height={stretchHeight}>
            <BlockFieldStylesProvider styles={styles} hiddenTextFields={hiddenTextFields}>
          {children}
        </BlockFieldStylesProvider>
          </SectionStretchHeightProvider>
        </div>
      </div>
      {showOverlay ? (
        <div
          aria-hidden
          data-lp-editor-chrome
          className={`pointer-events-none absolute inset-0 z-[5] transition-[box-shadow] ${
            isSelected
              ? "ring-2 ring-inset ring-emerald-600"
              : "ring-1 ring-inset ring-emerald-400/80"
          }`}
        />
      ) : null}
      {isSelected ? (
        <SelectionToolbar
          blockId={blockId}
          blockType={blockType}
          hasHeight={Boolean(blockLayout?.minHeight)}
          onTaller={() => stepHeight(HEIGHT_STEP)}
          onShorter={() => stepHeight(-HEIGHT_STEP)}
          onResetHeight={resetHeight}
        />
      ) : null}
      {showOverlay ? (
        <div
          role="separator"
          aria-label="Drag to resize section height"
          data-lp-editor-chrome
          className="pointer-events-none absolute inset-x-0 bottom-0 z-[45] flex h-0 justify-center"
        >
          <div
            onPointerDown={startResize}
            onClick={(e) => e.stopPropagation()}
            className="group pointer-events-auto z-[46] flex max-w-[calc(100%-1rem)] translate-y-1/2 cursor-ns-resize items-center justify-center"
          >
            <span className="flex max-w-full items-center gap-1 rounded-full bg-emerald-600/85 px-2 py-0.5 text-[9px] font-semibold text-white shadow transition-all group-hover:bg-emerald-600">
              <span className="hidden h-1 w-4 shrink-0 rounded-full bg-white/80 sm:inline-block" />
              <span className="truncate">drag to resize</span>
              <span className="hidden h-1 w-4 shrink-0 rounded-full bg-white/80 sm:inline-block" />
            </span>
          </div>
        </div>
      ) : null}
    </div>
  );
}
