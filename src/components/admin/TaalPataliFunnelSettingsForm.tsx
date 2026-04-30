"use client";

import { useCallback, useEffect, useMemo, useRef, useState, type ChangeEvent, type ReactNode } from "react";
import { ChevronDown } from "lucide-react";
import toast from "react-hot-toast";
import type { TaalPataliFunnelConfig, TaalPataliFunnelSectionMedia } from "@/lib/taal-patali-funnel-config";
import { parseTaalPataliFunnelConfig } from "@/lib/taal-patali-funnel-config";
import type { TaalPataliFunnelSectionId } from "@/lib/taal-patali-funnel-sections";
import {
  TAAL_PATALI_FUNNEL_SECTION_LABELS,
  TAAL_PATALI_FUNNEL_SECTION_ORDER,
} from "@/lib/taal-patali-funnel-sections";

function Field({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
}) {
  return (
    <div>
      <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-neutral-600">
        {label}
      </label>
      {children}
    </div>
  );
}

function SectionMediaFields({
  summary,
  value,
  onChange,
}: {
  summary: string;
  value?: TaalPataliFunnelSectionMedia;
  onChange: (next: TaalPataliFunnelSectionMedia | undefined) => void;
}) {
  const [uploading, setUploading] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const v = value ?? {};
  const commit = (patch: Partial<TaalPataliFunnelSectionMedia>) => {
    const merged = { imageFit: "cover" as const, width: "md" as const, aspect: "video" as const, ...v, ...patch };
    const imageUrl = String(merged.imageUrl ?? "").trim();
    const videoUrl = String(merged.videoUrl ?? "").trim();
    const imageAlt = String(merged.imageAlt ?? "").trim();
    if (!imageUrl && !videoUrl) {
      onChange(undefined);
      return;
    }
    onChange({
      ...(imageUrl ? { imageUrl } : {}),
      ...(videoUrl ? { videoUrl } : {}),
      ...(imageAlt ? { imageAlt } : {}),
      imageFit: merged.imageFit === "contain" ? "contain" : "cover",
      width: merged.width === "sm" || merged.width === "full" ? merged.width : "md",
      aspect:
        merged.aspect === "square" || merged.aspect === "auto" || merged.aspect === "4/3"
          ? merged.aspect
          : "video",
    });
  };

  async function onImageFile(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/upload", {
        method: "POST",
        body: fd,
        credentials: "include",
      });
      const data = (await res.json().catch(() => ({}))) as { url?: string; error?: string };
      if (!res.ok) throw new Error(data.error || "Upload failed");
      if (!data.url) throw new Error("No URL returned");
      commit({ imageUrl: data.url });
      toast.success("Image uploaded");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Upload failed");
    } finally {
      setUploading(false);
    }
  }

  return (
    <details className="rounded-lg border border-amber-200/80 bg-white/80 p-3">
      <summary className="cursor-pointer select-none text-xs font-semibold text-amber-950">{summary}</summary>
      <div className="mt-3 space-y-3">
        <div className="grid gap-2 sm:grid-cols-2">
          <Field label="Image URL">
            <div className="flex gap-2">
              <input
                className="min-w-0 flex-1 rounded-lg border border-neutral-300 bg-white px-2 py-1.5 text-sm"
                placeholder="https://… or upload →"
                value={v.imageUrl ?? ""}
                onChange={(e) => commit({ imageUrl: e.target.value })}
              />
              <input
                ref={fileRef}
                type="file"
                accept="image/jpeg,image/png,image/webp,image/gif"
                className="hidden"
                onChange={(e) => void onImageFile(e)}
              />
              <button
                type="button"
                disabled={uploading}
                onClick={() => fileRef.current?.click()}
                className="shrink-0 rounded-lg border border-amber-300 bg-amber-50 px-3 py-1.5 text-xs font-semibold text-amber-900 hover:bg-amber-100 disabled:opacity-50"
              >
                {uploading ? "…" : "Upload"}
              </button>
            </div>
            <p className="mt-1 text-[11px] text-neutral-500">JPEG, PNG, WebP or GIF — max 5MB (same as site upload).</p>
          </Field>
          <Field label="Image alt (accessibility)">
            <input
              className="w-full rounded-lg border border-neutral-300 bg-white px-2 py-1.5 text-sm"
              value={v.imageAlt ?? ""}
              onChange={(e) => commit({ imageAlt: e.target.value })}
            />
          </Field>
        </div>
        <Field label="Video URL (YouTube or .mp4 / .webm)">
          <input
            className="w-full rounded-lg border border-neutral-300 bg-white px-2 py-1.5 text-sm"
            placeholder="https://www.youtube.com/watch?v=…"
            value={v.videoUrl ?? ""}
            onChange={(e) => commit({ videoUrl: e.target.value })}
          />
        </Field>
        <div className="grid gap-2 sm:grid-cols-3">
          <Field label="Image fit">
            <select
              className="w-full rounded-lg border border-neutral-300 bg-white px-2 py-1.5 text-sm"
              value={v.imageFit ?? "cover"}
              onChange={(e) => commit({ imageFit: e.target.value === "contain" ? "contain" : "cover" })}
            >
              <option value="cover">Cover (fill)</option>
              <option value="contain">Contain (full image)</option>
            </select>
          </Field>
          <Field label="Width">
            <select
              className="w-full rounded-lg border border-neutral-300 bg-white px-2 py-1.5 text-sm"
              value={v.width ?? "md"}
              onChange={(e) =>
                commit({
                  width: e.target.value === "sm" || e.target.value === "full" ? e.target.value : "md",
                })
              }
            >
              <option value="sm">Narrow</option>
              <option value="md">Medium</option>
              <option value="full">Full width</option>
            </select>
          </Field>
          <Field label="Aspect">
            <select
              className="w-full rounded-lg border border-neutral-300 bg-white px-2 py-1.5 text-sm"
              value={v.aspect ?? "video"}
              onChange={(e) =>
                commit({
                  aspect:
                    e.target.value === "square" || e.target.value === "auto" || e.target.value === "4/3"
                      ? e.target.value
                      : "video",
                })
              }
            >
              <option value="video">16∶9 (video)</option>
              <option value="4/3">4∶3</option>
              <option value="square">Square</option>
              <option value="auto">Auto height</option>
            </select>
          </Field>
        </div>
      </div>
    </details>
  );
}

