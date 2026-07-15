"use client";

import Link from "next/link";
import { useRef } from "react";
import toast from "react-hot-toast";
import { X } from "lucide-react";

import { BlockFields } from "@/components/admin/LandingPageEditor";
import {
  ThemeColorPickerRow,
  THEME_ACCENT_PRESETS,
  THEME_PRIMARY_PRESETS,
} from "@/components/admin/ThemeColorPickerRow";
import { ThemePresetStrip } from "@/components/admin/ThemePresetStrip";
import type { LandingProduct, LandingSettings } from "@/components/landing/types";
import { FULL_BLEED_BESPOKE_TEMPLATE_IDS } from "@/components/landing-builder/templates/registry";
import {
  ALLOWED_TYPES,
  type AnnouncementBarEditorState,
  type LandingBlock,
  type LandingBlockType,
  type LandingSeo,
  type LandingTheme,
} from "@/lib/landing-blocks";
import type { LandingLocale } from "@/lib/landing-templates";
import { getTemplateById } from "@/lib/landing-templates";
import {
  listThemeVariantsForTemplate,
  mergeTemplateThemeWithVariant,
  templateSupportsThemeVariants,
} from "@/lib/landing-theme-variants";
import {
  commerceCategorySkinsForTemplate,
  mergeTemplateThemeWithCategorySkin,
  templateSupportsCategorySkins,
} from "@/lib/landing-category-skins";

const LOCALE_LABELS: Record<LandingLocale, string> = {
  en: "English",
  bn: "Bangla",
};

export type TemplatePreviewPaletteProps = {
  open: boolean;
  onClose: () => void;
  tab: "settings" | "blocks";
  onTabChange: (tab: "settings" | "blocks") => void;
  templateId: string;
  locale: LandingLocale;
  onRequestTranslate: () => void;
  translating: boolean;
  title: string;
  onTitleChange: (value: string) => void;
  slug: string;
  onSlugChange: (value: string) => void;
  product: LandingProduct;
  onOpenProductEditor: () => void;
  seo: LandingSeo;
  onSeoChange: (next: LandingSeo) => void;
  theme: LandingTheme;
  onThemeChange: (next: LandingTheme | ((prev: LandingTheme) => LandingTheme)) => void;
  initialTheme: LandingTheme;
  ann: AnnouncementBarEditorState;
  onAnnChange: (
    next:
      | AnnouncementBarEditorState
      | ((prev: AnnouncementBarEditorState) => AnnouncementBarEditorState),
  ) => void;
  liveSettings: LandingSettings;
  patchSettings: (path: string, value: unknown) => void;
  blocks: LandingBlock[];
  selectedBlockId: string | null;
  hoveredBlockId: string | null;
  onSelectBlock: (id: string | null) => void;
  onHoverBlock: (id: string | null) => void;
  addBlock: (type: LandingBlockType) => void;
  moveBlock: (index: number, dir: -1 | 1) => void;
  removeBlock: (id: string) => void;
  patchBlock: (id: string, patch: Partial<LandingBlock>) => void;
  landingPageId: string;
  saving: boolean;
  onSave: () => void;
};

