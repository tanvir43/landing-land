"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import toast from "react-hot-toast";
import type {
  LandingLocale,
  LandingTemplateCategory,
  LandingTemplateSummary,
  LandingTemplateTier,
} from "@/lib/landing-templates/types";

/**
 * Reusable gallery of landing-page templates. Fetches the catalog from
 * `GET /api/landing-templates`, renders tier + category filters, and
 * surfaces a lock overlay on premium templates the tenant hasn't unlocked.
 *
 * Selection is fully controlled by the parent: `value === null` means
 * "Start blank" is selected. The parent decides what to do on selection
 * (e.g. advance a wizard step, open a confirmation modal, etc.).
 */

type TierFilter = "all" | LandingTemplateTier;

type CategoryChip = {
  id: "all" | LandingTemplateCategory;
  label: string;
};

const CATEGORY_CHIPS: readonly CategoryChip[] = [
  { id: "all", label: "All" },
  { id: "funnel-offer", label: "Funnel / step offer" },
  { id: "store-campaign", label: "Store campaign" },
  { id: "story-faq", label: "Story + FAQ" },
  { id: "bd-dtc-sectioned", label: "BD DTC sectioned" },
  { id: "bd-funnel-step", label: "BD funnel / step" },
  { id: "classic-gallery", label: "Classic gallery" },
] as const;

const TIER_CHIPS: readonly { id: TierFilter; label: string }[] = [
  { id: "all", label: "All" },
  { id: "free", label: "Free" },
  { id: "premium", label: "Premium" },
] as const;

export type TemplateGalleryProps = {
  /**
   * Currently selected template id, or `null` when the "Start blank"
   * option is selected. Use `undefined` to indicate no selection yet.
   */
  value: string | null | undefined;
  /** Called with the chosen template id, or `null` for "Start blank". */
  onChange: (templateId: string | null) => void;
  /** Hides the "Start blank" card when false (e.g. inside a theme-swap modal). */
  showBlankOption?: boolean;
  /** Destination for the lock-overlay "Unlock premium" link. */
  unlockHref?: string;
};

