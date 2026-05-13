"use client";

import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import toast from "react-hot-toast";
import type { LandingProduct, LandingSettings } from "@/components/landing/types";
import { LandingPageView } from "@/components/landing-builder/LandingPageView";
import { TemplateGallery } from "@/components/admin/TemplateGallery";
import {
  parseBlocks,
  parseTheme,
  type LandingBlock,
  type LandingTheme,
} from "@/lib/landing-blocks";
import type {
  LandingLocale,
  LandingTemplateSummary,
} from "@/lib/landing-templates/types";
import {
  mergeTemplateThemeWithVariant,
  templateSupportsThemeVariants,
} from "@/lib/landing-theme-variants";
import {
  mergeTemplateThemeWithCategorySkin,
  templateSupportsCategorySkins,
  getDefaultCommerceCategorySkinId,
} from "@/lib/landing-category-skins";

/**
 * Two-step wizard:
 *
 * 1. Pick a theme from the built-in template gallery (or "Start blank").
 * 2. Enter a title, slug, primary product, and language for the copy.
 *
 * On submit the selected `templateId` (if any) and `locale` are sent to
 * `POST /api/landing-pages`, which copies the template's theme + the
 * locale-specific blocks into the new row server-side.
 */

type Step = "theme" | "details";

const LOCALE_LABELS: Record<LandingLocale, string> = {
  en: "English",
  bn: "Bangla",
};

const PREVIEW_PAGE_ID = "new-landing-preview";

