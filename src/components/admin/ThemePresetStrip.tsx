"use client";

import { useEffect, useMemo, useState } from "react";
import toast from "react-hot-toast";
import type { LandingTheme } from "@/lib/landing-blocks";
import type { LandingTemplateSummary } from "@/lib/landing-templates/types";

/**
 * Compact, scrollable strip of theme swatches shown inside the Blocks tab
 * of the landing-page editor. Clicking a swatch instantly applies the
 * preset's `theme` (colors / bgStyle / font) to the editor without
 * touching the blocks — so the admin can audition different looks while
 * editing content and compare results in the live preview.
 *
 * This is intentionally a lighter, non-destructive counterpart to the
 * Settings tab's "Change theme" flow (which also replaces blocks). Locked
 * premium themes render with a lock badge and are click-gated; the
 * existing "Change theme" modal remains the path for unlocking and full
 * template swaps.
 */
export type ThemePresetStripProps = {
  /** Current editor theme — used to highlight the matching preset card. */
  currentTheme: LandingTheme;
  /** Apply a preset theme. Blocks are intentionally left untouched. */
  onApplyTheme: (theme: LandingTheme, templateId: string) => void;
  /**
   * Revert to the theme the page loaded with. Surfaced so admins can
   * quickly undo a trial application while still comparing.
   */
  onResetTheme?: () => void;
  /**
   * True when {@link currentTheme} equals the theme the page was loaded
   * with, so the component can hide / disable the reset control.
   */
  isResetDisabled?: boolean;
};

type LoadState =
  | { kind: "idle" }
  | { kind: "loading" }
  | { kind: "ready"; templates: LandingTemplateSummary[] }
  | { kind: "error"; message: string };

function themesMatch(a: LandingTheme, b: LandingTheme): boolean {
  // bgStyle defaults to "light" server- and client-side, so normalize
  // undefined ↔ "light" to avoid marking an otherwise-identical preset
  // as non-matching just because one side omitted the field.
  const aBg = a.bgStyle ?? "light";
  const bBg = b.bgStyle ?? "light";
  return (
    (a.primary ?? "") === (b.primary ?? "") &&
    (a.accent ?? "") === (b.accent ?? "") &&
    aBg === bBg &&
    (a.fontDisplay ?? "sans") === (b.fontDisplay ?? "sans") &&
    (a.themeVariant ?? "") === (b.themeVariant ?? "") &&
    (a.commerceCategorySkin ?? "") === (b.commerceCategorySkin ?? "")
  );
}