export function TemplateGallery({
  value,
  onChange,
  showBlankOption = true,
  unlockHref = "/admin/billing/themes",
}: TemplateGalleryProps) {
  const [templates, setTemplates] = useState<LandingTemplateSummary[] | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [tier, setTier] = useState<TierFilter>("all");
  const [category, setCategory] = useState<CategoryChip["id"]>("all");

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch("/api/landing-templates", { cache: "no-store" });
        const data = await res.json();
        if (!res.ok) throw new Error(data?.error ?? "Failed to load templates");
        if (!cancelled) setTemplates(data as LandingTemplateSummary[]);
      } catch (err) {
        if (cancelled) return;
        const msg = err instanceof Error ? err.message : "Failed to load templates";
        setLoadError(msg);
        toast.error(msg);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const filtered = useMemo(() => {
    if (!templates) return [];
    return templates.filter((t) => {
      if (tier !== "all" && t.tier !== tier) return false;
      if (category !== "all" && t.category !== category) return false;
      return true;
    });
  }, [templates, tier, category]);

  if (loadError && !templates) {
    return (
      <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
        {loadError}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-semibold uppercase tracking-wide text-neutral-500">
            Tier
          </span>
          {TIER_CHIPS.map((chip) => (
            <FilterPill
              key={chip.id}
              label={chip.label}
              active={tier === chip.id}
              onClick={() => setTier(chip.id)}
            />
          ))}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-semibold uppercase tracking-wide text-neutral-500">
            Category
          </span>
          {CATEGORY_CHIPS.map((chip) => (
            <FilterPill
              key={chip.id}
              label={chip.label}
              active={category === chip.id}
              onClick={() => setCategory(chip.id)}
            />
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {showBlankOption && tier === "all" && category === "all" ? (
          <BlankCard selected={value === null} onClick={() => onChange(null)} />
        ) : null}

        {templates === null
          ? Array.from({ length: 6 }).map((_, i) => <SkeletonCard key={i} />)
          : filtered.map((t) => (
              <TemplateCard
                key={t.id}
                template={t}
                selected={value === t.id}
                onSelect={() => onChange(t.id)}
                unlockHref={unlockHref}
              />
            ))}

        {templates !== null && filtered.length === 0 ? (
          <div className="col-span-full rounded-lg border border-dashed border-neutral-300 bg-neutral-50 px-4 py-10 text-center text-sm text-neutral-600">
            No templates match these filters.
          </div>
        ) : null}
      </div>
    </div>
  );
}

function FilterPill({
  label,
  active,
  onClick,
}: {
  label: string;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={
        active
          ? "rounded-full border border-emerald-700 bg-emerald-700 px-3 py-1 text-xs font-semibold text-white"
          : "rounded-full border border-neutral-300 bg-white px-3 py-1 text-xs font-medium text-neutral-700 hover:border-neutral-400"
      }
    >
      {label}
    </button>
  );
}

function SkeletonCard() {
  return (
    <div className="animate-pulse overflow-hidden rounded-xl border border-neutral-200 bg-white">
      <div className="aspect-[4/3] w-full bg-neutral-100" />
      <div className="space-y-2 p-4">
        <div className="h-4 w-2/3 rounded bg-neutral-200" />
        <div className="h-3 w-full rounded bg-neutral-100" />
        <div className="h-3 w-5/6 rounded bg-neutral-100" />
      </div>
    </div>
  );
}

function BlankCard({
  selected,
  onClick,
}: {
  selected: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={
        "group relative flex flex-col overflow-hidden rounded-xl border bg-white text-left transition " +
        (selected
          ? "border-emerald-700 ring-2 ring-emerald-500"
          : "border-neutral-200 hover:border-neutral-400")
      }
    >
      <div className="flex aspect-[4/3] w-full items-center justify-center bg-gradient-to-br from-neutral-50 to-neutral-100 text-neutral-400">
        <span className="text-4xl">+</span>
      </div>
      <div className="space-y-1 p-4">
        <div className="flex items-center justify-between">
          <h3 className="font-semibold text-neutral-900">Start blank</h3>
          {selected ? <SelectedBadge /> : null}
        </div>
        <p className="text-xs text-neutral-600">
          Skip the preset — configure blocks yourself in the editor.
        </p>
      </div>
    </button>
  );
}

function TemplateCard({
  template,
  selected,
  onSelect,
  unlockHref,
}: {
  template: LandingTemplateSummary;
  selected: boolean;
  onSelect: () => void;
  unlockHref: string;
}) {
  const locked = template.locked;
  return (
    <div
      className={
        "group relative flex flex-col overflow-hidden rounded-xl border bg-white transition " +
        (selected
          ? "border-emerald-700 ring-2 ring-emerald-500"
          : "border-neutral-200 hover:border-neutral-400")
      }
    >
      <button
        type="button"
        onClick={onSelect}
        disabled={locked}
        className="relative flex aspect-[4/3] w-full items-center justify-center bg-neutral-50 disabled:cursor-not-allowed"
        aria-label={locked ? `${template.name} (locked)` : `Select ${template.name}`}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={template.previewImage}
          alt={`${template.name} preview`}
          className="absolute inset-0 h-full w-full object-cover"
        />
        {locked ? (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-neutral-900/60 p-4 text-center text-white">
            <LockIcon />
            <p className="text-sm font-semibold">Included with Premium Themes</p>
            <Link
              href={unlockHref}
              className="rounded-lg bg-white px-3 py-1.5 text-xs font-semibold text-neutral-900 hover:bg-neutral-100"
              onClick={(e) => e.stopPropagation()}
            >
              Unlock — BDT 499
            </Link>
          </div>
        ) : null}
      </button>

      <div className="flex flex-1 flex-col gap-1 p-4">
        <div className="flex items-center justify-between gap-2">
          <h3 className="truncate font-semibold text-neutral-900">{template.name}</h3>
          <div className="flex shrink-0 items-center gap-1">
            <LocaleBadge locale={template.defaultLocale} />
            <TierBadge
              tier={template.effectiveTier}
              title={
                template.tier !== template.effectiveTier
                  ? `Catalog tier: ${template.tier}; effective access: ${template.effectiveTier}`
                  : undefined
              }
            />
          </div>
        </div>
        <p className="line-clamp-2 text-xs text-neutral-600">{template.description}</p>
        <div className="mt-2 flex items-center justify-between">
          <span className="text-[10px] font-medium uppercase tracking-wide text-neutral-500">
            {template.category}
          </span>
          {selected ? <SelectedBadge /> : null}
        </div>
      </div>
    </div>
  );
}

function LocaleBadge({ locale }: { locale: LandingLocale }) {
  const label = locale === "bn" ? "BN" : "EN";
  const title =
    locale === "bn"
      ? "Default copy is Bangla — you can switch to English after creating the page."
      : "Default copy is English — you can switch to Bangla after creating the page.";
  return (
    <span
      title={title}
      className="rounded-full border border-neutral-200 bg-neutral-50 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-neutral-600"
    >
      {label}
    </span>
  );
}

function TierBadge({ tier, title }: { tier: LandingTemplateTier; title?: string }) {
  if (tier === "free") {
    return (
      <span
        title={title}
        className="rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-emerald-700"
      >
        Free
      </span>
    );
  }
  return (
    <span
      title={title}
      className="rounded-full bg-amber-50 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-amber-700"
    >
      Premium
    </span>
  );
}

function SelectedBadge() {
  return (
    <span className="rounded-full bg-emerald-700 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-white">
      Selected
    </span>
  );
}

function LockIcon() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="h-6 w-6"
      aria-hidden="true"
    >
      <rect width="18" height="11" x="3" y="11" rx="2" ry="2" />
      <path d="M7 11V7a5 5 0 0 1 10 0v4" />
    </svg>
  );
}