function TestimonialScreenshotRow({
  urlValue,
  altValue,
  captionValue,
  onUrlChange,
  onAltChange,
  onCaptionChange,
}: {
  urlValue: string;
  altValue: string;
  captionValue: string;
  onUrlChange: (next: string) => void;
  onAltChange: (next: string) => void;
  onCaptionChange: (next: string) => void;
}) {
  const [uploading, setUploading] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  async function onImageFile(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/upload", {
        method: "POST",
        body: fd,
        credentials: "include",
      });
      const data = (await res.json().catch(() => ({}))) as { url?: string; error?: string };
      if (!res.ok) throw new Error(data.error || "Upload failed");
      if (!data.url) throw new Error("No URL returned");
      onUrlChange(data.url);
      toast.success("Screenshot uploaded");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Upload failed");
    } finally {
      setUploading(false);
    }
  }

  return (
    <div className="mt-2 space-y-2">
      <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-neutral-600">
        Screenshot image (WhatsApp / Messenger)
      </label>
      <div className="flex gap-2">
        <input
          className="min-w-0 flex-1 rounded border border-neutral-200 px-2 py-1 text-xs"
          placeholder="Image URL"
          value={urlValue}
          onChange={(e) => onUrlChange(e.target.value)}
        />
        <input
          ref={fileRef}
          type="file"
          accept="image/jpeg,image/png,image/webp,image/gif"
          className="hidden"
          onChange={(e) => void onImageFile(e)}
        />
        <button
          type="button"
          disabled={uploading}
          onClick={() => fileRef.current?.click()}
          className="shrink-0 rounded border border-amber-300 bg-amber-50 px-2 py-1 text-xs font-semibold text-amber-900 hover:bg-amber-100 disabled:opacity-50"
        >
          {uploading ? "…" : "Upload"}
        </button>
      </div>
      <input
        className="w-full rounded border border-neutral-200 px-2 py-1 text-xs"
        placeholder="Image description (accessibility, optional)"
        value={altValue}
        onChange={(e) => onAltChange(e.target.value)}
      />
      <input
        className="w-full rounded border border-neutral-200 px-2 py-1 text-xs"
        placeholder="Caption under image (optional, e.g. WhatsApp review)"
        value={captionValue}
        onChange={(e) => onCaptionChange(e.target.value)}
      />
    </div>
  );
}

function TestimonialAvatarRow({
  value,
  onChange,
}: {
  value: string;
  onChange: (next: string) => void;
}) {
  const [uploading, setUploading] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  async function onImageFile(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/upload", {
        method: "POST",
        body: fd,
        credentials: "include",
      });
      const data = (await res.json().catch(() => ({}))) as { url?: string; error?: string };
      if (!res.ok) throw new Error(data.error || "Upload failed");
      if (!data.url) throw new Error("No URL returned");
      onChange(data.url);
      toast.success("Photo uploaded");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Upload failed");
    } finally {
      setUploading(false);
    }
  }

  return (
    <div className="mt-2">
      <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-neutral-600">
        Client photo (optional)
      </label>
      <div className="flex gap-2">
        <input
          className="min-w-0 flex-1 rounded border border-neutral-200 px-2 py-1 text-xs"
          placeholder="Small profile image URL"
          value={value}
          onChange={(e) => onChange(e.target.value)}
        />
        <input
          ref={fileRef}
          type="file"
          accept="image/jpeg,image/png,image/webp,image/gif"
          className="hidden"
          onChange={(e) => void onImageFile(e)}
        />
        <button
          type="button"
          disabled={uploading}
          onClick={() => fileRef.current?.click()}
          className="shrink-0 rounded border border-amber-300 bg-amber-50 px-2 py-1 text-xs font-semibold text-amber-900 hover:bg-amber-100 disabled:opacity-50"
        >
          {uploading ? "…" : "Upload"}
        </button>
      </div>
    </div>
  );
}

