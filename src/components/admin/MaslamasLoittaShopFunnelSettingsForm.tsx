"use client";

import { useCallback, useEffect, useMemo, useRef, useState, type ChangeEvent, type ReactNode } from "react";
import { ChevronDown } from "lucide-react";
import toast from "react-hot-toast";
import type { MaslamasLoittaShopFunnelConfig } from "@/lib/maslamas-loitta-shop-funnel-config";
import { parseMaslamasLoittaShopFunnelConfig } from "@/lib/maslamas-loitta-shop-funnel-config";
import type { TaalPataliFunnelSectionMedia } from "@/lib/taal-patali-funnel-config";
import type { MaslamasLoittaShopFunnelSectionId } from "@/lib/maslamas-loitta-shop-sections";
import {
  MASLAMAS_LOITTA_SHOP_FUNNEL_SECTION_LABELS,
  MASLAMAS_LOITTA_SHOP_FUNNEL_SECTION_ORDER,
} from "@/lib/maslamas-loitta-shop-sections";

const NAV_SCROLL_TARGETS: { value: MaslamasLoittaShopFunnelSectionId; label: string }[] = [
  { value: "specialty", label: "বিশেষত্ব" },
  { value: "productIntro", label: "প্রডাক্ট ইন্ট্রো" },
  { value: "whyChoose", label: "কেন আমরা" },
  { value: "guarantee", label: "গ্যারান্টি" },
  { value: "testimonials", label: "রিভিউ" },
  { value: "packages", label: "প্যাকেজ" },
  { value: "midCta", label: "মিডল CTA" },
  { value: "order", label: "অর্ডার" },
];

function Field({ label, children }: { label: string; children: ReactNode }) {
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
    <details className="rounded-lg border border-sky-200/80 bg-white/80 p-3">
      <summary className="cursor-pointer select-none text-xs font-semibold text-sky-950">{summary}</summary>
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
                className="shrink-0 rounded-lg border border-sky-300 bg-sky-50 px-3 py-1.5 text-xs font-semibold text-sky-900 hover:bg-sky-100 disabled:opacity-50"
              >
                {uploading ? "…" : "Upload"}
              </button>
            </div>
            <p className="mt-1 text-[11px] text-neutral-500">JPEG, PNG, WebP or GIF — max 5MB.</p>
          </Field>
          <Field label="Image alt">
            <input
              className="w-full rounded-lg border border-neutral-300 bg-white px-2 py-1.5 text-sm"
              value={v.imageAlt ?? ""}
              onChange={(e) => commit({ imageAlt: e.target.value })}
            />
          </Field>
        </div>
        <Field label="Video URL">
          <input
            className="w-full rounded-lg border border-neutral-300 bg-white px-2 py-1.5 text-sm"
            placeholder="YouTube or .mp4 / .webm"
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
              <option value="cover">Cover</option>
              <option value="contain">Contain</option>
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
              <option value="full">Full</option>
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
              <option value="video">16∶9</option>
              <option value="4/3">4∶3</option>
              <option value="square">Square</option>
              <option value="auto">Auto</option>
            </select>
          </Field>
        </div>
      </div>
    </details>
  );
}

function ImageUrlFieldWithUpload({
  label,
  value,
  onCommitUrl,
}: {
  label: string;
  value: string;
  onCommitUrl: (url: string) => void;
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
      onCommitUrl(data.url);
      toast.success("Image uploaded");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Upload failed");
    } finally {
      setUploading(false);
    }
  }

  return (
    <Field label={label}>
      <div className="flex gap-2">
        <input
          className="min-w-0 flex-1 rounded-lg border border-neutral-300 bg-white px-2 py-1.5 text-sm"
          placeholder="https://…"
          value={value}
          onChange={(e) => onCommitUrl(e.target.value)}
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
          className="shrink-0 rounded-lg border border-sky-300 bg-sky-50 px-2 py-1 text-xs font-semibold text-sky-900 hover:bg-sky-100 disabled:opacity-50"
        >
          {uploading ? "…" : "Upload"}
        </button>
      </div>
    </Field>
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
        Screenshot image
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
          className="shrink-0 rounded border border-sky-300 bg-sky-50 px-2 py-1 text-xs font-semibold text-sky-900 hover:bg-sky-100 disabled:opacity-50"
        >
          {uploading ? "…" : "Upload"}
        </button>
      </div>
      <input
        className="w-full rounded border border-neutral-200 px-2 py-1 text-xs"
        placeholder="Alt"
        value={altValue}
        onChange={(e) => onAltChange(e.target.value)}
      />
      <input
        className="w-full rounded border border-neutral-200 px-2 py-1 text-xs"
        placeholder="Caption"
        value={captionValue}
        onChange={(e) => onCaptionChange(e.target.value)}
      />
    </div>
  );
}

