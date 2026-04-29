"use client";

import { useId } from "react";

/** Curated brand-friendly primaries (Tailwind-ish hues). */
export const THEME_PRIMARY_PRESETS = [
  "#4338ca",
  "#4f46e5",
  "#2563eb",
  "#0d9488",
  "#047857",
  "#7c3aed",
  "#db2777",
  "#ea580c",
  "#0f766e",
  "#1e3a8a",
  "#475569",
  "#18181b",
] as const;

/** Accents that pair well on light UI. */
export const THEME_ACCENT_PRESETS = [
  "#0ea5e9",
  "#22d3ee",
  "#fbbf24",
  "#a78bfa",
  "#fb7185",
  "#34d399",
  "#f472b6",
  "#fcd34d",
  "#38bdf8",
  "#2dd4bf",
  "#f97316",
  "#c084fc",
] as const;

function expandShortHex(v: string): string {
  if (v.length === 3) return v.split("").map((c) => c + c).join("");
  return v;
}

/** `#rrggbb` for `<input type="color">`, or fallback. */
export function hexForColorInput(hex: string | undefined, fallback: string): string {
  const raw = (hex ?? "").trim();
  const m = /^#?([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(raw);
  if (!m) return fallback;
  const body = expandShortHex(m[1]!.toLowerCase());
  return `#${body}`;
}

function normalizeHexKey(hex: string | undefined): string {
  return hexForColorInput(hex, "#000000").toLowerCase();
}

export type ThemeColorPickerRowProps = {
  label: string;
  /** Current committed value (may be empty — previews use landing defaults until set). */
  value: string | undefined;
  presets: readonly string[];
  onCommit: (hex: string) => void;
  /** Fired when pointer/focus enters a swatch or while dragging the custom picker; `null` on leave/blur. */
  onHoverPreview: (hex: string | null) => void;
};

/**
 * Google-Drive-style color strip: hover a swatch to preview elsewhere,
 * click to commit. Includes a native custom color control with live
 * preview while the browser picker is adjusted.
 */
export function ThemeColorPickerRow({
  label,
  value,
  presets,
  onCommit,
  onHoverPreview,
}: ThemeColorPickerRowProps) {
  const id = useId();
  const colorInputId = `${id}-custom`;
  const fallback = presets[0] ?? "#4338ca";
  const colorInputValue = hexForColorInput(value, fallback);
  const committedKey = value?.trim() ? normalizeHexKey(value) : null;

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <label className="text-sm font-medium text-neutral-800">{label}</label>
        <span className="font-mono text-xs text-neutral-500" aria-live="polite">
          {value?.trim() || "default"}
        </span>
      </div>
      <div
        className="flex flex-wrap gap-2"
        onPointerLeave={(e) => {
          if (e.pointerType !== "mouse" && e.pointerType !== "pen") return;
          const next = e.relatedTarget as Node | null;
          if (!next || !e.currentTarget.contains(next)) {
            onHoverPreview(null);
          }
        }}
      >
        {presets.map((hex) => {
          const active = committedKey === normalizeHexKey(hex);
          return (
            <button
              key={hex}
              type="button"
              title={hex}
              aria-label={`${label} ${hex}${active ? ", selected" : ""}`}
              aria-pressed={active}
              className={`h-9 w-9 shrink-0 rounded-full border-2 transition hover:scale-105 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600 ${
                active
                  ? "border-neutral-900 ring-2 ring-neutral-900 ring-offset-2 ring-offset-white"
                  : "border-white shadow-sm ring-1 ring-neutral-300/80 hover:ring-neutral-400"
              }`}
              style={{ backgroundColor: hex }}
              onPointerEnter={(ev) => {
                if (ev.pointerType === "mouse" || ev.pointerType === "pen") {
                  onHoverPreview(hex);
                }
              }}
              onFocus={() => onHoverPreview(hex)}
              onBlur={(e) => {
                if (!e.currentTarget.parentElement?.contains(e.relatedTarget as Node | null)) {
                  onHoverPreview(null);
                }
              }}
              onClick={() => {
                onCommit(hex);
                onHoverPreview(null);
              }}
            />
          );
        })}
        <label
          title="Custom color"
          className="relative flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center overflow-hidden rounded-full border-2 border-dashed border-neutral-400 bg-white text-[10px] font-semibold text-neutral-600 shadow-sm transition hover:border-neutral-500 hover:bg-neutral-50 hover:text-neutral-800 focus-within:outline focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-emerald-600"
        >
          <span className="pointer-events-none" aria-hidden>
            +
          </span>
          <span className="sr-only">Custom {label}</span>
          <input
            id={colorInputId}
            type="color"
            className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
            value={colorInputValue}
            onInput={(e) => onHoverPreview(e.currentTarget.value)}
            onChange={(e) => {
              onCommit(e.currentTarget.value);
              onHoverPreview(null);
            }}
            onBlur={() => onHoverPreview(null)}
          />
        </label>
      </div>
      <div>
        <label htmlFor={`${id}-hex`} className="mb-1 block text-xs font-medium text-neutral-600">
          Hex (optional)
        </label>
        <input
          id={`${id}-hex`}
          value={value ?? ""}
          onChange={(e) => {
            const v = e.target.value;
            onCommit(v);
            onHoverPreview(null);
          }}
          onFocus={() => onHoverPreview(null)}
          placeholder={fallback}
          className="w-full rounded-lg border border-neutral-300 px-3 py-2 font-mono text-sm"
          spellCheck={false}
        />
      </div>
    </div>
  );
}
