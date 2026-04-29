"use client";

import { useEffect, useMemo, useState } from "react";
import toast from "react-hot-toast";
import type { LandingBlock, LandingTheme } from "@/lib/landing-blocks";
import { TemplateGallery } from "@/components/admin/TemplateGallery";
import type {
  LandingLocale,
  LandingTemplateSummary,
} from "@/lib/landing-templates/types";

const LOCALE_LABELS: Record<LandingLocale, string> = {
  en: "English",
  bn: "Bangla",
};

/**
 * Modal that reuses {@link TemplateGallery} to let an admin swap the theme of
 * an existing landing page. On confirmation, fetches the full template from
 * `GET /api/landing-templates/[id]` and hands `blocks` + `theme` to the
 * parent via `onApply` so it can overwrite its editor state.
 *
 * This flow is intentionally destructive — it replaces whatever blocks /
 * style the user currently has. The confirmation step makes that explicit.
 *
 * Shipped behind the `allowSwap` prop on `LandingPageEditor` and currently
 * disabled by default; the gallery is kept reusable so flipping the flag is
 * the only work needed to light it up.
 */
export type ChangeThemeModalProps = {
  open: boolean;
  onClose: () => void;
  onApply: (payload: {
    templateId: string;
    theme: LandingTheme;
    blocks: LandingBlock[];
    locale: LandingLocale;
  }) => void;
};