function TestimonialAvatarRow({ value, onChange }: { value: string; onChange: (next: string) => void }) {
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
          placeholder="Avatar URL"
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
          className="shrink-0 rounded border border-sky-300 bg-sky-50 px-2 py-1 text-xs font-semibold text-sky-900 hover:bg-sky-100 disabled:opacity-50"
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
  id: MaslamasLoittaShopFunnelSectionId;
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
        focused ? "border-sky-500 bg-sky-50/80 shadow-sm" : "border-sky-100/70 bg-white/50"
      }`}
    >
      <div className="flex min-h-[2.5rem] items-stretch divide-x divide-sky-200/60">
        <button
          type="button"
          className="flex w-9 shrink-0 items-center justify-center text-sky-900 hover:bg-sky-100/60"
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
          className="min-w-0 flex-1 px-3 py-2 text-left text-xs font-bold uppercase tracking-wide text-sky-950 hover:bg-sky-50/80"
          onClick={() => onActivate()}
        >
          {titleLabel}
        </button>
      </div>
      {!isCollapsed ? <div className="space-y-3 border-t border-sky-200/50 p-3">{children}</div> : null}
    </div>
  );
}

export function MaslamasLoittaShopFunnelSettingsForm({
  value,
  onChange,
  sectionFocus = null,
  onSectionFocusChange,
}: {
  value: MaslamasLoittaShopFunnelConfig;
  onChange: (next: MaslamasLoittaShopFunnelConfig) => void;
  sectionFocus?: MaslamasLoittaShopFunnelSectionId | null;
  onSectionFocusChange?: (id: MaslamasLoittaShopFunnelSectionId | null) => void;
}) {
  const hiddenList = useMemo(
    () => value.hiddenSections ?? [],
    [value.hiddenSections],
  );
  const hiddenSet = useMemo(() => new Set(hiddenList), [hiddenList]);

  const setHiddenSections = useCallback(
    (nextIds: MaslamasLoittaShopFunnelSectionId[]) => {
      onChange({
        ...value,
        hiddenSections: nextIds.length > 0 ? nextIds : undefined,
      });
    },
    [value, onChange],
  );

  const expandSection = useCallback(
    (id: MaslamasLoittaShopFunnelSectionId) => {
      setHiddenSections(hiddenList.filter((x) => x !== id));
    },
    [hiddenList, setHiddenSections],
  );

  const toggleCollapsed = useCallback(
    (id: MaslamasLoittaShopFunnelSectionId) => {
      const n = new Set(hiddenList);
      if (n.has(id)) n.delete(id);
      else n.add(id);
      setHiddenSections(Array.from(n));
    },
    [hiddenList, setHiddenSections],
  );

  const pick = useCallback(
    (id: MaslamasLoittaShopFunnelSectionId | null) => {
      onSectionFocusChange?.(id);
      if (id) expandSection(id);
    },
    [onSectionFocusChange, expandSection],
  );

  useEffect(() => {
    if (sectionFocus) expandSection(sectionFocus);
  }, [sectionFocus, expandSection]);

  const patch = (partial: Partial<MaslamasLoittaShopFunnelConfig>) => {
    onChange({ ...value, ...partial });
  };

  const sectionProps = (id: MaslamasLoittaShopFunnelSectionId, titleLabel: string) => ({
    id,
    titleLabel,
    focused: sectionFocus === id,
    isCollapsed: hiddenSet.has(id),
    onToggleCollapsed: () => toggleCollapsed(id),
    onActivate: () => pick(id),
  });

  return (
    <div className="space-y-6 rounded-xl border border-sky-200 bg-sky-50/40 p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-sm font-semibold text-sky-950">Maslama loitta shop funnel</h3>
        <button
          type="button"
          className="rounded-md border border-sky-300 bg-white px-2 py-1 text-xs font-semibold text-sky-900 hover:bg-sky-50"
          onClick={() => onChange(parseMaslamasLoittaShopFunnelConfig(null))}
        >
          Reset to defaults
        </button>
      </div>
      <p className="text-xs text-neutral-600">
        সেকশন অনুযায়ী কপি, দাম, ঢাকা ভিতরে/বাহিরে ডেলিভারি, প্যাকেজ কার্ড ও রিভিউ। WhatsApp / ফোন সাইট সেটিংস থেকে।
      </p>

      {onSectionFocusChange ? (
        <div className="space-y-2 rounded-lg border border-sky-200/80 bg-white/70 p-3 text-xs">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-semibold text-sky-950">প্রিভিউ হাইলাইট</span>
            <span className="text-neutral-500">
              — চেভ্রন দিয়ে লুকালে সেই অংশ সেভ হবে; লাইভ পেজেও লুকানো থাকবে
            </span>
          </div>
          <div className="flex max-h-40 flex-wrap gap-1.5 overflow-y-auto">
            {MASLAMAS_LOITTA_SHOP_FUNNEL_SECTION_ORDER.map((sid) => (
              <button
                key={sid}
                type="button"
                onClick={() => pick(sid)}
                className={
                  sectionFocus === sid
                    ? "rounded-md bg-sky-600 px-2 py-1 font-medium text-white shadow-sm"
                    : "rounded-md border border-sky-200/90 bg-sky-50/80 px-2 py-1 font-medium text-sky-950 hover:bg-sky-100"
                }
              >
                {MASLAMAS_LOITTA_SHOP_FUNNEL_SECTION_LABELS[sid]}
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
          <div className="flex flex-wrap gap-2 border-t border-sky-100 pt-2">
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
              onClick={() => setHiddenSections([...MASLAMAS_LOITTA_SHOP_FUNNEL_SECTION_ORDER])}
            >
              সব সেকশন লুকান
            </button>
          </div>
        </div>
      ) : null}

      <SettingsFunnelSection {...sectionProps("header", MASLAMAS_LOITTA_SHOP_FUNNEL_SECTION_LABELS.header)}>
        <SectionMediaFields
          summary="হেডার লোগো — ছবি আপলোড (ঐচ্ছিক, না থাকলে ব্র্যান্ড টেক্সট)"
          value={value.header.logoMedia}
          onChange={(logoMedia) => onChange({ ...value, header: { ...value.header, logoMedia } })}
        />
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="Brand (হেডার)">
            <input
              className="w-full rounded-lg border border-neutral-300 bg-white px-2 py-1.5 text-sm"
              value={value.brandLabel}
              onChange={(e) => patch({ brandLabel: e.target.value })}
            />
          </Field>
          <Field label="অর্ডার CTA লেবেল">
            <input
              className="w-full rounded-lg border border-neutral-300 bg-white px-2 py-1.5 text-sm"
              value={value.orderCtaLabel}
              onChange={(e) => patch({ orderCtaLabel: e.target.value })}
            />
          </Field>
        </div>
        <p className="text-[11px] text-neutral-500">নেভ লিংক — প্রতিটি লাইনে লেবেল ও স্ক্রল টার্গেট</p>
        {value.header.navItems.map((item, i) => (
          <div key={i} className="flex flex-wrap gap-2 rounded-lg border border-neutral-200 bg-white p-2">
            <input
              className="min-w-[6rem] flex-1 rounded border px-2 py-1 text-sm"
              placeholder="লেবেল"
              value={item.label}
              onChange={(e) => {
                const navItems = [...value.header.navItems];
                navItems[i] = { ...navItems[i]!, label: e.target.value };
                onChange({ ...value, header: { ...value.header, navItems } });
              }}
            />
            <select
              className="rounded border px-2 py-1 text-sm"
              value={item.sectionId}
              onChange={(e) => {
                const navItems = [...value.header.navItems];
                navItems[i] = {
                  ...navItems[i]!,
                  sectionId: e.target.value as MaslamasLoittaShopFunnelSectionId,
                };
                onChange({ ...value, header: { ...value.header, navItems } });
              }}
            >
              {NAV_SCROLL_TARGETS.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>
            <button
              type="button"
              className="text-xs text-red-600 hover:underline disabled:opacity-40"
              disabled={value.header.navItems.length <= 1}
              onClick={() => {
                if (value.header.navItems.length <= 1) return;
                const navItems = value.header.navItems.filter((_, j) => j !== i);
                onChange({ ...value, header: { ...value.header, navItems } });
              }}
            >
              Remove
            </button>
          </div>
        ))}
        <button
          type="button"
          className="text-xs font-semibold text-emerald-700 hover:underline"
          onClick={() =>
            onChange({
              ...value,
              header: {
                ...value.header,
                navItems: [...value.header.navItems, { label: "", sectionId: "order" }],
              },
            })
          }
        >
          + নেভ আইটেম
        </button>
        <SectionMediaFields
          summary="Header — অপশনাল মিডিয়া"
          value={value.header.media}
          onChange={(media) => onChange({ ...value, header: { ...value.header, media } })}
        />
      </SettingsFunnelSection>

      <SettingsFunnelSection {...sectionProps("hero", MASLAMAS_LOITTA_SHOP_FUNNEL_SECTION_LABELS.hero)}>
        <Field label="Hero লেআউট (WordPress-স্টাইল ব্যানার)">
          <select
            className="w-full rounded-lg border border-neutral-300 bg-white px-2 py-1.5 text-sm"
            value={value.hero.layout}
            onChange={(e) =>
              onChange({
                ...value,
                hero: {
                  ...value.hero,
                  layout: e.target.value === "banner" ? "banner" : "card",
                },
              })
            }
          >
            <option value="card">কার্ড — গ্রেডিয়েন্ট বক্স, ছবি/ভিডিও টেক্সটের নিচে</option>
            <option value="banner">ব্যানার — ব্যাকগ্রাউন্ড ছবির ওপর টাইটেল/টেক্সট (নিচে ছবি আপলোড করুন)</option>
          </select>
        </Field>
        {value.hero.layout === "card" ? (
          <Field label="কার্ড হিরো — ছবি/ভিডিও কলাম">
            <select
              className="w-full rounded-lg border border-neutral-300 bg-white px-2 py-1.5 text-sm"
              value={value.hero.cardMediaSide ?? "left"}
              onChange={(e) =>
                onChange({
                  ...value,
                  hero: {
                    ...value.hero,
                    cardMediaSide: e.target.value === "right" ? "right" : "left",
                  },
                })
              }
            >
              <option value="left">বামে মিডিয়া, ডানে টেক্সট</option>
              <option value="right">ডানে মিডিয়া, বামে টেক্সট</option>
            </select>
          </Field>
        ) : null}
        {value.hero.layout === "banner" ? (
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="ব্যানার ওভারলে (টেক্সট পড়া সহজ)">
              <select
                className="w-full rounded-lg border border-neutral-300 bg-white px-2 py-1.5 text-sm"
                value={value.hero.bannerOverlay}
                onChange={(e) =>
                  onChange({
                    ...value,
                    hero: {
                      ...value.hero,
                      bannerOverlay: (["none", "light", "medium", "strong"].includes(e.target.value)
                        ? e.target.value
                        : "medium") as MaslamasLoittaShopFunnelConfig["hero"]["bannerOverlay"],
                    },
                  })
                }
              >
                <option value="none">নেই</option>
                <option value="light">হালকা</option>
                <option value="medium">মাঝারি</option>
                <option value="strong">গাঢ়</option>
              </select>
            </Field>
            <Field label="ব্যানার উচ্চতা">
              <select
                className="w-full rounded-lg border border-neutral-300 bg-white px-2 py-1.5 text-sm"
                value={value.hero.bannerHeight}
                onChange={(e) =>
                  onChange({
                    ...value,
                    hero: {
                      ...value.hero,
                      bannerHeight: (["sm", "md", "lg"].includes(e.target.value)
                        ? e.target.value
                        : "md") as MaslamasLoittaShopFunnelConfig["hero"]["bannerHeight"],
                    },
                  })
                }
              >
                <option value="sm">ছোট</option>
                <option value="md">মাঝারি</option>
                <option value="lg">বড়</option>
              </select>
            </Field>
          </div>
        ) : null}
        {value.hero.layout === "banner" ? (
          <p className="rounded-md border border-amber-200 bg-amber-50/80 px-2 py-2 text-[11px] text-amber-950">
            ব্যানার ছবি: নিচের <strong>Hero — image / video</strong> থেকে <strong>Image URL</strong> বা{" "}
            <strong>Upload</strong> করুন। ব্যানার মোডে শুধু <strong>ছবি</strong> ব্যাকগ্রাউন্ড হিসেবে ব্যবহার হয়।
          </p>
        ) : null}
        <Field label="Eyebrow (ঐচ্ছিক)">
          <input
            className="w-full rounded-lg border border-neutral-300 bg-white px-2 py-1.5 text-sm"
            value={value.hero.eyebrow ?? ""}
            onChange={(e) =>
              onChange({
                ...value,
                hero: { ...value.hero, eyebrow: e.target.value.trim() || undefined },
              })
            }
          />
        </Field>
        <Field label="Title">
          <input
            className="w-full rounded-lg border border-neutral-300 bg-white px-2 py-1.5 text-sm"
            value={value.hero.title}
            onChange={(e) => onChange({ ...value, hero: { ...value.hero, title: e.target.value } })}
          />
        </Field>
        <Field label="Tagline">
          <input
            className="w-full rounded-lg border border-neutral-300 bg-white px-2 py-1.5 text-sm"
            value={value.hero.tagline}
            onChange={(e) => onChange({ ...value, hero: { ...value.hero, tagline: e.target.value } })}
          />
        </Field>
        <Field label="Body">
          <textarea
            rows={3}
            className="w-full rounded-lg border border-neutral-300 bg-white px-2 py-1.5 text-sm"
            value={value.hero.body}
            onChange={(e) => onChange({ ...value, hero: { ...value.hero, body: e.target.value } })}
          />
        </Field>
        <Field label="ফোন (ডিসপ্লে টেক্সট)">
          <input
            className="w-full rounded-lg border border-neutral-300 bg-white px-2 py-1.5 text-sm"
            value={value.hero.phoneDisplay}
            onChange={(e) => onChange({ ...value, hero: { ...value.hero, phoneDisplay: e.target.value } })}
          />
        </Field>
        <SectionMediaFields
          summary="Hero — ব্যানার ছবি (ব্যানার মোড) অথবা কার্ডের নিচে ছবি/ভিডিও"
          value={value.hero.media}
          onChange={(media) => onChange({ ...value, hero: { ...value.hero, media } })}
        />
      </SettingsFunnelSection>

      <SettingsFunnelSection {...sectionProps("specialty", MASLAMAS_LOITTA_SHOP_FUNNEL_SECTION_LABELS.specialty)}>
        <div className="grid gap-2 sm:grid-cols-2">
          <Field label="Brand line">
            <input
              className="w-full rounded-lg border px-2 py-1.5 text-sm"
              value={value.specialty.brandLine}
              onChange={(e) =>
                onChange({ ...value, specialty: { ...value.specialty, brandLine: e.target.value } })
              }
            />
          </Field>
          <Field label="শিরোনাম">
            <input
              className="w-full rounded-lg border px-2 py-1.5 text-sm"
              value={value.specialty.title}
              onChange={(e) =>
                onChange({ ...value, specialty: { ...value.specialty, title: e.target.value } })
              }
            />
          </Field>
        </div>
        <Field label="ট্যাগলাইন (বুলেটের নিচে, ব্যবহার করুন {brand})">
          <textarea
            rows={2}
            className="w-full rounded-lg border px-2 py-1.5 text-sm"
            value={value.specialty.footerLine}
            onChange={(e) =>
              onChange({ ...value, specialty: { ...value.specialty, footerLine: e.target.value } })
            }
          />
        </Field>
        <Field label="বুলেট (প্রতি লাইনে একটি)">
          <textarea
            rows={5}
            className="w-full rounded-lg border px-2 py-1.5 text-sm"
            value={value.specialty.bullets.join("\n")}
            onChange={(e) =>
              onChange({
                ...value,
                specialty: {
                  ...value.specialty,
                  bullets: e.target.value
                    .split("\n")
                    .map((s) => s.trim())
                    .filter(Boolean),
                },
              })
            }
          />
        </Field>
        <SectionMediaFields
          summary="বিশেষত্ব — মিডিয়া"
          value={value.specialty.media}
          onChange={(media) => onChange({ ...value, specialty: { ...value.specialty, media } })}
        />
      </SettingsFunnelSection>

      <SettingsFunnelSection
        {...sectionProps("productIntro", MASLAMAS_LOITTA_SHOP_FUNNEL_SECTION_LABELS.productIntro)}
      >
        <Field label="Title">
          <input
            className="w-full rounded-lg border px-2 py-1.5 text-sm"
            value={value.productIntro.title}
            onChange={(e) =>
              onChange({ ...value, productIntro: { ...value.productIntro, title: e.target.value } })
            }
          />
        </Field>
        <Field label="ইন্ট্রো ছবির কলাম">
          <select
            className="w-full rounded-lg border border-neutral-300 bg-white px-2 py-1.5 text-sm"
            value={value.productIntro.mediaSide ?? "right"}
            onChange={(e) =>
              onChange({
                ...value,
                productIntro: {
                  ...value.productIntro,
                  mediaSide: e.target.value === "left" ? "left" : "right",
                },
              })
            }
          >
            <option value="left">বামে ছবি</option>
            <option value="right">ডানে ছবি</option>
          </select>
        </Field>
        <Field label="Body">
          <textarea
            rows={5}
            className="w-full rounded-lg border px-2 py-1.5 text-sm"
            value={value.productIntro.body}
            onChange={(e) =>
              onChange({ ...value, productIntro: { ...value.productIntro, body: e.target.value } })
            }
          />
        </Field>
        <SectionMediaFields
          summary="ইন্ট্রো — মিডিয়া"
          value={value.productIntro.media}
          onChange={(media) => onChange({ ...value, productIntro: { ...value.productIntro, media } })}
        />
      </SettingsFunnelSection>

      <SettingsFunnelSection {...sectionProps("whyChoose", MASLAMAS_LOITTA_SHOP_FUNNEL_SECTION_LABELS.whyChoose)}>
        <div className="grid gap-2 sm:grid-cols-2">
          <Field label="Title (EN)">
            <input
              className="w-full rounded-lg border px-2 py-1.5 text-sm"
              value={value.whyChoose.titleEn}
              onChange={(e) =>
                onChange({ ...value, whyChoose: { ...value.whyChoose, titleEn: e.target.value } })
              }
            />
          </Field>
          <Field label="Title (BN)">
            <input
              className="w-full rounded-lg border px-2 py-1.5 text-sm"
              value={value.whyChoose.titleBn}
              onChange={(e) =>
                onChange({ ...value, whyChoose: { ...value.whyChoose, titleBn: e.target.value } })
              }
            />
          </Field>
        </div>
        <Field label="Subtitle (ঐচ্ছিক)">
          <input
            className="w-full rounded-lg border px-2 py-1.5 text-sm"
            value={value.whyChoose.subtitle}
            onChange={(e) =>
              onChange({ ...value, whyChoose: { ...value.whyChoose, subtitle: e.target.value } })
            }
          />
        </Field>
        {value.whyChoose.items.map((card, i) => (
          <div key={i} className="rounded border bg-white p-2">
            <p className="mb-1 text-xs text-neutral-500">কার্ড {i + 1}</p>
            <Field label="আইকন">
              <select
                className="mb-2 w-full rounded border px-2 py-1 text-sm"
                value={card.icon ?? "zap"}
                onChange={(e) => {
                  const items = [...value.whyChoose.items] as typeof value.whyChoose.items;
                  const v = e.target.value;
                  const icon =
                    v === "user" || v === "undo" || v === "check" || v === "zap"
                      ? v
                      : ("zap" as const);
                  items[i] = { ...items[i]!, icon };
                  onChange({ ...value, whyChoose: { ...value.whyChoose, items } });
                }}
              >
                <option value="zap">বিজলি</option>
                <option value="user">ইউজার</option>
                <option value="undo">রিটার্ন</option>
                <option value="check">চেক</option>
              </select>
            </Field>
            <input
              className="mb-2 w-full rounded border px-2 py-1 text-sm"
              placeholder="Title"
              value={card.title}
              onChange={(e) => {
                const items = [...value.whyChoose.items] as typeof value.whyChoose.items;
                items[i] = { ...items[i]!, title: e.target.value };
                onChange({ ...value, whyChoose: { ...value.whyChoose, items } });
              }}
            />
            <textarea
              rows={2}
              className="w-full rounded border px-2 py-1 text-sm"
              value={card.body}
              onChange={(e) => {
                const items = [...value.whyChoose.items] as typeof value.whyChoose.items;
                items[i] = { ...items[i]!, body: e.target.value };
                onChange({ ...value, whyChoose: { ...value.whyChoose, items } });
              }}
            />
          </div>
        ))}
        <SectionMediaFields
          summary="Why choose — মিডিয়া"
          value={value.whyChoose.media}
          onChange={(media) => onChange({ ...value, whyChoose: { ...value.whyChoose, media } })}
        />
      </SettingsFunnelSection>

      <SettingsFunnelSection {...sectionProps("guarantee", MASLAMAS_LOITTA_SHOP_FUNNEL_SECTION_LABELS.guarantee)}>
        <Field label="Title (EN)">
          <input
            className="w-full rounded-lg border px-2 py-1.5 text-sm"
            value={value.guarantee.titleEn}
            onChange={(e) =>
              onChange({ ...value, guarantee: { ...value.guarantee, titleEn: e.target.value } })
            }
          />
        </Field>
        <Field label="Title (BN)">
          <input
            className="w-full rounded-lg border px-2 py-1.5 text-sm"
            value={value.guarantee.title}
            onChange={(e) =>
              onChange({ ...value, guarantee: { ...value.guarantee, title: e.target.value } })
            }
          />
        </Field>
        <Field label="Body">
          <textarea
            rows={4}
            className="w-full rounded-lg border px-2 py-1.5 text-sm"
            value={value.guarantee.body}
            onChange={(e) =>
              onChange({ ...value, guarantee: { ...value.guarantee, body: e.target.value } })
            }
          />
        </Field>
        <Field label="অ্যাকসেন্ট লাইন (কমলা টেক্সট, ঐচ্ছিক)">
          <input
            className="w-full rounded-lg border px-2 py-1.5 text-sm"
            value={value.guarantee.accentLine ?? ""}
            onChange={(e) =>
              onChange({
                ...value,
                guarantee: {
                  ...value.guarantee,
                  accentLine: e.target.value.trim() || undefined,
                },
              })
            }
          />
        </Field>
        <Field label="স্লাইডার ছবি — প্রতি লাইনে একটি URL (২+ হলে ক্যারোসেল)">
          <textarea
            rows={4}
            className="w-full rounded-lg border px-2 py-1.5 font-mono text-xs"
            placeholder={"https://…\nhttps://…"}
            value={(value.guarantee.slideshowUrls ?? []).join("\n")}
            onChange={(e) => {
              const lines = e.target.value
                .split("\n")
                .map((s) => s.trim())
                .filter(Boolean);
              onChange({
                ...value,
                guarantee: {
                  ...value.guarantee,
                  slideshowUrls: lines.length > 0 ? lines : undefined,
                },
              });
            }}
          />
        </Field>
        <SectionMediaFields
          summary="গ্যারান্টি — একক মিডিয়া (স্লাইডার না থাকলে)"
          value={value.guarantee.media}
          onChange={(media) => onChange({ ...value, guarantee: { ...value.guarantee, media } })}
        />
      </SettingsFunnelSection>

      <SettingsFunnelSection
        {...sectionProps("testimonials", MASLAMAS_LOITTA_SHOP_FUNNEL_SECTION_LABELS.testimonials)}
      >
        <div className="grid gap-2 sm:grid-cols-2">
          <Field label="Title (EN)">
            <input
              className="w-full rounded-lg border px-2 py-1.5 text-sm"
              value={value.testimonials.titleEn}
              onChange={(e) =>
                onChange({ ...value, testimonials: { ...value.testimonials, titleEn: e.target.value } })
              }
            />
          </Field>
          <Field label="Title (BN)">
            <input
              className="w-full rounded-lg border px-2 py-1.5 text-sm"
              value={value.testimonials.title}
              onChange={(e) =>
                onChange({ ...value, testimonials: { ...value.testimonials, title: e.target.value } })
              }
            />
          </Field>
        </div>
        <SectionMediaFields
          summary="রিভিউ সেকশন — মিডিয়া"
          value={value.testimonials.media}
          onChange={(media) => onChange({ ...value, testimonials: { ...value.testimonials, media } })}
        />
        {value.testimonials.items.map((t, i) => {
          const isScreenshot =
            t.reviewFormat === "screenshot" || Boolean(t.screenshotUrl?.trim());
          return (
            <div key={i} className="rounded-lg border border-neutral-200 bg-white p-3">
              <p className="mb-2 text-xs font-medium text-neutral-500">Review {i + 1}</p>
              <Field label="Format">
                <select
                  className="w-full rounded border px-2 py-1.5 text-sm"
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
                  <option value="written">লিখিত রিভিউ</option>
                  <option value="screenshot">স্ক্রিনশট</option>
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
                    className="mb-2 mt-2 w-full rounded border px-2 py-1 text-sm"
                    value={t.quote}
                    onChange={(e) => {
                      const items = [...value.testimonials.items];
                      items[i] = { ...items[i]!, quote: e.target.value };
                      onChange({ ...value, testimonials: { ...value.testimonials, items } });
                    }}
                  />
                  <input
                    placeholder="Author"
                    className="w-full rounded border px-2 py-1 text-sm"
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
          + রিভিউ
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

      <SettingsFunnelSection {...sectionProps("packages", MASLAMAS_LOITTA_SHOP_FUNNEL_SECTION_LABELS.packages)}>
        <div className="grid gap-2 sm:grid-cols-2">
          <Field label="Section title (EN)">
            <input
              className="w-full rounded-lg border px-2 py-1.5 text-sm"
              value={value.packages.sectionTitleEn}
              onChange={(e) =>
                onChange({ ...value, packages: { ...value.packages, sectionTitleEn: e.target.value } })
              }
            />
          </Field>
          <Field label="Section title (BN)">
            <input
              className="w-full rounded-lg border px-2 py-1.5 text-sm"
              value={value.packages.sectionTitle}
              onChange={(e) =>
                onChange({ ...value, packages: { ...value.packages, sectionTitle: e.target.value } })
              }
            />
          </Field>
        </div>
        <Field label="হাইলাইট করা কার্ড (০ = প্রথম, ১ = দ্বিতীয়, …)">
          <input
            type="number"
            min={0}
            max={Math.max(0, value.packages.items.length - 1)}
            className="w-full max-w-xs rounded-lg border px-2 py-1.5 text-sm"
            value={value.packages.featuredIndex ?? 0}
            onChange={(e) => {
              const n = Math.max(0, Math.min(value.packages.items.length - 1, Number(e.target.value) || 0));
              onChange({ ...value, packages: { ...value.packages, featuredIndex: n } });
            }}
          />
        </Field>
        <SectionMediaFields
          summary="প্যাকেজ — মিডিয়া"
          value={value.packages.media}
          onChange={(media) => onChange({ ...value, packages: { ...value.packages, media } })}
        />
        {value.packages.items.map((pkg, i) => (
          <div key={i} className="rounded-lg border bg-white p-3">
            <p className="mb-2 text-xs text-neutral-500">প্যাকেজ {i + 1}</p>
            <input
              className="mb-2 w-full rounded border px-2 py-1 text-sm"
              placeholder="নাম"
              value={pkg.name}
              onChange={(e) => {
                const items = [...value.packages.items];
                items[i] = { ...items[i]!, name: e.target.value };
                onChange({ ...value, packages: { ...value.packages, items } });
              }}
            />
            <input
              className="mb-2 w-full rounded border px-2 py-1 text-sm"
              placeholder="সাবটাইটেল"
              value={pkg.subtitle}
              onChange={(e) => {
                const items = [...value.packages.items];
                items[i] = { ...items[i]!, subtitle: e.target.value };
                onChange({ ...value, packages: { ...value.packages, items } });
              }}
            />
            <input
              className="mb-2 w-full rounded border px-2 py-1 text-sm"
              placeholder="দাম লাইন"
              value={pkg.priceLine}
              onChange={(e) => {
                const items = [...value.packages.items];
                items[i] = { ...items[i]!, priceLine: e.target.value };
                onChange({ ...value, packages: { ...value.packages, items } });
              }}
            />
            <div className="mb-2">
              <ImageUrlFieldWithUpload
                label="কার্ড ছবি (ঐচ্ছিক)"
                value={pkg.imageUrl ?? ""}
                onCommitUrl={(url) => {
                  const items = [...value.packages.items];
                  const next = { ...items[i]! };
                  const t = url.trim();
                  if (t) next.imageUrl = t;
                  else delete next.imageUrl;
                  items[i] = next;
                  onChange({ ...value, packages: { ...value.packages, items } });
                }}
              />
            </div>
            <Field label="বুলেট (প্রতি লাইনে)">
              <textarea
                rows={3}
                className="w-full rounded border px-2 py-1 text-sm"
                value={pkg.bullets.join("\n")}
                onChange={(e) => {
                  const items = [...value.packages.items];
                  items[i] = {
                    ...items[i]!,
                    bullets: e.target.value
                      .split("\n")
                      .map((s) => s.trim())
                      .filter(Boolean),
                  };
                  onChange({ ...value, packages: { ...value.packages, items } });
                }}
              />
            </Field>
          </div>
        ))}
        <button
          type="button"
          className="text-xs font-semibold text-emerald-700 hover:underline"
          onClick={() =>
            onChange({
              ...value,
              packages: {
                ...value.packages,
                items: [
                  ...value.packages.items,
                  {
                    name: "নতুন প্যাকেজ",
                    subtitle: "",
                    priceLine: "৳০",
                    bullets: ["১০০% কেমিক্যালমুক্ত"],
                  },
                ],
              },
            })
          }
        >
          + প্যাকেজ কার্ড
        </button>
        {value.packages.items.length > 1 ? (
          <button
            type="button"
            className="ml-3 text-xs text-red-600 hover:underline"
            onClick={() =>
              onChange({
                ...value,
                packages: { ...value.packages, items: value.packages.items.slice(0, -1) },
              })
            }
          >
            Remove last package
          </button>
        ) : null}
      </SettingsFunnelSection>

      <SettingsFunnelSection {...sectionProps("midCta", MASLAMAS_LOITTA_SHOP_FUNNEL_SECTION_LABELS.midCta)}>
        <Field label="Headline">
          <input
            className="w-full rounded-lg border px-2 py-1.5 text-sm"
            value={value.midCta.headline}
            onChange={(e) => onChange({ ...value, midCta: { ...value.midCta, headline: e.target.value } })}
          />
        </Field>
        <Field label="Subline">
          <input
            className="w-full rounded-lg border px-2 py-1.5 text-sm"
            value={value.midCta.subline}
            onChange={(e) => onChange({ ...value, midCta: { ...value.midCta, subline: e.target.value } })}
          />
        </Field>
        <div className="grid gap-2 sm:grid-cols-2">
          <Field label="Call বাটন">
            <input
              className="w-full rounded-lg border px-2 py-1.5 text-sm"
              value={value.midCta.callLabel}
              onChange={(e) => onChange({ ...value, midCta: { ...value.midCta, callLabel: e.target.value } })}
            />
          </Field>
          <Field label="WhatsApp বাটন">
            <input
              className="w-full rounded-lg border px-2 py-1.5 text-sm"
              value={value.midCta.whatsappLabel}
              onChange={(e) =>
                onChange({ ...value, midCta: { ...value.midCta, whatsappLabel: e.target.value } })
              }
            />
          </Field>
        </div>
        <SectionMediaFields
          summary="মিডল CTA — মিডিয়া"
          value={value.midCta.media}
          onChange={(media) => onChange({ ...value, midCta: { ...value.midCta, media } })}
        />
      </SettingsFunnelSection>

      <SettingsFunnelSection {...sectionProps("order", MASLAMAS_LOITTA_SHOP_FUNNEL_SECTION_LABELS.order)}>
        <div className="grid gap-2 sm:grid-cols-2">
          <Field label="সেকশন শিরোনাম">
            <input
              className="w-full rounded-lg border px-2 py-1.5 text-sm"
              value={value.order.sectionTitle}
              onChange={(e) =>
                onChange({ ...value, order: { ...value.order, sectionTitle: e.target.value } })
              }
            />
          </Field>
          <Field label="সাবটাইটেল">
            <input
              className="w-full rounded-lg border px-2 py-1.5 text-sm"
              value={value.order.productsSubtitle}
              onChange={(e) =>
                onChange({ ...value, order: { ...value.order, productsSubtitle: e.target.value } })
              }
            />
          </Field>
        </div>
        <div className="grid gap-2 sm:grid-cols-2">
          <Field label="ডেলিভারি (ভিতরে) ৳">
            <input
              type="number"
              min={0}
              className="w-full rounded-lg border px-2 py-1.5 text-sm"
              value={value.order.shippingInsideBdt}
              onChange={(e) =>
                onChange({
                  ...value,
                  order: { ...value.order, shippingInsideBdt: Number(e.target.value) || 0 },
                })
              }
            />
          </Field>
          <Field label="ডেলিভারি (বাহিরে) ৳">
            <input
              type="number"
              min={0}
              className="w-full rounded-lg border px-2 py-1.5 text-sm"
              value={value.order.shippingOutsideBdt}
              onChange={(e) =>
                onChange({
                  ...value,
                  order: { ...value.order, shippingOutsideBdt: Number(e.target.value) || 0 },
                })
              }
            />
          </Field>
        </div>
        <div className="grid gap-2 sm:grid-cols-2">
          <Field label="লেবেল (ভিতরে)">
            <input
              className="w-full rounded-lg border px-2 py-1.5 text-sm"
              value={value.order.shippingInsideLabel}
              onChange={(e) =>
                onChange({ ...value, order: { ...value.order, shippingInsideLabel: e.target.value } })
              }
            />
          </Field>
          <Field label="লেবেল (বাহিরে)">
            <input
              className="w-full rounded-lg border px-2 py-1.5 text-sm"
              value={value.order.shippingOutsideLabel}
              onChange={(e) =>
                onChange({ ...value, order: { ...value.order, shippingOutsideLabel: e.target.value } })
              }
            />
          </Field>
        </div>
        <SectionMediaFields
          summary="অর্ডার — মিডিয়া"
          value={value.order.media}
          onChange={(media) => onChange({ ...value, order: { ...value.order, media } })}
        />
        {value.order.products.map((p, i) => (
          <div key={p.key} className="rounded-lg border bg-white p-3">
            <p className="mb-2 text-xs text-neutral-500">পণ্য {i + 1}</p>
            <div className="grid gap-2 sm:grid-cols-3">
              <input
                placeholder="key"
                className="rounded border px-2 py-1 font-mono text-xs"
                value={p.key}
                onChange={(e) => {
                  const products = [...value.order.products];
                  products[i] = {
                    ...products[i]!,
                    key: e.target.value.toLowerCase().replace(/[^a-z0-9_-]/g, ""),
                  };
                  onChange({ ...value, order: { ...value.order, products } });
                }}
              />
              <input
                placeholder="নাম"
                className="rounded border px-2 py-1 text-sm sm:col-span-2"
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
                className="rounded border px-2 py-1 text-sm"
                value={p.unitPrice}
                onChange={(e) => {
                  const products = [...value.order.products];
                  products[i] = { ...products[i]!, unitPrice: Number(e.target.value) || 0 };
                  onChange({ ...value, order: { ...value.order, products } });
                }}
              />
              <input
                placeholder="সাবটাইটেল"
                className="rounded border px-2 py-1 text-sm sm:col-span-2"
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
            <ImageUrlFieldWithUpload
              label="পণ্য ছবি (গ্রিড ও বিল টেবিলে)"
              value={p.imageUrl ?? ""}
              onCommitUrl={(url) => {
                const products = [...value.order.products];
                const next = { ...products[i]! };
                const t = url.trim();
                if (t) next.imageUrl = t;
                else delete next.imageUrl;
                products[i] = next;
                onChange({ ...value, order: { ...value.order, products } });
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
              order: {
                ...value.order,
                products: [
                  ...value.order.products,
                  {
                    key: `sku${value.order.products.length + 1}`,
                    name: "নতুন পণ্য",
                    unitPrice: 0,
                  },
                ],
              },
            })
          }
        >
          + পণ্য
        </button>
        {value.order.products.length > 1 ? (
          <button
            type="button"
            className="ml-3 text-xs text-red-600 hover:underline"
            onClick={() =>
              onChange({
                ...value,
                order: { ...value.order, products: value.order.products.slice(0, -1) },
              })
            }
          >
            Remove last product
          </button>
        ) : null}
        <p className="text-[11px] font-semibold text-neutral-600">ফর্ম লেবেল</p>
        <div className="grid gap-2 sm:grid-cols-2">
          {(
            [
              ["yourDetails", "yourDetails"],
              ["fullName", "fullName"],
              ["phone", "phone"],
              ["address", "address"],
              ["shipping", "shipping"],
              ["chooseShipping", "chooseShipping"],
              ["orderSummary", "orderSummary"],
              ["tableProduct", "tableProduct"],
              ["tableSubtotal", "tableSubtotal"],
              ["rowSubtotal", "rowSubtotal"],
              ["rowShipment", "rowShipment"],
              ["rowTotal", "rowTotal"],
            ] as const
          ).map(([k, labelKey]) => (
            <Field key={k} label={k}>
              <input
                className="w-full rounded border px-2 py-1 text-sm"
                value={value.order.labels[labelKey]}
                onChange={(e) => {
                  onChange({
                    ...value,
                    order: {
                      ...value.order,
                      labels: { ...value.order.labels, [labelKey]: e.target.value },
                    },
                  });
                }}
              />
            </Field>
          ))}
        </div>
        <Field label="খালি কার্ট হিন্ট">
          <input
            className="w-full rounded border px-2 py-1 text-sm"
            value={value.order.emptyCartHint}
            onChange={(e) =>
              onChange({ ...value, order: { ...value.order, emptyCartHint: e.target.value } })
            }
          />
        </Field>
      </SettingsFunnelSection>

      <SettingsFunnelSection {...sectionProps("trustCod", MASLAMAS_LOITTA_SHOP_FUNNEL_SECTION_LABELS.trustCod)}>
        <div className="grid gap-2 sm:grid-cols-3">
          {([0, 1, 2] as const).map((idx) => (
            <Field key={idx} label={`Trust ${idx + 1}`}>
              <input
                className="w-full rounded-lg border px-2 py-1.5 text-sm"
                value={value.trustBullets[idx]}
                onChange={(e) => {
                  const trustBullets = value.trustBullets.map((b, j) =>
                    j === idx ? e.target.value : b,
                  ) as [string, string, string];
                  onChange({ ...value, trustBullets });
                }}
              />
            </Field>
          ))}
        </div>
        <Field label="COD title">
          <input
            className="w-full rounded-lg border px-2 py-1.5 text-sm"
            value={value.cod.title}
            onChange={(e) => onChange({ ...value, cod: { ...value.cod, title: e.target.value } })}
          />
        </Field>
        <Field label="COD body">
          <textarea
            rows={2}
            className="w-full rounded-lg border px-2 py-1.5 text-sm"
            value={value.cod.body}
            onChange={(e) => onChange({ ...value, cod: { ...value.cod, body: e.target.value } })}
          />
        </Field>
        <SectionMediaFields
          summary="COD — মিডিয়া"
          value={value.cod.media}
          onChange={(media) => onChange({ ...value, cod: { ...value.cod, media } })}
        />
      </SettingsFunnelSection>

      <SettingsFunnelSection {...sectionProps("placeOrder", MASLAMAS_LOITTA_SHOP_FUNNEL_SECTION_LABELS.placeOrder)}>
        <Field label="Confirm hint">
          <textarea
            rows={2}
            className="w-full rounded-lg border px-2 py-1.5 text-sm"
            value={value.placeOrder.confirmHint}
            onChange={(e) =>
              onChange({ ...value, placeOrder: { ...value.placeOrder, confirmHint: e.target.value } })
            }
          />
        </Field>
        <Field label="Button prefix">
          <input
            className="w-full rounded-lg border px-2 py-1.5 text-sm"
            value={value.placeOrder.buttonLabelPrefix}
            onChange={(e) =>
              onChange({ ...value, placeOrder: { ...value.placeOrder, buttonLabelPrefix: e.target.value } })
            }
          />
        </Field>
        <Field label="WhatsApp footnote">
          <input
            className="w-full rounded-lg border px-2 py-1.5 text-sm"
            value={value.placeOrder.whatsappFootnote}
            onChange={(e) =>
              onChange({ ...value, placeOrder: { ...value.placeOrder, whatsappFootnote: e.target.value } })
            }
          />
        </Field>
        <p className="text-[11px] text-neutral-500">
          লাইভ সাইটের মতো লিংক: নিচে URL থাকলে লিড + লিংক লেবেল দেখাবে; URL খালি থাকলে নিচের এক প্যারা (legacy)।
        </p>
        <Field label="Privacy — লিংকের আগের টেক্সট (EN)">
          <textarea
            rows={2}
            className="w-full rounded-lg border px-2 py-1.5 text-sm"
            value={value.placeOrder.privacyLead ?? ""}
            onChange={(e) =>
              onChange({ ...value, placeOrder: { ...value.placeOrder, privacyLead: e.target.value } })
            }
          />
        </Field>
        <div className="grid gap-2 sm:grid-cols-2">
          <Field label="লিংক লেবেল">
            <input
              className="w-full rounded-lg border px-2 py-1.5 text-sm"
              value={value.placeOrder.privacyLinkLabel ?? ""}
              onChange={(e) =>
                onChange({ ...value, placeOrder: { ...value.placeOrder, privacyLinkLabel: e.target.value } })
              }
            />
          </Field>
          <Field label="Privacy policy URL">
            <input
              className="w-full rounded-lg border px-2 py-1.5 font-mono text-xs"
              value={value.placeOrder.privacyPolicyUrl ?? ""}
              onChange={(e) =>
                onChange({ ...value, placeOrder: { ...value.placeOrder, privacyPolicyUrl: e.target.value } })
              }
            />
          </Field>
        </div>
        <Field label="Fallback — এক প্যারা (URL খালি থাকলে)">
          <textarea
            rows={2}
            className="w-full rounded-lg border px-2 py-1.5 text-sm"
            value={value.placeOrder.privacyNote ?? ""}
            onChange={(e) =>
              onChange({ ...value, placeOrder: { ...value.placeOrder, privacyNote: e.target.value } })
            }
          />
        </Field>
        <SectionMediaFields
          summary="Place order — মিডিয়া"
          value={value.placeOrder.media}
          onChange={(media) => onChange({ ...value, placeOrder: { ...value.placeOrder, media } })}
        />
      </SettingsFunnelSection>

      <SettingsFunnelSection {...sectionProps("closing", MASLAMAS_LOITTA_SHOP_FUNNEL_SECTION_LABELS.closing)}>
        <Field label="Line 1">
          <input
            className="w-full rounded-lg border px-2 py-1.5 text-sm"
            value={value.closing.line1}
            onChange={(e) => onChange({ ...value, closing: { ...value.closing, line1: e.target.value } })}
          />
        </Field>
        <Field label="Line 2">
          <input
            className="w-full rounded-lg border px-2 py-1.5 text-sm"
            value={value.closing.line2}
            onChange={(e) => onChange({ ...value, closing: { ...value.closing, line2: e.target.value } })}
          />
        </Field>
        <Field label="Line 3">
          <input
            className="w-full rounded-lg border px-2 py-1.5 text-sm"
            value={value.closing.line3}
            onChange={(e) => onChange({ ...value, closing: { ...value.closing, line3: e.target.value } })}
          />
        </Field>
        <Field label="লাইভ চ্যাট লেবেল">
          <input
            className="w-full rounded-lg border px-2 py-1.5 text-sm"
            value={value.closing.liveChatLabel}
            onChange={(e) =>
              onChange({ ...value, closing: { ...value.closing, liveChatLabel: e.target.value } })
            }
          />
        </Field>
        <SectionMediaFields
          summary="Closing — মিডিয়া"
          value={value.closing.media}
          onChange={(media) => onChange({ ...value, closing: { ...value.closing, media } })}
        />
      </SettingsFunnelSection>

      <SettingsFunnelSection {...sectionProps("footer", MASLAMAS_LOITTA_SHOP_FUNNEL_SECTION_LABELS.footer)}>
        <Field label="Copyright">
          <input
            className="w-full rounded-lg border px-2 py-1.5 text-sm"
            value={value.footer.copyrightEntity}
            onChange={(e) =>
              onChange({ ...value, footer: { ...value.footer, copyrightEntity: e.target.value } })
            }
          />
        </Field>
        <Field label="Credit line">
          <textarea
            rows={2}
            className="w-full rounded-lg border px-2 py-1.5 text-sm"
            value={value.footer.creditLine}
            onChange={(e) => onChange({ ...value, footer: { ...value.footer, creditLine: e.target.value } })}
          />
        </Field>
        <Field label={`WhatsApp intro — ${"{brand}"}`}>
          <input
            className="w-full rounded-lg border px-2 py-1.5 text-sm"
            value={value.whatsapp.orderIntroTemplate}
            onChange={(e) =>
              onChange({ ...value, whatsapp: { ...value.whatsapp, orderIntroTemplate: e.target.value } })
            }
          />
        </Field>
        <Field label="COD closing line">
          <input
            className="w-full rounded-lg border px-2 py-1.5 text-sm"
            value={value.whatsapp.codClosing}
            onChange={(e) =>
              onChange({ ...value, whatsapp: { ...value.whatsapp, codClosing: e.target.value } })
            }
          />
        </Field>
      </SettingsFunnelSection>
    </div>
  );
}