export function NewLandingPageForm({
  products,
  settings,
  initialTemplateId,
}: {
  products: LandingProduct[];
  settings: LandingSettings;
  /** Deep-link from `/admin/landing-templates/by-plan` (`?template=` on new page). */
  initialTemplateId?: string;
}) {
  const router = useRouter();

  const [step, setStep] = useState<Step>("theme");
  // undefined = nothing chosen yet, null = "Start blank", string = template id
  const [templateId, setTemplateId] = useState<string | null | undefined>(undefined);

  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [productId, setProductId] = useState(products[0]?.id ?? "");
  const [loading, setLoading] = useState(false);

  // Catalog summaries, so we can look up the chosen template's default
  // locale and preselect the language picker accordingly. The gallery
  // fetches this list too; this second fetch is intentional to keep the
  // gallery component's public API unchanged.
  const [templates, setTemplates] = useState<LandingTemplateSummary[] | null>(null);

  // Tracks whether the user has explicitly chosen a locale in this session.
  // When false, picking a template auto-syncs the locale to the template's
  // default; once the user interacts with the radio, we stop clobbering it.
  const [localeTouched, setLocaleTouched] = useState(false);
  const [locale, setLocale] = useState<LandingLocale>("en");
  const presetFromCatalog = useRef(false);

  /** Fetched template blocks + base theme for live preview on step 2. */
  const [templatePreview, setTemplatePreview] = useState<{
    blocks: LandingBlock[];
    theme: LandingTheme;
  } | null>(null);
  const [previewLoadError, setPreviewLoadError] = useState<string | null>(null);
  const [previewViewport, setPreviewViewport] = useState<"mobile" | "desktop">("mobile");

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch("/api/landing-templates", { cache: "no-store" });
        const data = await res.json();
        if (!res.ok) throw new Error(data?.error ?? "Failed to load templates");
        if (!cancelled) setTemplates(data as LandingTemplateSummary[]);
      } catch {
        if (!cancelled) setTemplates(null);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!templates || !initialTemplateId?.trim() || presetFromCatalog.current) return;
    const id = initialTemplateId.trim();
    if (!templates.some((t) => t.id === id)) return;
    presetFromCatalog.current = true;
    setTemplateId(id);
    const tp = templates.find((t) => t.id === id);
    if (tp && !localeTouched) setLocale(tp.defaultLocale);
  }, [templates, initialTemplateId, localeTouched]);

  const selectedTemplate = useMemo(() => {
    if (typeof templateId !== "string" || !templates) return null;
    return templates.find((t) => t.id === templateId) ?? null;
  }, [templateId, templates]);

  const [commerceCategorySkin, setCommerceCategorySkin] = useState<string | null>(null);

  useEffect(() => {
    if (!selectedTemplate?.commerceCategorySkins?.length) {
      setCommerceCategorySkin(null);
      return;
    }
    setCommerceCategorySkin(getDefaultCommerceCategorySkinId());
  }, [selectedTemplate]);

  useEffect(() => {
    if (step !== "details" || typeof templateId !== "string") {
      setTemplatePreview(null);
      setPreviewLoadError(null);
      return;
    }

    let cancelled = false;
    setPreviewLoadError(null);
    (async () => {
      try {
        const res = await fetch(
          `/api/landing-templates/${encodeURIComponent(templateId)}?locale=${encodeURIComponent(locale)}`,
          { cache: "no-store" },
        );
        const data = await res.json();
        if (!res.ok) {
          if (data?.code === "THEME_LOCKED") {
            throw new Error("This theme is locked.");
          }
          throw new Error(data?.error ?? "Failed to load template preview");
        }
        if (!cancelled) {
          setTemplatePreview({
            blocks: parseBlocks(data.blocks),
            theme: parseTheme(data.theme),
          });
        }
      } catch (e) {
        if (!cancelled) {
          setTemplatePreview(null);
          setPreviewLoadError(e instanceof Error ? e.message : "Preview failed");
        }
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [step, templateId, locale]);

  const previewMergedTheme = useMemo(() => {
    if (!templatePreview || typeof templateId !== "string") {
      return parseTheme({});
    }
    if (templateSupportsCategorySkins(templateId)) {
      return mergeTemplateThemeWithCategorySkin(
        templatePreview.theme,
        templateId,
        commerceCategorySkin ?? getDefaultCommerceCategorySkinId(),
      );
    }
    if (templateSupportsThemeVariants(templateId)) {
      return mergeTemplateThemeWithVariant(
        templatePreview.theme,
        templateId,
        undefined,
      );
    }
    return templatePreview.theme;
  }, [templatePreview, templateId, commerceCategorySkin]);

  const previewProduct = useMemo(
    () => products.find((p) => p.id === productId) ?? products[0],
    [products, productId],
  );

  function handleTemplatePicked(id: string | null) {
    setTemplateId(id);
    if (!localeTouched && id !== null && templates) {
      const next = templates.find((t) => t.id === id);
      if (next?.defaultLocale) setLocale(next.defaultLocale);
    }
  }

  function handleLocaleChange(next: LandingLocale) {
    setLocale(next);
    setLocaleTouched(true);
  }

  function handleContinueFromTheme() {
    if (templateId === undefined) {
      toast.error("Pick a theme or choose Start blank");
      return;
    }
    setStep("details");
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim() || !slug.trim() || !productId) {
      toast.error("Fill title, slug, and product");
      return;
    }
    setLoading(true);
    try {
      const res = await fetch("/api/landing-pages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: title.trim(),
          slug: slug.trim().toLowerCase(),
          productId,
          isPublished: false,
          locale,
          ...(templateId
            ? {
                templateId,
                ...(templateId && templateSupportsCategorySkins(templateId)
            ? {
                commerceCategorySkin:
                  commerceCategorySkin ?? getDefaultCommerceCategorySkinId(),
              }
            : {}),
              }
            : {}),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        if (data?.code === "THEME_LOCKED") {
          throw new Error("This theme is locked. Unlock premium themes or pick another.");
        }
        throw new Error(data.error || "Failed");
      }
      toast.success("Landing page created");
      router.push(`/admin/landing-pages/${data.id}`);
      router.refresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed");
    } finally {
      setLoading(false);
    }
  }

  const showLivePreview =
    step === "details" && typeof templateId === "string" && Boolean(previewProduct);

  return (
    <div className="space-y-6">
      <StepIndicator step={step} templateId={templateId} />

      {step === "theme" ? (
        <div className="space-y-6">
          <TemplateGallery value={templateId} onChange={handleTemplatePicked} />
          <div className="flex items-center justify-end gap-3 border-t border-neutral-200 pt-4">
            <span className="text-sm text-neutral-500">
              {templateId === undefined
                ? "Pick a theme or choose Start blank."
                : templateId === null
                  ? "Starting blank — no theme applied."
                  : "Theme selected."}
            </span>
            <button
              type="button"
              onClick={handleContinueFromTheme}
              disabled={templateId === undefined}
              className="rounded-lg bg-emerald-700 px-5 py-2 text-sm font-semibold text-white hover:bg-emerald-800 disabled:opacity-50"
            >
              Continue
            </button>
          </div>
        </div>
      ) : (
        <div className="lg:grid lg:grid-cols-[minmax(0,26rem)_minmax(0,1fr)] lg:items-start lg:gap-8 xl:gap-10">
          <form onSubmit={handleSubmit} className="max-w-lg space-y-4">
            <div>
              <label className="mb-1 block text-sm font-medium text-neutral-700">Title</label>
              <input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full rounded-lg border border-neutral-300 px-3 py-2"
                placeholder="e.g. Special chocolate gur"
                required
              />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-neutral-700">URL slug</label>
              <input
                value={slug}
                onChange={(e) => setSlug(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ""))}
                className="w-full rounded-lg border border-neutral-300 px-3 py-2 font-mono text-sm"
                placeholder="chocolategur"
                required
              />
              <p className="mt-1 text-xs text-neutral-500">Public URL: /landing/{slug || "…"}</p>
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-neutral-700">Primary product</label>
              <select
                value={productId}
                onChange={(e) => setProductId(e.target.value)}
                className="w-full rounded-lg border border-neutral-300 px-3 py-2"
                required
              >
                {products.length === 0 ? (
                  <option value="">No products — create one first</option>
                ) : (
                  products.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name} ({p.nameEn})
                    </option>
                  ))
                )}
              </select>
            </div>
            {selectedTemplate && selectedTemplate.commerceCategorySkins.length > 0 ? (
              <fieldset>
                <legend className="mb-1 block text-sm font-medium text-neutral-700">
                  {locale === "bn" ? "ব্যবসার ধরন" : "Business category"}
                </legend>
                <p className="mb-2 text-xs text-neutral-500">
                  {locale === "bn"
                    ? "একই লেআউট — শিল্প অনুযায়ী রং ও বাতাস। ডানদিকের প্রিভিউ সাথে সাথে আপডেট হয়।"
                    : "Same layout — curated palette for your vertical. Preview updates instantly."}
                </p>
                <div className="flex flex-wrap gap-2">
                  {selectedTemplate.commerceCategorySkins.map((s) => (
                    <label
                      key={s.id}
                      className={
                        "flex min-w-[8.5rem] max-w-full cursor-pointer flex-col rounded-lg border px-2.5 py-2 text-xs font-medium transition " +
                        ((commerceCategorySkin ?? getDefaultCommerceCategorySkinId()) === s.id
                          ? "border-emerald-600 bg-emerald-50 text-emerald-950 ring-1 ring-emerald-500/40"
                          : "border-neutral-200 bg-white text-neutral-800 hover:border-emerald-300")
                      }
                    >
                      <input
                        type="radio"
                        name="commerceCategorySkin"
                        value={s.id}
                        checked={(commerceCategorySkin ?? getDefaultCommerceCategorySkinId()) === s.id}
                        onChange={() => setCommerceCategorySkin(s.id)}
                        className="sr-only"
                      />
                      <span className="flex items-center gap-1.5 leading-tight">
                        <span
                          className="h-2.5 w-2.5 shrink-0 rounded-full border border-neutral-200"
                          style={{ backgroundColor: s.swatches[0] }}
                          aria-hidden
                        />
                        <span
                          className="h-2.5 w-2.5 shrink-0 rounded-full border border-neutral-200"
                          style={{ backgroundColor: s.swatches[1] }}
                          aria-hidden
                        />
                        {locale === "bn" ? s.labelBn : s.label}
                      </span>
                      <span className="mt-1 line-clamp-2 text-[10px] font-normal text-neutral-500">
                        {s.mood}
                      </span>
                    </label>
                  ))}
                </div>
              </fieldset>
            ) : null}
            <LanguagePicker
              value={locale}
              onChange={handleLocaleChange}
              selectedTemplate={selectedTemplate}
            />
            <div className="flex items-center justify-between gap-3 pt-2">
              <button
                type="button"
                onClick={() => setStep("theme")}
                className="rounded-lg border border-neutral-300 bg-white px-4 py-2 text-sm font-medium text-neutral-700 hover:border-neutral-400"
              >
                ← Back to themes
              </button>
              <button
                type="submit"
                disabled={loading || products.length === 0}
                className="rounded-lg bg-emerald-700 px-6 py-2.5 font-semibold text-white hover:bg-emerald-800 disabled:opacity-50"
              >
                {loading ? "Creating…" : "Create & edit"}
              </button>
            </div>
          </form>

          {showLivePreview ? (
            <aside className="mt-8 min-w-0 border-t border-neutral-200 pt-6 lg:mt-0 lg:border-t-0 lg:border-l lg:pl-8 lg:pt-0 xl:pl-10">
              <div className="sticky top-6 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h2 className="text-sm font-semibold text-neutral-800">
                      {locale === "bn" ? "টেমপ্লেট প্রিভিউ" : "Template preview"}
                    </h2>
                    <p className="text-xs text-neutral-500">
                      {locale === "bn"
                        ? "পণ্য ও ভাষা বদলালেও প্রিভিউ আপডেট হবে।"
                        : "Preview also updates when you change product or language."}
                    </p>
                  </div>
                  <div className="flex shrink-0 rounded-lg border border-neutral-200 bg-white p-0.5 text-xs font-medium">
                    <button
                      type="button"
                      onClick={() => setPreviewViewport("mobile")}
                      className={
                        previewViewport === "mobile"
                          ? "rounded-md bg-emerald-100 px-2.5 py-1 text-emerald-900"
                          : "rounded-md px-2.5 py-1 text-neutral-600 hover:text-neutral-900"
                      }
                    >
                      Mobile
                    </button>
                    <button
                      type="button"
                      onClick={() => setPreviewViewport("desktop")}
                      className={
                        previewViewport === "desktop"
                          ? "rounded-md bg-emerald-100 px-2.5 py-1 text-emerald-900"
                          : "rounded-md px-2.5 py-1 text-neutral-600 hover:text-neutral-900"
                      }
                    >
                      Desktop
                    </button>
                  </div>
                </div>

                <div
                  className={`rounded-lg border border-neutral-300 bg-neutral-100 shadow-inner ${
                    previewViewport === "mobile"
                      ? "mx-auto max-w-full overflow-hidden sm:max-w-[360px]"
                      : "overflow-x-auto"
                  }`}
                >
                  {previewLoadError ? (
                    <p className="p-4 text-sm text-red-700">{previewLoadError}</p>
                  ) : !templatePreview ? (
                    <div className="space-y-2 p-6">
                      <div className="h-4 w-[75%] animate-pulse rounded bg-neutral-300" />
                      <div className="h-24 animate-pulse rounded bg-neutral-200" />
                      <div className="h-4 w-1/2 animate-pulse rounded bg-neutral-300" />
                    </div>
                  ) : (
                    <div
                      className={
                        previewViewport === "mobile"
                          ? "max-h-[min(78vh,720px)] overflow-y-auto overflow-x-hidden"
                          : "max-h-[min(78vh,900px)] min-w-[min(100%,768px)] overflow-y-auto"
                      }
                    >
                      <LandingPageView
                        blocks={templatePreview.blocks}
                        product={previewProduct}
                        settings={settings}
                        landingPageId={PREVIEW_PAGE_ID}
                        theme={previewMergedTheme}
                        announcementBar={null}
                        preview
                        previewViewport={previewViewport}
                        templateId={templateId}
                        locale={locale}
                      />
                    </div>
                  )}
                </div>
              </div>
            </aside>
          ) : null}
        </div>
      )}
    </div>
  );
}

