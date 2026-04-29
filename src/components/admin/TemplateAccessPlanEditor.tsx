"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import toast from "react-hot-toast";
import { ALL_TEMPLATES } from "@/lib/landing-templates";
import type { LandingTemplateCategory } from "@/lib/landing-templates/types";
import type {
  TemplateAccessOverrideMode,
  TemplateAccessOverrides,
} from "@/lib/template-access-plan";

const CATEGORY_LIST = [
  "funnel-offer",
  "store-campaign",
  "story-faq",
  "bd-dtc-sectioned",
  "bd-funnel-step",
  "classic-gallery",
] as const satisfies readonly LandingTemplateCategory[];

const CATEGORY_LABELS: Record<LandingTemplateCategory, string> = {
  "funnel-offer": "Funnel / step offer",
  "store-campaign": "Store campaign",
  "story-faq": "Story + FAQ",
  "bd-dtc-sectioned": "BD DTC sectioned",
  "bd-funnel-step": "BD funnel / step",
  "classic-gallery": "Classic gallery",
};

const MODE_OPTIONS: { value: TemplateAccessOverrideMode; label: string }[] = [
  { value: "catalog", label: "Catalog default" },
  { value: "force_free", label: "Force free" },
  { value: "force_premium", label: "Force premium" },
];

function initCategoryModes(o: TemplateAccessOverrides): Record<LandingTemplateCategory, TemplateAccessOverrideMode> {
  const out = {} as Record<LandingTemplateCategory, TemplateAccessOverrideMode>;
  for (const c of CATEGORY_LIST) {
    out[c] = o.categories?.[c] ?? "catalog";
  }
  return out;
}

function initTemplateModes(o: TemplateAccessOverrides): Record<string, TemplateAccessOverrideMode> {
  const out: Record<string, TemplateAccessOverrideMode> = {};
  for (const t of ALL_TEMPLATES) {
    out[t.id] = o.templates?.[t.id] ?? "catalog";
  }
  return out;
}

function buildOverrides(
  catModes: Record<LandingTemplateCategory, TemplateAccessOverrideMode>,
  tplModes: Record<string, TemplateAccessOverrideMode>,
): TemplateAccessOverrides {
  const categories: NonNullable<TemplateAccessOverrides["categories"]> = {};
  for (const c of CATEGORY_LIST) {
    if (catModes[c] !== "catalog") categories[c] = catModes[c];
  }
  const templates: NonNullable<TemplateAccessOverrides["templates"]> = {};
  for (const t of ALL_TEMPLATES) {
    if (tplModes[t.id] !== "catalog") templates[t.id] = tplModes[t.id];
  }
  return {
    ...(Object.keys(categories).length > 0 ? { categories } : {}),
    ...(Object.keys(templates).length > 0 ? { templates } : {}),
  };
}

type Props =
  | { mode: "platform"; backHref?: string; backLabel?: string }
  | {
      mode: "tenant";
      tenantId: string;
      tenantName: string;
      backHref?: string;
      backLabel?: string;
    };