function SettingsFunnelSection({
  id,
  titleLabel,
  focused,
  isCollapsed,
  onToggleCollapsed,
  onActivate,
  children,
}: {
  id: TaalPataliFunnelSectionId;
  titleLabel: string;
  focused: boolean;
  isCollapsed: boolean;
  onToggleCollapsed: () => void;
  onActivate: () => void;
  children: ReactNode;
}) {
  return (
    <div
      data-settings-funnel-section={id}
      className={`rounded-lg border-2 transition-colors ${
        focused ? "border-amber-500 bg-amber-50/80 shadow-sm" : "border-amber-100/70 bg-white/50"
      }`}
    >
      <div className="flex min-h-[2.5rem] items-stretch divide-x divide-amber-200/60">
        <button
          type="button"
          className="flex w-9 shrink-0 items-center justify-center text-amber-900 hover:bg-amber-100/60"
          aria-expanded={!isCollapsed}
          title={isCollapsed ? "সেকশন দেখান" : "সেকশন লুকান"}
          onClick={(e) => {
            e.preventDefault();
            onToggleCollapsed();
          }}
        >
          <ChevronDown className={`h-4 w-4 transition-transform ${isCollapsed ? "" : "rotate-180"}`} />
        </button>
        <button
          type="button"
          className="min-w-0 flex-1 px-3 py-2 text-left text-xs font-bold uppercase tracking-wide text-amber-950 hover:bg-amber-50/80"
          onClick={() => onActivate()}
        >
          {titleLabel}
        </button>
      </div>
      {!isCollapsed ? <div className="space-y-3 border-t border-amber-200/50 p-3">{children}</div> : null}
    </div>
  );
}