function LanguagePicker({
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
      ? `${selectedTemplate.name} defaults to ${LOCALE_LABELS[templateDefault]}. You can switch later from the editor.`
      : "You can switch later from the editor.";

  return (
    <fieldset>
      <legend className="mb-1 block text-sm font-medium text-neutral-700">Language</legend>
      <div className="flex gap-2">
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
                name="locale"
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

function StepIndicator({
  step,
  templateId,
}: {
  step: Step;
  templateId: string | null | undefined;
}) {
  const themeLabel =
    templateId === undefined
      ? "Not chosen"
      : templateId === null
        ? "Start blank"
        : templateId;

  return (
    <ol className="flex items-center gap-3 text-sm">
      <li
        className={
          "flex items-center gap-2 " + (step === "theme" ? "text-emerald-700" : "text-neutral-500")
        }
      >
        <span
          className={
            "flex h-6 w-6 items-center justify-center rounded-full text-xs font-bold " +
            (step === "theme" ? "bg-emerald-700 text-white" : "bg-emerald-100 text-emerald-700")
          }
        >
          {step === "theme" ? "1" : "✓"}
        </span>
        <span className="font-medium">Pick theme</span>
        {step !== "theme" ? (
          <span className="ml-1 max-w-[180px] truncate text-xs text-neutral-500">({themeLabel})</span>
        ) : null}
      </li>
      <span className="h-px w-6 bg-neutral-300" aria-hidden="true" />
      <li
        className={
          "flex items-center gap-2 " + (step === "details" ? "text-emerald-700" : "text-neutral-400")
        }
      >
        <span
          className={
            "flex h-6 w-6 items-center justify-center rounded-full text-xs font-bold " +
            (step === "details" ? "bg-emerald-700 text-white" : "bg-neutral-200 text-neutral-500")
          }
        >
          2
        </span>
        <span className="font-medium">Name it</span>
      </li>
    </ol>
  );
}