export function TemplateAccessPlanEditor(props: Props) {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [catModes, setCatModes] = useState<Record<LandingTemplateCategory, TemplateAccessOverrideMode> | null>(
    null,
  );
  const [tplModes, setTplModes] = useState<Record<string, TemplateAccessOverrideMode> | null>(null);

  const loadUrl =
    props.mode === "platform"
      ? "/api/platform/template-access-plan"
      : `/api/tenants/${props.tenantId}/template-access`;

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch(loadUrl, { cache: "no-store" });
      const data = (await res.json().catch(() => ({}))) as {
        error?: string;
        templateAccessPlan?: TemplateAccessOverrides;
        templateAccess?: TemplateAccessOverrides;
      };
      if (!res.ok) throw new Error(data.error || "Failed to load");
      const o = props.mode === "platform" ? data.templateAccessPlan ?? {} : data.templateAccess ?? {};
      setCatModes(initCategoryModes(o));
      setTplModes(initTemplateModes(o));
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Could not load");
      setCatModes(initCategoryModes({}));
      setTplModes(initTemplateModes({}));
    } finally {
      setLoading(false);
    }
  }, [loadUrl, props.mode]);

  useEffect(() => {
    void load();
  }, [load]);

  async function onSave() {
    if (!catModes || !tplModes) return;
    const payload = buildOverrides(catModes, tplModes);
    setSaving(true);
    try {
      const body =
        props.mode === "platform"
          ? JSON.stringify({ templateAccessPlan: payload })
          : JSON.stringify({ templateAccess: payload });
      const res = await fetch(loadUrl, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body,
      });
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) throw new Error(data.error || "Save failed");
      toast.success("Saved");
      void load();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Save failed");
    } finally {
      setSaving(false);
    }
  }

  const title =
    props.mode === "platform"
      ? "Platform template access"
      : `Template access — ${props.tenantName}`;

  const description =
    props.mode === "platform"
      ? "Override catalog tiers for every tenant. Per-template rows beat category rows; tenant-level settings (if any) still apply on top of these."
      : "Overrides apply only to this tenant and stack on top of the platform plan. Per-template beats category.";

  const backHref = props.backHref ?? (props.mode === "platform" ? "/admin/tenants" : "/admin/tenants");
  const backLabel = props.backLabel ?? "Back to tenants";

  if (loading || !catModes || !tplModes) {
    return (
      <div className="rounded-xl border border-neutral-200 bg-white p-8 text-sm text-neutral-600">
        Loading…
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div>
        <Link href={backHref} className="text-sm font-medium text-emerald-700 hover:text-emerald-800">
          ← {backLabel}
        </Link>
        <h1 className="mt-4 text-2xl font-bold text-neutral-900">{title}</h1>
        <p className="mt-1 max-w-2xl text-neutral-600">{description}</p>
      </div>

      <section className="rounded-xl border border-neutral-200 bg-white p-6 shadow-sm">
        <h2 className="text-lg font-semibold text-neutral-900">Categories</h2>
        <p className="mt-1 text-sm text-neutral-600">
          Affects every template in that layout bucket unless a per-template override disagrees.
        </p>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          {CATEGORY_LIST.map((c) => (
            <label key={c} className="block text-sm">
              <span className="text-neutral-700">{CATEGORY_LABELS[c]}</span>
              <span className="mt-1 block font-mono text-xs text-neutral-400">{c}</span>
              <select
                className="mt-1 w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm"
                value={catModes[c]}
                onChange={(e) =>
                  setCatModes((prev) =>
                    prev ? { ...prev, [c]: e.target.value as TemplateAccessOverrideMode } : prev,
                  )
                }
              >
                {MODE_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </label>
          ))}
        </div>
      </section>

      <section className="rounded-xl border border-neutral-200 bg-white p-6 shadow-sm">
        <h2 className="text-lg font-semibold text-neutral-900">Individual templates</h2>
        <p className="mt-1 text-sm text-neutral-600">Overrides the category row for that preset only.</p>
        <div className="mt-4 max-h-[480px] space-y-3 overflow-y-auto pr-1">
          {ALL_TEMPLATES.map((t) => (
            <div
              key={t.id}
              className="flex flex-col gap-2 border-b border-neutral-100 pb-3 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="min-w-0">
                <p className="font-medium text-neutral-900">{t.name}</p>
                <p className="truncate font-mono text-xs text-neutral-500">
                  {t.id} · catalog {t.tier} · {t.category}
                </p>
              </div>
              <select
                className="w-full shrink-0 rounded-lg border border-neutral-300 px-3 py-2 text-sm sm:w-52"
                value={tplModes[t.id]}
                onChange={(e) =>
                  setTplModes((prev) =>
                    prev
                      ? { ...prev, [t.id]: e.target.value as TemplateAccessOverrideMode }
                      : prev,
                  )
                }
              >
                {MODE_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>
          ))}
        </div>
      </section>

      <div className="flex flex-wrap gap-3">
        <button
          type="button"
          disabled={saving}
          onClick={() => void onSave()}
          className="rounded-lg bg-emerald-700 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-800 disabled:opacity-60"
        >
          {saving ? "Saving…" : "Save changes"}
        </button>
        <button
          type="button"
          disabled={saving}
          onClick={() => void load()}
          className="rounded-lg border border-neutral-300 px-4 py-2 text-sm font-semibold text-neutral-700 hover:bg-neutral-50"
        >
          Reload
        </button>
      </div>
    </div>
  );
}