export function ThemePresetStrip({
  currentTheme,
  onApplyTheme,
  onResetTheme,
  isResetDisabled,
}: ThemePresetStripProps) {
  const [state, setState] = useState<LoadState>({ kind: "idle" });

  useEffect(() => {
    let cancelled = false;
    setState({ kind: "loading" });
    (async () => {
      try {
        const res = await fetch("/api/landing-templates", { cache: "no-store" });
        const data = await res.json();
        if (!res.ok) throw new Error(data?.error ?? "Failed to load themes");
        if (!cancelled) {
          setState({
            kind: "ready",
            templates: data as LandingTemplateSummary[],
          });
        }
      } catch (err) {
        if (!cancelled) {
          setState({
            kind: "error",
            message: err instanceof Error ? err.message : "Failed to load themes",
          });
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const activeId = useMemo(() => {
    if (state.kind !== "ready") return null;
    const hit = state.templates.find((t) => themesMatch(t.theme, currentTheme));
    return hit?.id ?? null;
  }, [state, currentTheme]);

  return (
    <div className="rounded-xl border border-neutral-200 bg-white p-3 shadow-sm">
      <div className="mb-2 flex flex-wrap items-start justify-between gap-2">
        <div>
          <p className="text-sm font-semibold text-neutral-800">Try a theme</p>
          <p className="text-xs text-neutral-500">
            Click any theme to instantly apply its colors. Your blocks stay
            intact, so you can compare looks while editing.
          </p>
        </div>
        {onResetTheme ? (
          <button
            type="button"
            onClick={onResetTheme}
            disabled={isResetDisabled}
            className="shrink-0 rounded-md border border-neutral-200 bg-white px-2.5 py-1 text-xs font-medium text-neutral-700 hover:border-neutral-300 hover:text-neutral-900 disabled:cursor-not-allowed disabled:opacity-40"
            title="Revert to the theme this page was loaded with"
          >
            Reset
          </button>
        ) : null}
      </div>

      {state.kind === "loading" ? (
        <ThemeStripSkeleton />
      ) : state.kind === "error" ? (
        <p className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
          {state.message}
        </p>
      ) : state.kind === "ready" ? (
        <div className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1">
          {state.templates.map((preset) => (
            <ThemeSwatch
              key={preset.id}
              preset={preset}
              active={activeId === preset.id}
              onPick={() => {
                if (preset.locked) {
                  toast.error(
                    "This theme is locked. Unlock premium themes to use it.",
                  );
                  return;
                }
                onApplyTheme(preset.theme, preset.id);
              }}
            />
          ))}
        </div>
      ) : null}
    </div>
  );
}

function ThemeSwatch({
  preset,
  active,
  onPick,
}: {
  preset: LandingTemplateSummary;
  active: boolean;
  onPick: () => void;
}) {
  const primary = preset.theme.primary ?? "#047857";
  const accent = preset.theme.accent ?? "#fbbf24";
  const bgStyle = preset.theme.bgStyle ?? "light";
  const stripeBg =
    bgStyle === "dark"
      ? "linear-gradient(135deg, #111827 0%, " + primary + " 100%)"
      : "linear-gradient(135deg, " + primary + " 0%, " + accent + " 100%)";
  const badgeClass =
    bgStyle === "dark"
      ? "bg-neutral-900/70 text-neutral-50 border border-white/10"
      : "bg-white/90 text-neutral-900 border border-neutral-900/10";

  return (
    <button
      type="button"
      onClick={onPick}
      aria-pressed={active}
      aria-label={`Apply ${preset.name} theme`}
      title={
        preset.locked
          ? `${preset.name} — premium theme (locked)`
          : `Apply ${preset.name} theme`
      }
      className={
        "relative flex min-w-[10.5rem] shrink-0 flex-col gap-2 rounded-lg border p-2 text-left transition " +
        (active
          ? "border-emerald-600 bg-emerald-50/40 ring-2 ring-emerald-500 ring-offset-1"
          : "border-neutral-200 bg-white hover:border-emerald-300 hover:bg-neutral-50")
      }
    >
      <div
        className="flex h-12 items-center justify-center rounded-md"
        style={{ background: stripeBg }}
      >
        <span
          className={`rounded px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide ${badgeClass}`}
        >
          {bgStyle === "dark" ? "Dark" : "Light"}
        </span>
      </div>
      <div className="flex items-center gap-1.5">
        <span
          className="h-3 w-3 shrink-0 rounded-full border border-neutral-200"
          style={{ backgroundColor: primary }}
          aria-hidden="true"
        />
        <span
          className="h-3 w-3 shrink-0 rounded-full border border-neutral-200"
          style={{ backgroundColor: accent }}
          aria-hidden="true"
        />
        <p className="min-w-0 flex-1 truncate text-xs font-medium text-neutral-800">
          {preset.name}
        </p>
        {preset.locked ? <LockBadge /> : null}
      </div>
      {active ? (
        <span className="absolute right-1.5 top-1.5 rounded-full bg-emerald-600 px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wider text-white">
          On
        </span>
      ) : null}
    </button>
  );
}

function LockBadge() {
  return (
    <span
      className="inline-flex items-center gap-0.5 rounded bg-amber-50 px-1 py-0.5 text-[9px] font-bold uppercase tracking-wide text-amber-800 ring-1 ring-amber-200"
      aria-label="Premium theme — locked"
    >
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="h-2.5 w-2.5"
        aria-hidden="true"
      >
        <rect width="18" height="11" x="3" y="11" rx="2" ry="2" />
        <path d="M7 11V7a5 5 0 0 1 10 0v4" />
      </svg>
      Pro
    </span>
  );
}

function ThemeStripSkeleton() {
  return (
    <div className="flex gap-2 overflow-hidden">
      {[0, 1, 2, 3, 4].map((i) => (
        <div
          key={i}
          className="flex min-w-[10.5rem] shrink-0 animate-pulse flex-col gap-2 rounded-lg border border-neutral-200 bg-white p-2"
        >
          <div className="h-12 rounded-md bg-neutral-200" />
          <div className="h-3 rounded bg-neutral-200" />
        </div>
      ))}
    </div>
  );
}