export function ChangeThemeModal({ open, onClose, onApply }: ChangeThemeModalProps) {
  // `undefined` = nothing chosen; `null` would be "Start blank" but we hide
  // that option inside the swap flow (the gallery is opened specifically to
  // pick a new theme, not clear the page).
  const [selectedId, setSelectedId] = useState<string | null | undefined>(undefined);
  const [applying, setApplying] = useState(false);

  // Catalog summaries, fetched so we can preselect the locale picker to
  // the chosen template's `defaultLocale`. The gallery fetches this list
  // too; this second fetch is intentional to keep the gallery's public
  // API unchanged.
  const [templates, setTemplates] = useState<LandingTemplateSummary[] | null>(null);

  // Tracks whether the user has explicitly chosen a locale in this modal
  // session. When false, picking a template auto-syncs the locale to the
  // template's default; once the radio is touched, we stop clobbering it.
  const [localeTouched, setLocaleTouched] = useState(false);
  const [locale, setLocale] = useState<LandingLocale>("en");

  useEffect(() => {
    if (!open) {
      setSelectedId(undefined);
      setApplying(false);
      setLocaleTouched(false);
      setLocale("en");
    }
  }, [open]);

  useEffect(() => {
    if (!open) return;
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch("/api/landing-templates", { cache: "no-store" });
        const data = await res.json();
        if (!res.ok) throw new Error(data?.error ?? "Failed to load templates");
        if (!cancelled) setTemplates(data as LandingTemplateSummary[]);
      } catch {
        // Gallery already surfaces a toast for the same failure; no need
        // to double up. Leaving `templates` null falls the language
        // picker back to its current value.
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [open]);

  const selectedTemplate = useMemo(() => {
    if (typeof selectedId !== "string" || !templates) return null;
    return templates.find((t) => t.id === selectedId) ?? null;
  }, [selectedId, templates]);

  function handleTemplatePicked(id: string | null) {
    setSelectedId(id);
    if (!localeTouched && typeof id === "string" && templates) {
      const next = templates.find((t) => t.id === id);
      if (next?.defaultLocale) setLocale(next.defaultLocale);
    }
  }

  function handleLocaleChange(next: LandingLocale) {
    setLocale(next);
    setLocaleTouched(true);
  }

  useEffect(() => {
    if (!open) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape" && !applying) onClose();
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, applying, onClose]);

  if (!open) return null;

  async function handleConfirm() {
    if (typeof selectedId !== "string") return;
    const confirmed = window.confirm(
      "This will replace your blocks and style with the selected theme. Continue?",
    );
    if (!confirmed) return;

    setApplying(true);
    try {
      const res = await fetch(
        `/api/landing-templates/${encodeURIComponent(selectedId)}?locale=${locale}`,
        { cache: "no-store" },
      );
      const data = await res.json();
      if (!res.ok) {
        if (data?.code === "THEME_LOCKED") {
          throw new Error("This theme is locked. Unlock premium themes or pick another.");
        }
        throw new Error(data?.error ?? "Failed to load template");
      }
      // Server echoes back the effective locale (it falls back to the
      // template's default when `locale` is invalid). Trust the server's
      // value so the editor's tracked locale stays in sync with the copy.
      const appliedLocale: LandingLocale =
        data.locale === "en" || data.locale === "bn" ? data.locale : locale;
      onApply({
        templateId: data.id as string,
        theme: data.theme as LandingTheme,
        blocks: data.blocks as LandingBlock[],
        locale: appliedLocale,
      });
      toast.success("Theme applied");
      onClose();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to apply theme");
    } finally {
      setApplying(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-neutral-900/60 p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Change theme"
      onClick={() => {
        if (!applying) onClose();
      }}
    >
      <div
        className="flex max-h-[90vh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl bg-white shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 border-b border-neutral-200 px-6 py-4">
          <div>
            <h2 className="text-lg font-semibold text-neutral-900">Change theme</h2>
            <p className="mt-0.5 text-sm text-neutral-600">
              Pick a new template. Applying will replace your current blocks and style.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={applying}
            className="rounded-md p-1 text-neutral-500 hover:bg-neutral-100 hover:text-neutral-800 disabled:opacity-40"
            aria-label="Close"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="h-5 w-5"
              aria-hidden="true"
            >
              <path d="M18 6 6 18" />
              <path d="m6 6 12 12" />
            </svg>
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-5">
          <LocalePicker
            value={locale}
            onChange={handleLocaleChange}
            selectedTemplate={selectedTemplate}
          />
          <TemplateGallery
            value={selectedId}
            onChange={handleTemplatePicked}
            showBlankOption={false}
          />
        </div>

        <div className="flex flex-wrap items-center justify-end gap-3 border-t border-neutral-200 bg-neutral-50 px-6 py-4">
          <p className="mr-auto text-xs text-neutral-500">
            This will replace your blocks and style.
          </p>
          <button
            type="button"
            onClick={onClose}
            disabled={applying}
            className="rounded-lg border border-neutral-300 bg-white px-4 py-2 text-sm font-medium text-neutral-700 hover:border-neutral-400 disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={() => void handleConfirm()}
            disabled={typeof selectedId !== "string" || applying}
            className="rounded-lg bg-emerald-700 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-800 disabled:opacity-50"
          >
            {applying ? "Applying…" : "Apply theme"}
          </button>
        </div>
      </div>
    </div>
  );
}

function LocalePicker({
  value,
  onChange,
  selectedTemplate,
}: {
  value: LandingLocale;
  onChange: (locale: LandingLocale) => void;
  selectedTemplate: LandingTemplateSummary | null;
}) {
  const templateDefault = selectedTemplate?.defaultLocale;
  const hint =
    selectedTemplate && templateDefault
      ? `${selectedTemplate.name} defaults to ${LOCALE_LABELS[templateDefault]}.`
      : "Pick the copy language the template should be applied in.";

  return (
    <fieldset className="mb-5">
      <legend className="mb-1 block text-sm font-medium text-neutral-700">Language</legend>
      <div className="flex max-w-sm gap-2">
        {(["en", "bn"] as const).map((loc) => {
          const active = value === loc;
          return (
            <label
              key={loc}
              className={
                "flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-lg border px-3 py-2 text-sm font-medium transition " +
                (active
                  ? "border-emerald-700 bg-emerald-50 text-emerald-800 ring-1 ring-emerald-500"
                  : "border-neutral-300 bg-white text-neutral-700 hover:border-neutral-400")
              }
            >
              <input
                type="radio"
                name="change-theme-locale"
                value={loc}
                checked={active}
                onChange={() => onChange(loc)}
                className="sr-only"
              />
              {LOCALE_LABELS[loc]}
            </label>
          );
        })}
      </div>
      <p className="mt-1 text-xs text-neutral-500">{hint}</p>
    </fieldset>
  );
}