export function TemplatePreviewPalette({
  open,
  onClose,
  tab,
  onTabChange,
  templateId,
  locale,
  onRequestTranslate,
  translating,
  title,
  onTitleChange,
  slug,
  onSlugChange,
  product,
  onOpenProductEditor,
  seo,
  onSeoChange,
  theme,
  onThemeChange,
  initialTheme,
  ann,
  onAnnChange,
  liveSettings,
  patchSettings,
  blocks,
  selectedBlockId,
  hoveredBlockId,
  onSelectBlock,
  onHoverBlock,
  addBlock,
  moveBlock,
  removeBlock,
  patchBlock,
  landingPageId,
  saving,
  onSave,
}: TemplatePreviewPaletteProps) {
  const blockCardRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const fullBleedPreview = FULL_BLEED_BESPOKE_TEMPLATE_IDS.has(templateId);

  return (
    <>
      {open ? (
        <div
          className="fixed inset-0 z-30 bg-neutral-900/30 lg:hidden"
          aria-hidden
          onClick={onClose}
        />
      ) : null}
      <div
        className={`fixed inset-y-0 right-0 z-40 flex w-full max-w-[440px] flex-col border-l border-neutral-200/80 bg-white shadow-2xl transition-transform duration-200 ease-out lg:relative lg:z-auto lg:mt-0 lg:h-[calc(100vh-52px)] lg:max-w-none lg:shadow-none ${
          open
            ? "translate-x-0 lg:flex lg:w-[440px] lg:shrink-0"
            : "pointer-events-none translate-x-full lg:hidden"
        }`}
        aria-hidden={!open}
      >
        <div className="flex min-h-0 flex-1 flex-col overflow-hidden p-4 pt-16 lg:pt-4">
          <div className="mb-4 flex flex-wrap items-center gap-3">
            <Link
              href="/templates"
              className="text-sm font-medium text-emerald-700 hover:underline"
            >
              ← Templates
            </Link>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close editor panel"
              className="ml-auto rounded-md p-1 text-neutral-500 hover:bg-neutral-100 hover:text-neutral-800"
            >
              <X className="h-4 w-4" />
            </button>
            <div className="ml-auto flex flex-wrap items-center gap-2">
              <div className="flex items-center gap-2 rounded-lg border border-neutral-200 bg-white px-3 py-1.5 text-xs">
                <span className="text-neutral-500">Language:</span>
                <span className="font-semibold text-neutral-800">{LOCALE_LABELS[locale]}</span>
                <button
                  type="button"
                  onClick={onRequestTranslate}
                  disabled={translating}
                  className="rounded-md border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-xs font-semibold text-emerald-800 hover:border-emerald-300 hover:bg-emerald-100 disabled:opacity-50"
                >
                  {translating
                    ? "Switching…"
                    : `Switch to ${locale === "bn" ? "English" : "Bangla"}`}
                </button>
              </div>
              <button
                type="button"
                onClick={() => void onSave()}
                disabled={saving}
                className="rounded-lg bg-emerald-700 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-800 disabled:opacity-50"
              >
                {saving ? "Saving…" : "Save"}
              </button>
            </div>
          </div>

          {fullBleedPreview ? null : (
            <div className="flex gap-1 border-b border-neutral-200/80">
              {(["settings", "blocks"] as const).map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => onTabChange(t)}
                  className={`border-b-2 px-4 py-2.5 text-sm font-medium capitalize transition-colors duration-200 ease-out ${
                    tab === t
                      ? "border-[#059669] text-emerald-900"
                      : "border-transparent text-neutral-500 hover:text-neutral-800"
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>
          )}

          <div className="mt-4 min-h-0 flex-1 space-y-6 overflow-y-auto pb-8">
            {fullBleedPreview || tab === "settings" ? (
              <div className="max-w-2xl space-y-4">
                <div>
                  <label className="mb-1 block text-sm font-medium">Title</label>
                  <input
                    value={title}
                    onChange={(e) => onTitleChange(e.target.value)}
                    className="w-full rounded-lg border border-neutral-300 px-3 py-2"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-sm font-medium">Slug</label>
                  <input
                    value={slug}
                    onChange={(e) =>
                      onSlugChange(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ""))
                    }
                    className="w-full rounded-lg border border-neutral-300 px-3 py-2 font-mono text-sm"
                    placeholder={`${templateId}-…`}
                  />
                  <p className="mt-1 text-xs text-neutral-500">
                    /landing/{slug || `${templateId}-…`}
                  </p>
                </div>
                <div>
                  <label className="mb-1 block text-sm font-medium">Primary product</label>
                  <button
                    type="button"
                    onClick={onOpenProductEditor}
                    className="w-full rounded-lg border border-neutral-300 bg-white px-3 py-2 text-left text-sm hover:border-emerald-300 hover:bg-emerald-50/40"
                  >
                    {product.name || product.nameEn || "Set up product…"}
                  </button>
                </div>

                <h3 className="border-t border-neutral-200 pt-4 text-sm font-semibold text-neutral-800">
                  SEO
                </h3>
                <div>
                  <label className="mb-1 block text-sm font-medium">Meta title (optional)</label>
                  <input
                    value={seo.title ?? ""}
                    onChange={(e) =>
                      onSeoChange({ ...seo, title: e.target.value || undefined })
                    }
                    className="w-full rounded-lg border border-neutral-300 px-3 py-2"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-sm font-medium">Meta description</label>
                  <textarea
                    rows={2}
                    value={seo.description ?? ""}
                    onChange={(e) =>
                      onSeoChange({ ...seo, description: e.target.value || undefined })
                    }
                    className="w-full rounded-lg border border-neutral-300 px-3 py-2"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-sm font-medium">OG image URL</label>
                  <input
                    value={seo.ogImageUrl ?? ""}
                    onChange={(e) =>
                      onSeoChange({ ...seo, ogImageUrl: e.target.value || undefined })
                    }
                    className="w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm"
                  />
                </div>

                <h3 className="border-t border-neutral-200 pt-4 text-sm font-semibold text-neutral-800">
                  Theme
                </h3>
                {templateSupportsCategorySkins(templateId) ? (
                  <div className="rounded-lg border border-emerald-100 bg-emerald-50/40 px-3 py-3">
                    <span className="mb-2 block text-xs font-semibold text-neutral-700">
                      Business category{" "}
                      <span className="font-normal text-neutral-500">(same layout)</span>
                    </span>
                    <div className="flex flex-wrap gap-2">
                      {commerceCategorySkinsForTemplate(templateId).map((s) => {
                        const active = (theme.commerceCategorySkin ?? "") === s.id;
                        return (
                          <button
                            key={s.id}
                            type="button"
                            title={s.mood}
                            onClick={() => {
                              if (active) return;
                              const tpl = getTemplateById(templateId);
                              onThemeChange(
                                mergeTemplateThemeWithCategorySkin(
                                  tpl?.theme ?? {},
                                  templateId,
                                  s.id,
                                ),
                              );
                            }}
                            className={
                              "rounded-lg border px-2.5 py-1.5 text-left text-xs font-medium transition " +
                              (active
                                ? "border-emerald-600 bg-white text-emerald-950 ring-1 ring-emerald-500/30"
                                : "border-neutral-200 bg-white text-neutral-800 hover:border-emerald-300")
                            }
                          >
                            <span className="leading-tight">
                              {locale === "bn" ? s.labelBn : s.label}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ) : null}
                {templateSupportsThemeVariants(templateId) ? (
                  <div className="rounded-lg border border-neutral-200 bg-neutral-50/80 px-3 py-3">
                    <span className="mb-2 block text-xs font-semibold text-neutral-700">
                      Classic brand palettes
                    </span>
                    <div className="flex flex-wrap gap-2">
                      {listThemeVariantsForTemplate(templateId).map((v) => {
                        const active =
                          !(theme.commerceCategorySkin ?? "") &&
                          (theme.themeVariant ?? "") === v.id;
                        return (
                          <button
                            key={v.id}
                            type="button"
                            title={v.mood}
                            onClick={() => {
                              if (active) return;
                              const tpl = getTemplateById(templateId);
                              onThemeChange(
                                mergeTemplateThemeWithVariant(
                                  tpl?.theme ?? {},
                                  templateId,
                                  v.id,
                                ),
                              );
                            }}
                            className={
                              "rounded-lg border px-2.5 py-1.5 text-left text-xs font-medium transition " +
                              (active
                                ? "border-emerald-600 bg-emerald-50 text-emerald-950 ring-1 ring-emerald-500/30"
                                : "border-neutral-200 bg-white text-neutral-800 hover:border-emerald-300")
                            }
                          >
                            {locale === "bn" ? v.labelBn : v.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ) : null}
                <div className="space-y-6">
                  <ThemeColorPickerRow
                    label="Primary color"
                    value={theme.primary}
                    presets={THEME_PRIMARY_PRESETS}
                    onCommit={(hex) =>
                      onThemeChange((t) => ({ ...t, primary: hex.trim() || undefined }))
                    }
                    onHoverPreview={() => undefined}
                  />
                  <ThemeColorPickerRow
                    label="Accent color"
                    value={theme.accent}
                    presets={THEME_ACCENT_PRESETS}
                    onCommit={(hex) =>
                      onThemeChange((t) => ({ ...t, accent: hex.trim() || undefined }))
                    }
                    onHoverPreview={() => undefined}
                  />
                </div>
                <div>
                  <label className="mb-1 block text-sm font-medium">Background</label>
                  <select
                    value={theme.bgStyle ?? "light"}
                    onChange={(e) =>
                      onThemeChange((t) => ({
                        ...t,
                        bgStyle: e.target.value === "dark" ? "dark" : "light",
                      }))
                    }
                    className="w-full rounded-lg border border-neutral-300 px-3 py-2"
                  >
                    <option value="light">Light</option>
                    <option value="dark">Dark</option>
                  </select>
                </div>

                <h3 className="border-t border-neutral-200 pt-4 text-sm font-semibold text-neutral-800">
                  Announcement bar
                </h3>
                <label className="flex items-start gap-2 text-sm">
                  <input
                    type="checkbox"
                    className="mt-0.5"
                    checked={ann.hidden}
                    onChange={(e) => onAnnChange((a) => ({ ...a, hidden: e.target.checked }))}
                  />
                  <span>
                    <span className="font-medium text-neutral-800">Hide top bar entirely</span>
                  </span>
                </label>
                <label className={`flex items-center gap-2 text-sm ${ann.hidden ? "opacity-50" : ""}`}>
                  <input
                    type="checkbox"
                    checked={ann.enabled}
                    disabled={ann.hidden}
                    onChange={(e) => onAnnChange((a) => ({ ...a, enabled: e.target.checked }))}
                  />
                  Show custom bar
                </label>
                <textarea
                  rows={2}
                  value={ann.text}
                  disabled={ann.hidden}
                  onChange={(e) => onAnnChange((a) => ({ ...a, text: e.target.value }))}
                  className={`w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm ${
                    ann.hidden ? "bg-neutral-50 text-neutral-400" : ""
                  }`}
                  placeholder="e.g. Free delivery on orders above ৳1000"
                />

                <h3 className="border-t border-neutral-200 pt-4 text-sm font-semibold text-neutral-800">
                  Footer
                </h3>
                <p className="text-xs text-neutral-600">
                  Footer preview updates live. Persist company details in{" "}
                  <Link href="/admin/settings" className="font-medium text-emerald-700 hover:underline">
                    Site settings
                  </Link>
                  .
                </p>
                <div>
                  <label className="mb-1 block text-sm font-medium">Company / brand name</label>
                  <input
                    value={liveSettings.footerCompanyName}
                    onChange={(e) => patchSettings("footerCompanyName", e.target.value)}
                    className="w-full rounded-lg border border-neutral-300 px-3 py-2"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-sm font-medium">Address</label>
                  <textarea
                    rows={2}
                    value={liveSettings.footerAddress}
                    onChange={(e) => patchSettings("footerAddress", e.target.value)}
                    className="w-full rounded-lg border border-neutral-300 px-3 py-2"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-sm font-medium">Copyright line (optional)</label>
                  <input
                    value={liveSettings.footerCopyrightLine ?? ""}
                    onChange={(e) =>
                      patchSettings(
                        "footerCopyrightLine",
                        e.target.value ? e.target.value : null,
                      )
                    }
                    className="w-full rounded-lg border border-neutral-300 px-3 py-2"
                  />
                </div>
              </div>
            ) : (
              <div className="max-w-2xl space-y-4">
                <ThemePresetStrip
                  currentTheme={theme}
                  onApplyTheme={(nextTheme, pickedTemplateId) => {
                    const merged = templateSupportsCategorySkins(pickedTemplateId)
                      ? mergeTemplateThemeWithCategorySkin(
                          nextTheme,
                          pickedTemplateId,
                          undefined,
                        )
                      : templateSupportsThemeVariants(pickedTemplateId)
                        ? mergeTemplateThemeWithVariant(
                            nextTheme,
                            pickedTemplateId,
                            undefined,
                          )
                        : nextTheme;
                    onThemeChange(merged);
                    toast.success("Theme applied — blocks kept intact");
                  }}
                  onResetTheme={() => {
                    onThemeChange(initialTheme);
                    toast.success("Reverted to original theme");
                  }}
                  isResetDisabled={
                    (theme.primary ?? "") === (initialTheme.primary ?? "") &&
                    (theme.accent ?? "") === (initialTheme.accent ?? "") &&
                    (theme.bgStyle ?? "light") === (initialTheme.bgStyle ?? "light") &&
                    (theme.fontDisplay ?? "sans") === (initialTheme.fontDisplay ?? "sans") &&
                    (theme.themeVariant ?? "") === (initialTheme.themeVariant ?? "") &&
                    (theme.commerceCategorySkin ?? "") ===
                      (initialTheme.commerceCategorySkin ?? "")
                  }
                />
                <p className="text-sm text-neutral-600">
                  Add blocks and reorder. Checkout block defines where orders are placed.
                </p>
                <div className="flex flex-wrap gap-2">
                  {ALLOWED_TYPES.map((type) => (
                    <button
                      key={type}
                      type="button"
                      onClick={() => addBlock(type)}
                      className="rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-medium text-emerald-900 hover:bg-emerald-100"
                    >
                      + {type}
                    </button>
                  ))}
                </div>
                <div className="space-y-4">
                  {blocks.map((block, index) => {
                    const isHovered = hoveredBlockId === block.id;
                    const isSelected = selectedBlockId === block.id;
                    const ringClass = isSelected
                      ? "ring-2 ring-emerald-600 shadow-emerald-100"
                      : isHovered
                        ? "ring-1 ring-emerald-300"
                        : "";
                    return (
                      <div
                        key={block.id}
                        ref={(el) => {
                          blockCardRefs.current[block.id] = el;
                        }}
                        data-editor-block-card-id={block.id}
                        onMouseEnter={() => onHoverBlock(block.id)}
                        onMouseLeave={() => {
                          if (hoveredBlockId === block.id) onHoverBlock(null);
                        }}
                        onClick={(e) => {
                          const target = e.target as HTMLElement;
                          if (
                            target.closest("input, textarea, select, button, label, a")
                          ) {
                            return;
                          }
                          onSelectBlock(block.id);
                        }}
                        className={`cursor-pointer rounded-xl border border-neutral-200 bg-white p-4 shadow-sm transition ${ringClass}`}
                      >
                        <div className="mb-3 flex items-center justify-between gap-2">
                          <span className="text-xs font-semibold uppercase text-neutral-500">
                            {block.type}
                          </span>
                          <div className="flex gap-1">
                            <button
                              type="button"
                              className="rounded border px-2 text-sm"
                              onClick={() => moveBlock(index, -1)}
                              disabled={index === 0}
                            >
                              ↑
                            </button>
                            <button
                              type="button"
                              className="rounded border px-2 text-sm"
                              onClick={() => moveBlock(index, 1)}
                              disabled={index === blocks.length - 1}
                            >
                              ↓
                            </button>
                            <button
                              type="button"
                              className="rounded border px-2 text-sm text-red-600"
                              onClick={() => removeBlock(block.id)}
                            >
                              ×
                            </button>
                          </div>
                        </div>
                        <BlockFields
                          block={block}
                          landingPageId={landingPageId}
                          canPurgeTenantImages={false}
                          templateId={templateId}
                          onChange={(next) => patchBlock(block.id, next)}
                        />
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
