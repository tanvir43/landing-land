"use client";

import {
  createElement,
  useCallback,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
} from "react";
import { Minus, Plus } from "lucide-react";
import { useEditController } from "./EditController";
import { useFieldFontScale, useHiddenTextFields } from "./BlockFieldStyles";
import {
  RemoveTextFieldButton,
  RestoreTextFieldButton,
} from "./EditableItemControls";
import { isTextFieldHidden } from "./hidden-text-fields";

type TextTag = "span" | "p" | "h1" | "h2" | "h3" | "h4" | "div" | "li";

type Props = {
  blockId: string;
  /** Dotted field path on the block, e.g. `heading`, `items.2.title`. */
  path: string;
  /** Current field value (source of truth stays in the editor's block state). */
  value: string | undefined | null;
  as?: TextTag;
  className?: string;
  style?: CSSProperties;
  /** Allow line breaks. Single-line fields commit + blur on Enter. */
  multiline?: boolean;
  placeholder?: string;
  /** Accessible label announced for the editable region. */
  ariaLabel?: string;
  /**
   * When true, render nothing if the value is empty and we're not in edit
   * mode — mirrors templates that conditionally hide optional copy.
   */
  hideWhenEmpty?: boolean;
  /**
   * When set, commits write to page settings via `patchSettings(settingsKey)`
   * instead of a block field (used by the inline-editable footer). No block
   * selection or font-scale toolbar in this mode.
   */
  settingsKey?: string;
  /** When set, commits write to the announcement bar via `patchAnnouncement`. */
  announcementKey?: string;
  /**
   * Editor-only: show a remove control that hides this text on the live page.
   * Defaults to true for normal block fields (not footer/settings/announcement).
   */
  removable?: boolean;
};

const COMMIT_DEBOUNCE_MS = 350;
const SCALE_MIN = 0.6;
const SCALE_MAX = 3;
const SCALE_STEP = 0.1;

/**
 * Merge an optional font scale into the incoming style. Uses `zoom` so the
 * element's actual rendered size (whether set via class or inline style) is
 * multiplied, avoiding the em-relative-to-parent size jump.
 */
function withFontScale(
  style: CSSProperties | undefined,
  scale: number | undefined,
): CSSProperties | undefined {
  if (!scale || scale === 1) return style;
  return { ...style, zoom: scale };
}

/**
 * In-place editable text backed by `contentEditable`.
 *
 * Outside the admin editor (no controller) this renders plain read-only text,
 * so public pages are unchanged (aside from an editor-set font scale).
 */