export function TaalPataliFunnelSettingsForm({
  value,
  onChange,
  sectionFocus = null,
  onSectionFocusChange,
}: {
  value: TaalPataliFunnelConfig;
  onChange: (next: TaalPataliFunnelConfig) => void;
  sectionFocus?: TaalPataliFunnelSectionId | null;
  onSectionFocusChange?: (id: TaalPataliFunnelSectionId | null) => void;
}) {
  const hiddenList = useMemo(
    () => value.hiddenSections ?? [],
    [value.hiddenSections],
  );
  const hiddenSet = useMemo(() => new Set(hiddenList), [hiddenList]);

  const setHiddenSections = useCallback(
    (nextIds: TaalPataliFunnelSectionId[]) => {
      onChange({
        ...value,
        hiddenSections: nextIds.length > 0 ? nextIds : undefined,
      });
    },
    [value, onChange],
  );

  const expandSection = useCallback(
    (id: TaalPataliFunnelSectionId) => {
      setHiddenSections(hiddenList.filter((x) => x !== id));
    },
    [hiddenList, setHiddenSections],
  );

  const toggleCollapsed = useCallback(
    (id: TaalPataliFunnelSectionId) => {
      const n = new Set(hiddenList);
      if (n.has(id)) n.delete(id);
      else n.add(id);
      setHiddenSections(Array.from(n));
    },
    [hiddenList, setHiddenSections],
  );

  const pick = useCallback(
    (id: TaalPataliFunnelSectionId | null) => {
      onSectionFocusChange?.(id);
      if (id) expandSection(id);
    },
    [onSectionFocusChange, expandSection],
  );

  useEffect(() => {
    if (sectionFocus) expandSection(sectionFocus);
  }, [sectionFocus, expandSection]);

  const patch = (partial: Partial<TaalPataliFunnelConfig>) => {
    onChange({ ...value, ...partial });
  };

  const sectionProps = (id: TaalPataliFunnelSectionId, titleLabel: string) => ({
    id,
    titleLabel,
    focused: sectionFocus === id,
    isCollapsed: hiddenSet.has(id),
    onToggleCollapsed: () => toggleCollapsed(id),
    onActivate: () => pick(id),
  });

  return (
    <div className="space-y-6 rounded-xl border border-amber-200 bg-amber-50/40 p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-sm font-semibold text-amber-950">BD step funnel content</h3>
        <button
          type="button"
          className="rounded-md border border-amber-300 bg-white px-2 py-1 text-xs font-semibold text-amber-900 hover:bg-amber-50"
          onClick={() => onChange(parseTaalPataliFunnelConfig(null))}
        >
          Reset to defaults
        </button>
      </div>
      <p className="text-xs text-neutral-600">
        Layout stays fixed; copy, prices, product lines, and optional image/video per section are editable.
        WhatsApp number comes from site settings.
      </p>

      {onSectionFocusChange ? (
        <div className="space-y-2 rounded-lg border border-amber-200/80 bg-white/70 p-3 text-xs">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-semibold text-amber-950">প্রিভিউ হাইলাইট</span>
            <span className="text-neutral-500">
              — চেভ্রন দিয়ে লুকালে সেই অংশ সেভ হবে; প্রকাশিত পেজেও দেখাবে না (সেভ করতে হবে)
            </span>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {TAAL_PATALI_FUNNEL_SECTION_ORDER.map((sid) => (
              <button
                key={sid}
                type="button"
                onClick={() => pick(sid)}
                className={
                  sectionFocus === sid
                    ? "rounded-md bg-amber-600 px-2 py-1 font-medium text-white shadow-sm"
                    : "rounded-md border border-amber-200/90 bg-amber-50/80 px-2 py-1 font-medium text-amber-950 hover:bg-amber-100"
                }
              >
                {TAAL_PATALI_FUNNEL_SECTION_LABELS[sid]}
              </button>
            ))}
            <button
              type="button"
              onClick={() => pick(null)}
              className="rounded-md border border-neutral-300 bg-white px-2 py-1 font-medium text-neutral-700 hover:bg-neutral-50"
            >
              হাইলাইট বন্ধ
            </button>
          </div>
          <div className="flex flex-wrap gap-2 border-t border-amber-100 pt-2">
            <button
              type="button"
              className="rounded-md border border-emerald-300 bg-emerald-50 px-2 py-1 font-semibold text-emerald-900 hover:bg-emerald-100"
              onClick={() => setHiddenSections([])}
            >
              সব সেকশন খুলুন
            </button>
            <button
              type="button"
              className="rounded-md border border-neutral-300 bg-white px-2 py-1 font-semibold text-neutral-800 hover:bg-neutral-50"
              onClick={() => setHiddenSections([...TAAL_PATALI_FUNNEL_SECTION_ORDER])}
            >
              সব সেকশন লুকান
            </button>
          </div>
        </div>
      ) : null}

      <SettingsFunnelSection {...sectionProps("header", TAAL_PATALI_FUNNEL_SECTION_LABELS.header)}>
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="Brand (header)">
            <input
              className="w-full rounded-lg border border-neutral-300 bg-white px-2 py-1.5 text-sm"
              value={value.brandLabel}
              onChange={(e) => patch({ brandLabel: e.target.value })}
            />
          </Field>
          <Field label="Order CTA label">
            <input
              className="w-full rounded-lg border border-neutral-300 bg-white px-2 py-1.5 text-sm"
              value={value.orderCtaLabel}
              onChange={(e) => patch({ orderCtaLabel: e.target.value })}
            />
          </Field>
        </div>
      </SettingsFunnelSection>

      <SettingsFunnelSection {...sectionProps("hero", TAAL_PATALI_FUNNEL_SECTION_LABELS.hero)}>
      <Field label="Title">
        <input
          className="w-full rounded-lg border border-neutral-300 bg-white px-2 py-1.5 text-sm"
          value={value.hero.title}
          onChange={(e) => onChange({ ...value, hero: { ...value.hero, title: e.target.value } })}
        />
      </Field>
      <Field label="Body (before bold)">
        <textarea
          rows={2}
          className="w-full rounded-lg border border-neutral-300 bg-white px-2 py-1.5 text-sm"
          value={value.hero.bodyLine1}
          onChange={(e) => onChange({ ...value, hero: { ...value.hero, bodyLine1: e.target.value } })}
        />
      </Field>
      <Field label="Bold line">
        <input
          className="w-full rounded-lg border border-neutral-300 bg-white px-2 py-1.5 text-sm"
          value={value.hero.bodyBold}
          onChange={(e) => onChange({ ...value, hero: { ...value.hero, bodyBold: e.target.value } })}
        />
      </Field>
      <Field label="Body (after bold, optional)">
        <input
          className="w-full rounded-lg border border-neutral-300 bg-white px-2 py-1.5 text-sm"
          value={value.hero.bodyLine2}
          onChange={(e) => onChange({ ...value, hero: { ...value.hero, bodyLine2: e.target.value } })}
        />
      </Field>
      <SectionMediaFields
        summary="Hero — image / video (optional)"
        value={value.hero.media}
        onChange={(media) => onChange({ ...value, hero: { ...value.hero, media } })}
      />
      </SettingsFunnelSection>

      <SettingsFunnelSection {...sectionProps("why", TAAL_PATALI_FUNNEL_SECTION_LABELS.why)}>
      <Field label="Heading">
        <input
          className="w-full rounded-lg border border-neutral-300 bg-white px-2 py-1.5 text-sm"
          value={value.why.title}
          onChange={(e) => onChange({ ...value, why: { ...value.why, title: e.target.value } })}
        />
      </Field>
      <Field label="Body">
        <textarea
          rows={4}
          className="w-full rounded-lg border border-neutral-300 bg-white px-2 py-1.5 text-sm"
          value={value.why.body}
          onChange={(e) => onChange({ ...value, why: { ...value.why, body: e.target.value } })}
        />
      </Field>
      <SectionMediaFields
        summary="Why us — image / video (optional)"
        value={value.why.media}
        onChange={(media) => onChange({ ...value, why: { ...value.why, media } })}
      />
      </SettingsFunnelSection>

      <SettingsFunnelSection {...sectionProps("nutrition", TAAL_PATALI_FUNNEL_SECTION_LABELS.nutrition)}>
      <Field label="Heading">
        <input
          className="w-full rounded-lg border border-neutral-300 bg-white px-2 py-1.5 text-sm"
          value={value.nutrition.title}
          onChange={(e) => onChange({ ...value, nutrition: { ...value.nutrition, title: e.target.value } })}
        />
      </Field>
      <Field label="Body">
        <textarea
          rows={3}
          className="w-full rounded-lg border border-neutral-300 bg-white px-2 py-1.5 text-sm"
          value={value.nutrition.body}
          onChange={(e) => onChange({ ...value, nutrition: { ...value.nutrition, body: e.target.value } })}
        />
      </Field>
      <SectionMediaFields
        summary="Nutrition — image / video (optional)"
        value={value.nutrition.media}
        onChange={(media) => onChange({ ...value, nutrition: { ...value.nutrition, media } })}
      />
      </SettingsFunnelSection>

      <SettingsFunnelSection
        {...sectionProps("testimonials", TAAL_PATALI_FUNNEL_SECTION_LABELS.testimonials)}
      >
      <Field label="Section title">
        <input
          className="w-full rounded-lg border border-neutral-300 bg-white px-2 py-1.5 text-sm"
          value={value.testimonials.title}
          onChange={(e) =>
            onChange({ ...value, testimonials: { ...value.testimonials, title: e.target.value } })
          }
        />
      </Field>
      {value.testimonials.items.map((t, i) => {
        const isScreenshot =
          t.reviewFormat === "screenshot" || Boolean(t.screenshotUrl?.trim());
        return (
          <div key={i} className="rounded-lg border border-neutral-200 bg-white p-3">
            <p className="mb-2 text-xs font-medium text-neutral-500">Review {i + 1}</p>
            <Field label="Format">
              <select
                className="w-full rounded border border-neutral-200 bg-white px-2 py-1.5 text-sm"
                value={isScreenshot ? "screenshot" : "written"}
                onChange={(e) => {
                  const items = [...value.testimonials.items];
                  const nextKind = e.target.value === "screenshot" ? "screenshot" : "written";
                  if (nextKind === "screenshot") {
                    items[i] = {
                      quote: "",
                      author: "",
                      reviewFormat: "screenshot",
                      screenshotUrl: t.screenshotUrl?.trim() || "",
                      ...(t.screenshotAlt?.trim() ? { screenshotAlt: t.screenshotAlt.trim() } : {}),
                      ...(t.screenshotCaption?.trim()
                        ? { screenshotCaption: t.screenshotCaption.trim() }
                        : {}),
                    };
                  } else {
                    const w: (typeof items)[number] = {
                      quote: t.quote || "",
                      author: t.author || "",
                    };
                    if (t.avatarUrl?.trim()) w.avatarUrl = t.avatarUrl.trim();
                    items[i] = w;
                  }
                  onChange({ ...value, testimonials: { ...value.testimonials, items } });
                }}
              >
                <option value="written">Written review + optional client photo</option>
                <option value="screenshot">WhatsApp / Messenger screenshot</option>
              </select>
            </Field>
            {isScreenshot ? (
              <TestimonialScreenshotRow
                urlValue={t.screenshotUrl ?? ""}
                altValue={t.screenshotAlt ?? ""}
                captionValue={t.screenshotCaption ?? ""}
                onUrlChange={(url) => {
                  const items = [...value.testimonials.items];
                  const next = { ...items[i]!, quote: "", author: "", reviewFormat: "screenshot" as const };
                  const u = url.trim();
                  if (u) next.screenshotUrl = u;
                  else delete next.screenshotUrl;
                  items[i] = next;
                  onChange({ ...value, testimonials: { ...value.testimonials, items } });
                }}
                onAltChange={(s) => {
                  const items = [...value.testimonials.items];
                  const next = { ...items[i]! };
                  const a = s.trim();
                  if (a) next.screenshotAlt = a;
                  else delete next.screenshotAlt;
                  items[i] = next;
                  onChange({ ...value, testimonials: { ...value.testimonials, items } });
                }}
                onCaptionChange={(s) => {
                  const items = [...value.testimonials.items];
                  const next = { ...items[i]! };
                  const c = s.trim();
                  if (c) next.screenshotCaption = c;
                  else delete next.screenshotCaption;
                  items[i] = next;
                  onChange({ ...value, testimonials: { ...value.testimonials, items } });
                }}
              />
            ) : (
              <>
                <textarea
                  rows={2}
                  placeholder="Quote"
                  className="mb-2 mt-2 w-full rounded border border-neutral-200 px-2 py-1 text-sm"
                  value={t.quote}
                  onChange={(e) => {
                    const items = [...value.testimonials.items];
                    items[i] = { ...items[i]!, quote: e.target.value };
                    onChange({ ...value, testimonials: { ...value.testimonials, items } });
                  }}
                />
                <input
                  placeholder="Author"
                  className="w-full rounded border border-neutral-200 px-2 py-1 text-sm"
                  value={t.author}
                  onChange={(e) => {
                    const items = [...value.testimonials.items];
                    items[i] = { ...items[i]!, author: e.target.value };
                    onChange({ ...value, testimonials: { ...value.testimonials, items } });
                  }}
                />
                <TestimonialAvatarRow
                  value={t.avatarUrl ?? ""}
                  onChange={(url) => {
                    const items = [...value.testimonials.items];
                    const next = { ...items[i]! };
                    const trimmed = url.trim();
                    if (trimmed) next.avatarUrl = trimmed;
                    else delete next.avatarUrl;
                    items[i] = next;
                    onChange({ ...value, testimonials: { ...value.testimonials, items } });
                  }}
                />
              </>
            )}
          </div>
        );
      })}
      <button
        type="button"
        className="text-xs font-semibold text-emerald-700 hover:underline"
        onClick={() =>
          onChange({
            ...value,
            testimonials: {
              ...value.testimonials,
              items: [...value.testimonials.items, { quote: "", author: "" }],
            },
          })
        }
      >
        + Add testimonial
      </button>
      {value.testimonials.items.length > 1 ? (
        <button
          type="button"
          className="ml-3 text-xs font-semibold text-red-600 hover:underline"
          onClick={() =>
            onChange({
              ...value,
              testimonials: {
                ...value.testimonials,
                items: value.testimonials.items.slice(0, -1),
              },
            })
          }
        >
          Remove last
        </button>
      ) : null}
      </SettingsFunnelSection>

      <SettingsFunnelSection {...sectionProps("faq", TAAL_PATALI_FUNNEL_SECTION_LABELS.faq)}>
      <Field label="Title / subtitle">
        <div className="flex flex-col gap-2 sm:flex-row">
          <input
            className="flex-1 rounded-lg border border-neutral-300 bg-white px-2 py-1.5 text-sm"
            value={value.faq.title}
            onChange={(e) => onChange({ ...value, faq: { ...value.faq, title: e.target.value } })}
          />
          <input
            className="flex-1 rounded-lg border border-neutral-300 bg-white px-2 py-1.5 text-sm"
            value={value.faq.subtitle}
            onChange={(e) => onChange({ ...value, faq: { ...value.faq, subtitle: e.target.value } })}
          />
        </div>
      </Field>
      <SectionMediaFields
        summary="FAQ — image / video (optional)"
        value={value.faq.media}
        onChange={(media) => onChange({ ...value, faq: { ...value.faq, media } })}
      />
      {value.faq.items.map((item, i) => (
        <div key={i} className="rounded-lg border border-neutral-200 bg-white p-3">
          <p className="mb-2 text-xs font-medium text-neutral-500">FAQ {i + 1}</p>
          <input
            className="mb-2 w-full rounded border border-neutral-200 px-2 py-1 text-sm"
            value={item.q}
            onChange={(e) => {
              const items = [...value.faq.items];
              items[i] = { ...items[i]!, q: e.target.value };
              onChange({ ...value, faq: { ...value.faq, items } });
            }}
          />
          <textarea
            rows={2}
            className="w-full rounded border border-neutral-200 px-2 py-1 text-sm"
            value={item.a}
            onChange={(e) => {
              const items = [...value.faq.items];
              items[i] = { ...items[i]!, a: e.target.value };
              onChange({ ...value, faq: { ...value.faq, items } });
            }}
          />
        </div>
      ))}
      <button
        type="button"
        className="text-xs font-semibold text-emerald-700 hover:underline"
        onClick={() =>
          onChange({
            ...value,
            faq: { ...value.faq, items: [...value.faq.items, { q: "", a: "" }] },
          })
        }
      >
        + Add FAQ
      </button>
      {value.faq.items.length > 1 ? (
        <button
          type="button"
          className="ml-3 text-xs font-semibold text-red-600 hover:underline"
          onClick={() =>
            onChange({
              ...value,
              faq: { ...value.faq, items: value.faq.items.slice(0, -1) },
            })
          }
        >
          Remove last FAQ
        </button>
      ) : null}
      </SettingsFunnelSection>

      <SettingsFunnelSection {...sectionProps("pricing", TAAL_PATALI_FUNNEL_SECTION_LABELS.pricing)}>
      <div className="grid gap-3 sm:grid-cols-2">
        <Field label="Strikethrough line">
          <input
            className="w-full rounded-lg border border-neutral-300 bg-white px-2 py-1.5 text-sm"
            value={value.pricing.strikethroughLine}
            onChange={(e) =>
              onChange({ ...value, pricing: { ...value.pricing, strikethroughLine: e.target.value } })
            }
          />
        </Field>
        <Field label="Offer headline">
          <input
            className="w-full rounded-lg border border-neutral-300 bg-white px-2 py-1.5 text-sm"
            value={value.pricing.offerHeadline}
            onChange={(e) =>
              onChange({ ...value, pricing: { ...value.pricing, offerHeadline: e.target.value } })
            }
          />
        </Field>
      </div>
      <Field label="Offer caption">
        <input
          className="w-full rounded-lg border border-neutral-300 bg-white px-2 py-1.5 text-sm"
          value={value.pricing.offerCaption}
          onChange={(e) =>
            onChange({ ...value, pricing: { ...value.pricing, offerCaption: e.target.value } })
          }
        />
      </Field>
      <SectionMediaFields
        summary="Pricing — image / video (optional)"
        value={value.pricing.media}
        onChange={(media) => onChange({ ...value, pricing: { ...value.pricing, media } })}
      />
      </SettingsFunnelSection>

      <SettingsFunnelSection {...sectionProps("order", TAAL_PATALI_FUNNEL_SECTION_LABELS.order)}>
      <div className="grid gap-3 sm:grid-cols-2">
        <Field label="Section title">
          <input
            className="w-full rounded-lg border border-neutral-300 bg-white px-2 py-1.5 text-sm"
            value={value.order.sectionTitle}
            onChange={(e) =>
              onChange({ ...value, order: { ...value.order, sectionTitle: e.target.value } })
            }
          />
        </Field>
        <Field label="Products subtitle">
          <input
            className="w-full rounded-lg border border-neutral-300 bg-white px-2 py-1.5 text-sm"
            value={value.order.productsSubtitle}
            onChange={(e) =>
              onChange({ ...value, order: { ...value.order, productsSubtitle: e.target.value } })
            }
          />
        </Field>
      </div>
      <SectionMediaFields
        summary="Order section — image / video (optional, above product list)"
        value={value.order.media}
        onChange={(media) => onChange({ ...value, order: { ...value.order, media } })}
      />
      <Field label="Shipping (৳)">
        <input
          type="number"
          min={0}
          className="w-32 rounded-lg border border-neutral-300 bg-white px-2 py-1.5 text-sm"
          value={value.order.shippingBdt}
          onChange={(e) =>
            onChange({
              ...value,
              order: { ...value.order, shippingBdt: Number(e.target.value) || 0 },
            })
          }
        />
      </Field>
      {value.order.products.map((p, i) => (
        <div key={p.key} className="rounded-lg border border-neutral-200 bg-white p-3">
          <p className="mb-2 text-xs font-medium text-neutral-500">Product {i + 1}</p>
          <div className="grid gap-2 sm:grid-cols-3">
            <input
              placeholder="key (e.g. patali)"
              className="rounded border border-neutral-200 px-2 py-1 font-mono text-xs"
              value={p.key}
              onChange={(e) => {
                const products = [...value.order.products];
                products[i] = { ...products[i]!, key: e.target.value.toLowerCase().replace(/[^a-z0-9_-]/g, "") };
                onChange({ ...value, order: { ...value.order, products } });
              }}
            />
            <input
              placeholder="Display name"
              className="rounded border border-neutral-200 px-2 py-1 text-sm sm:col-span-2"
              value={p.name}
              onChange={(e) => {
                const products = [...value.order.products];
                products[i] = { ...products[i]!, name: e.target.value };
                onChange({ ...value, order: { ...value.order, products } });
              }}
            />
            <input
              type="number"
              placeholder="৳"
              className="rounded border border-neutral-200 px-2 py-1 text-sm"
              value={p.unitPrice}
              onChange={(e) => {
                const products = [...value.order.products];
                products[i] = { ...products[i]!, unitPrice: Number(e.target.value) || 0 };
                onChange({ ...value, order: { ...value.order, products } });
              }}
            />
            <input
              placeholder="Subtitle (optional)"
              className="rounded border border-neutral-200 px-2 py-1 text-sm sm:col-span-2"
              value={p.subtitle ?? ""}
              onChange={(e) => {
                const products = [...value.order.products];
                products[i] = {
                  ...products[i]!,
                  subtitle: e.target.value.trim() || undefined,
                };
                onChange({ ...value, order: { ...value.order, products } });
              }}
            />
          </div>
        </div>
      ))}
      <button
        type="button"
        className="text-xs font-semibold text-emerald-700 hover:underline"
        onClick={() =>
          onChange({
            ...value,
            order: {
              ...value.order,
              products: [
                ...value.order.products,
                { key: `sku${value.order.products.length + 1}`, name: "New product", unitPrice: 0 },
              ],
            },
          })
        }
      >
        + Add product line
      </button>
      {value.order.products.length > 1 ? (
        <button
          type="button"
          className="ml-3 text-xs font-semibold text-red-600 hover:underline"
          onClick={() =>
            onChange({
              ...value,
              order: {
                ...value.order,
                products: value.order.products.slice(0, -1),
              },
            })
          }
        >
          Remove last product
        </button>
      ) : null}
      </SettingsFunnelSection>

      <SettingsFunnelSection {...sectionProps("trustCod", TAAL_PATALI_FUNNEL_SECTION_LABELS.trustCod)}>
      <div className="grid gap-3 sm:grid-cols-2">
        <Field label="Trust bullet 1">
          <input
            className="w-full rounded-lg border border-neutral-300 bg-white px-2 py-1.5 text-sm"
            value={value.trustBullets[0]}
            onChange={(e) =>
              onChange({
                ...value,
                trustBullets: [e.target.value, value.trustBullets[1]],
              })
            }
          />
        </Field>
        <Field label="Trust bullet 2">
          <input
            className="w-full rounded-lg border border-neutral-300 bg-white px-2 py-1.5 text-sm"
            value={value.trustBullets[1]}
            onChange={(e) =>
              onChange({
                ...value,
                trustBullets: [value.trustBullets[0], e.target.value],
              })
            }
          />
        </Field>
      </div>
      <Field label="COD title">
        <input
          className="w-full rounded-lg border border-neutral-300 bg-white px-2 py-1.5 text-sm"
          value={value.cod.title}
          onChange={(e) => onChange({ ...value, cod: { ...value.cod, title: e.target.value } })}
        />
      </Field>
      <Field label="COD body">
        <textarea
          rows={2}
          className="w-full rounded-lg border border-neutral-300 bg-white px-2 py-1.5 text-sm"
          value={value.cod.body}
          onChange={(e) => onChange({ ...value, cod: { ...value.cod, body: e.target.value } })}
        />
      </Field>
      <SectionMediaFields
        summary="COD box — image / video (optional)"
        value={value.cod.media}
        onChange={(media) => onChange({ ...value, cod: { ...value.cod, media } })}
      />
      </SettingsFunnelSection>

      <SettingsFunnelSection {...sectionProps("placeOrder", TAAL_PATALI_FUNNEL_SECTION_LABELS.placeOrder)}>
      <SectionMediaFields
        summary="Above the place-order button (optional)"
        value={value.placeOrder.media}
        onChange={(media) => onChange({ ...value, placeOrder: { ...value.placeOrder, media } })}
      />
      </SettingsFunnelSection>

      <SettingsFunnelSection {...sectionProps("closing", TAAL_PATALI_FUNNEL_SECTION_LABELS.closing)}>
      <Field label="Line 1">
        <input
          className="w-full rounded-lg border border-neutral-300 bg-white px-2 py-1.5 text-sm"
          value={value.closing.line1}
          onChange={(e) => onChange({ ...value, closing: { ...value.closing, line1: e.target.value } })}
        />
      </Field>
      <Field label="Line 2">
        <input
          className="w-full rounded-lg border border-neutral-300 bg-white px-2 py-1.5 text-sm"
          value={value.closing.line2}
          onChange={(e) => onChange({ ...value, closing: { ...value.closing, line2: e.target.value } })}
        />
      </Field>
      <Field label="Line 3">
        <input
          className="w-full rounded-lg border border-neutral-300 bg-white px-2 py-1.5 text-sm"
          value={value.closing.line3}
          onChange={(e) => onChange({ ...value, closing: { ...value.closing, line3: e.target.value } })}
        />
      </Field>
      <Field label="Live chat button">
        <input
          className="w-full rounded-lg border border-neutral-300 bg-white px-2 py-1.5 text-sm"
          value={value.closing.liveChatLabel}
          onChange={(e) =>
            onChange({ ...value, closing: { ...value.closing, liveChatLabel: e.target.value } })
          }
        />
      </Field>
      <SectionMediaFields
        summary="Closing — image / video (optional, above headline lines)"
        value={value.closing.media}
        onChange={(media) => onChange({ ...value, closing: { ...value.closing, media } })}
      />
      </SettingsFunnelSection>

      <SettingsFunnelSection {...sectionProps("footer", TAAL_PATALI_FUNNEL_SECTION_LABELS.footer)}>
      <Field label="Copyright name">
        <input
          className="w-full rounded-lg border border-neutral-300 bg-white px-2 py-1.5 text-sm"
          value={value.footer.copyrightEntity}
          onChange={(e) =>
            onChange({ ...value, footer: { ...value.footer, copyrightEntity: e.target.value } })
          }
        />
      </Field>
      <Field label="Credit line">
        <textarea
          rows={2}
          className="w-full rounded-lg border border-neutral-300 bg-white px-2 py-1.5 text-sm"
          value={value.footer.creditLine}
          onChange={(e) =>
            onChange({ ...value, footer: { ...value.footer, creditLine: e.target.value } })
          }
        />
      </Field>
      <Field label={`WhatsApp order intro — use ${"{brand}"} for brand label`}>
        <input
          className="w-full rounded-lg border border-neutral-300 bg-white px-2 py-1.5 text-sm"
          value={value.whatsapp.orderIntroTemplate}
          onChange={(e) =>
            onChange({ ...value, whatsapp: { ...value.whatsapp, orderIntroTemplate: e.target.value } })
          }
        />
      </Field>
      </SettingsFunnelSection>
    </div>
  );
}