export function EditableText({
  blockId,
  path,
  value,
  as = "span",
  className,
  style,
  multiline = false,
  placeholder,
  ariaLabel,
  hideWhenEmpty = false,
  settingsKey,
  announcementKey,
  removable,
}: Props) {
  const ctrl = useEditController();
  const hiddenFromContext = useHiddenTextFields();
  const fontScale = useFieldFontScale(path);
  const ref = useRef<HTMLElement | null>(null);
  const editingRef = useRef(false);
  const composingRef = useRef(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [toolbar, setToolbar] = useState<{ top: number; left: number } | null>(null);

  const text = value ?? "";
  const scale = fontScale ?? 1;
  const mergedStyle = withFontScale(style, scale);
  const isBlockField = !settingsKey && !announcementKey && blockId !== "__footer__";
  const canRemove = removable ?? isBlockField;
  const fieldHidden = ctrl
    ? isTextFieldHidden(ctrl.getBlock(blockId), path)
    : Boolean(hiddenFromContext?.includes(path));
  const restoreLabel = ariaLabel ?? placeholder ?? "text";

  const commit = useCallback(() => {
    const el = ref.current;
    if (!el || !ctrl) return;
    const next = el.textContent ?? "";
    if (next !== (value ?? "")) {
      if (settingsKey) ctrl.patchSettings?.(settingsKey, next);
      else if (announcementKey) ctrl.patchAnnouncement?.(announcementKey, next);
      else ctrl.patchField(blockId, path, next);
    }
  }, [ctrl, blockId, path, value, settingsKey, announcementKey]);

  useEffect(() => {
    const el = ref.current;
    if (!el || editingRef.current) return;
    if (el.textContent !== text) el.textContent = text;
  }, [text]);

  useEffect(
    () => () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    },
    [],
  );

  if (!ctrl) {
    if (fieldHidden) return null;
    if (hideWhenEmpty && !text) return null;
    return createElement(as, { className, style: mergedStyle }, text);
  }

  if (fieldHidden) {
    return (
      <RestoreTextFieldButton
        blockId={blockId}
        path={path}
        label={`Restore ${restoreLabel}`}
      />
    );
  }

  const scheduleCommit = () => {
    if (composingRef.current) return;
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(commit, COMMIT_DEBOUNCE_MS);
  };

  const positionToolbar = () => {
    const el = ref.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    setToolbar({ top: Math.max(8, r.top - 40), left: r.left });
  };

  const bumpScale = (dir: -1 | 1) => {
    const next = Math.min(
      SCALE_MAX,
      Math.max(SCALE_MIN, Math.round((scale + dir * SCALE_STEP) * 100) / 100),
    );
    ctrl.setFontScale(blockId, path, next);
  };

  const node = createElement(as, {
    ref: (n: HTMLElement | null) => {
      ref.current = n;
      if (n && !editingRef.current && n.textContent !== text) {
        n.textContent = text;
      }
    },
    className,
    style: mergedStyle,
    contentEditable: true,
    suppressContentEditableWarning: true,
    role: "textbox",
    tabIndex: 0,
    "aria-multiline": multiline,
    "aria-label": ariaLabel ?? placeholder ?? "Editable text",
    "data-lp-editable": true,
    "data-lp-field-path": path,
    "data-lp-empty": text.length === 0 ? "true" : undefined,
    "data-lp-placeholder": placeholder,
    spellCheck: false,
    onFocus: () => {
      editingRef.current = true;
      if (!settingsKey && !announcementKey) {
        ctrl.selectBlock(blockId);
        positionToolbar();
      }
    },
    onBlur: () => {
      editingRef.current = false;
      if (timerRef.current) clearTimeout(timerRef.current);
      commit();
      setToolbar(null);
    },
    onInput: scheduleCommit,
    onCompositionStart: () => {
      composingRef.current = true;
    },
    onCompositionEnd: () => {
      composingRef.current = false;
      scheduleCommit();
    },
    onKeyDown: (e: React.KeyboardEvent) => {
      e.stopPropagation();
      if (e.key === "Tab") {
        e.preventDefault();
        return;
      }
      if (e.key === "Escape") {
        const el = e.currentTarget as HTMLElement;
        el.textContent = text;
        el.blur();
        return;
      }
      if (!multiline && e.key === "Enter") {
        e.preventDefault();
        (e.currentTarget as HTMLElement).blur();
      }
    },
    onPaste: (e: React.ClipboardEvent) => {
      e.preventDefault();
      const pasted = e.clipboardData.getData("text/plain");
      const clean = multiline ? pasted : pasted.replace(/\r?\n/g, " ");
      document.execCommand("insertText", false, clean);
    },
    onClick: (e: React.MouseEvent) => {
      // preventDefault cancels <a> hash navigation; do not stopPropagation so
      // parent CTAs (e.g. pack-order buttons) can still handle the click.
      e.preventDefault();
    },
  });

  const btn =
    "inline-flex h-6 w-6 items-center justify-center rounded text-white/90 hover:bg-white/20";

  const wrapperClass =
    as === "span" || as === "li"
      ? "group/lp-txt relative inline max-w-full"
      : "group/lp-txt relative block max-w-full";

  return (
    <span className={wrapperClass}>
      {canRemove ? (
        <RemoveTextFieldButton
          blockId={blockId}
          path={path}
          title={`Remove ${restoreLabel}`}
        />
      ) : null}
      {node}
      {toolbar ? (
        <div
          className="fixed z-[60] flex items-center gap-0.5 rounded-md bg-neutral-900 px-1 py-1 text-white shadow-lg"
          style={{ top: toolbar.top, left: toolbar.left }}
          // Keep the editable focused when using the toolbar.
          onMouseDown={(e) => e.preventDefault()}
        >
          <button type="button" className={btn} title="Smaller text" aria-label="Decrease font size" onClick={() => bumpScale(-1)}>
            <Minus className="h-3.5 w-3.5" />
          </button>
          <span className="min-w-[2.5rem] text-center text-[10px] tabular-nums text-white/80">
            {Math.round(scale * 100)}%
          </span>
          <button type="button" className={btn} title="Bigger text" aria-label="Increase font size" onClick={() => bumpScale(1)}>
            <Plus className="h-3.5 w-3.5" />
          </button>
        </div>
      ) : null}
    </span>
  );
}
