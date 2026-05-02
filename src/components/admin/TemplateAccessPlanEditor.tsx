"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import toast from "react-hot-toast";
import { ALL_TEMPLATES } from "@/lib/landing-templates";
import type { LandingTemplateCategory } from "@/lib/landing-templates/types";
import type {
  TemplateAccessOverrideMode,
  TemplateAccessOverrides,
  TemplateAccessPlanFragment,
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
  { value: "force_free", label: "Treat as free tier" },
  { value: "force_premium", label: "Treat as premium tier" },
  { value: "hidden", label: "Hidden (blocked)" },
];

function initCategoryModes(
  o: TemplateAccessPlanFragment | TemplateAccessOverrides,
): Record<LandingTemplateCategory, TemplateAccessOverrideMode> {
  const out = {} as Record<LandingTemplateCategory, TemplateAccessOverrideMode>;
  for (const c of CATEGORY_LIST) {
    out[c] = o.categories?.[c] ?? "catalog";
  }
  return out;
}

function initTemplateModes(
  o: TemplateAccessPlanFragment | TemplateAccessOverrides,
): Record<string, TemplateAccessOverrideMode> {
  const out: Record<string, TemplateAccessOverrideMode> = {};
  for (const t of ALL_TEMPLATES) {
    out[t.id] = o.templates?.[t.id] ?? "catalog";
  }
  return out;
}

function buildFragment(
  catModes: Record<LandingTemplateCategory, TemplateAccessOverrideMode>,
  tplModes: Record<string, TemplateAccessOverrideMode>,
): TemplateAccessPlanFragment {
  const categories: NonNullable<TemplateAccessPlanFragment["categories"]> = {};
  for (const c of CATEGORY_LIST) {
    if (catModes[c] !== "catalog") categories[c] = catModes[c];
  }
  const templates: NonNullable<TemplateAccessPlanFragment["templates"]> = {};
  for (const t of ALL_TEMPLATES) {
    if (tplModes[t.id] !== "catalog") templates[t.id] = tplModes[t.id];
  }
  return {
    ...(Object.keys(categories).length > 0 ? { categories } : {}),
    ...(Object.keys(templates).length > 0 ? { templates } : {}),
  };
}

type PlanBundle = {
  catModes: Record<LandingTemplateCategory, TemplateAccessOverrideMode>;
  tplModes: Record<string, TemplateAccessOverrideMode>;
};

function TierOverrideSection(props: {
  heading: string;
  categoryBlurb: string;
  bundle: PlanBundle;
  setBundle: (action: React.SetStateAction<PlanBundle>) => void;
}) {
  const { catModes, tplModes } = props.bundle;
  const setCatModes = (next: React.SetStateAction<Record<LandingTemplateCategory, TemplateAccessOverrideMode>>) => {
    props.setBundle((b) => ({
      ...b,
      catModes: typeof next === "function" ? next(b.catModes) : next,
    }));
  };
  const setTplModes = (next: React.SetStateAction<Record<string, TemplateAccessOverrideMode>>) => {
    props.setBundle((b) => ({
      ...b,
      tplModes: typeof next === "function" ? next(b.tplModes) : next,
    }));
  };

  return (
    <>
      <section className="rounded-xl border border-neutral-200 bg-white p-6 shadow-sm">
        <h2 className="text-lg font-semibold text-neutral-900">{props.heading}</h2>
        <p className="mt-1 text-sm text-neutral-600">{props.categoryBlurb}</p>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          {CATEGORY_LIST.map((c) => (
            <label key={c} className="block text-sm">
              <span className="text-neutral-700">{CATEGORY_LABELS[c]}</span>
              <span className="mt-1 block font-mono text-xs text-neutral-400">{c}</span>
              <select
                className="mt-1 w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm"
                value={catModes[c]}
                onChange={(e) =>
                  setCatModes((prev) => ({ ...prev, [c]: e.target.value as TemplateAccessOverrideMode }))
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
                className="w-full shrink-0 rounded-lg border border-neutral-300 px-3 py-2 text-sm sm:w-56"
                value={tplModes[t.id]}
                onChange={(e) =>
                  setTplModes((prev) => ({ ...prev, [t.id]: e.target.value as TemplateAccessOverrideMode }))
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
    </>
  );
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
  const [baseBundle, setBaseBundle] = useState<PlanBundle | null>(null);
  /** Platform only: keys match `Tenant.plan` (e.g. free, premium). */
  const [planBundles, setPlanBundles] = useState<Record<string, PlanBundle>>({});
  const [newPlanKey, setNewPlanKey] = useState("");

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
      const o =
        props.mode === "platform" ? (data.templateAccessPlan ?? {}) : (data.templateAccess ?? {});
      setBaseBundle({
        catModes: initCategoryModes(o),
        tplModes: initTemplateModes(o),
      });
      if (props.mode === "platform" && o.plans && typeof o.plans === "object") {
        const next: Record<string, PlanBundle> = {};
        for (const key of Object.keys(o.plans)) {
          const frag = o.plans[key];
          if (frag && typeof frag === "object") {
            next[key] = {
              catModes: initCategoryModes(frag),
              tplModes: initTemplateModes(frag),
            };
          }
        }
        setPlanBundles(next);
      } else {
        setPlanBundles({});
      }
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Could not load");
      setBaseBundle({
        catModes: initCategoryModes({}),
        tplModes: initTemplateModes({}),
      });
      setPlanBundles({});
    } finally {
      setLoading(false);
    }
  }, [loadUrl, props.mode]);

  useEffect(() => {
    void load();
  }, [load]);

  function buildPayload(): TemplateAccessOverrides {
    if (!baseBundle) return {};
    const base = buildFragment(baseBundle.catModes, baseBundle.tplModes);
    if (props.mode !== "platform") {
      return base;
    }
    const plans: Record<string, TemplateAccessPlanFragment> = {};
    for (const [planKey, bundle] of Object.entries(planBundles)) {
      const frag = buildFragment(bundle.catModes, bundle.tplModes);
      if (frag.categories || frag.templates) plans[planKey] = frag;
    }
    return {
      ...base,
      ...(Object.keys(plans).length > 0 ? { plans } : {}),
    };
  }

  async function onSave() {
    if (!baseBundle) return;
    const payload = buildPayload();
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

  function addPlanRow() {
    const key = newPlanKey.trim().toLowerCase();
    if (!key) {
      toast.error("Enter a plan key (must match Tenant.plan, e.g. free or premium)");
      return;
    }
    if (planBundles[key]) {
      toast.error("That plan key already exists");
      return;
    }
    setPlanBundles((prev) => ({
      ...prev,
      [key]: {
        catModes: initCategoryModes({}),
        tplModes: initTemplateModes({}),
      },
    }));
    setNewPlanKey("");
  }

  function removePlanRow(key: string) {
    setPlanBundles((prev) => {
      const next = { ...prev };
      delete next[key];
      return next;
    });
  }

  const title =
    props.mode === "platform"
      ? "Platform template access"
      : `Tenant theme access — ${props.tenantName}`;

  const description =
    props.mode === "platform"
      ? "Default rules apply to every tenant. Plan rows apply to every tenant whose billing plan key matches (same string as Tenant.plan). Per-tenant screens override these only for one tenant at a time."
      : "These rows apply to this tenant only — no other shop is affected. Pick Hidden on one template or many to remove them from this tenant’s gallery. বাংলা: শুধু এই টেন্যান্ট — এক বা একাধিক থিম লুকাতে প্রতিটি টেমপ্লেট সারিতে Hidden বেছে নিন।";

  const backHref = props.backHref ?? (props.mode === "platform" ? "/admin/tenants" : "/admin/tenants");
  const backLabel = props.backLabel ?? "Back to tenants";

  if (loading || !baseBundle) {
    return (
      <div className="rounded-xl border border-neutral-200 bg-white p-8 text-sm text-neutral-600">
        Loading…
      </div>
    );
  }

  const sortedPlanKeys = Object.keys(planBundles).sort();

  return (
    <div className="space-y-8">
      <div>
        <Link href={backHref} className="text-sm font-medium text-emerald-700 hover:text-emerald-800">
          ← {backLabel}
        </Link>
        <h1 className="mt-4 text-2xl font-bold text-neutral-900">{title}</h1>
        <p className="mt-1 max-w-2xl text-neutral-600">{description}</p>
      </div>

      {props.mode === "platform" ? (
        <div
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-950"
        >
          <p className="font-semibold">Affects many tenants</p>
          <p className="mt-1 text-red-900/90">
            <strong>Hidden</strong> or tier overrides under <strong>Default</strong> or <strong>Per billing plan</strong>{" "}
            apply to <strong>all tenants</strong> in that scope — not one shop. To hide themes for{" "}
            <strong>only one tenant</strong>, use{" "}
            <Link href="/admin/tenants" className="font-semibold underline underline-offset-2 hover:text-red-950">
              Tenants → Themes (this tenant)
            </Link>{" "}
            on that row, or pick the tenant in the sidebar and open{" "}
            <strong>Tenant theme access</strong>.
          </p>
          <p className="mt-2 text-red-900/85">
            বাংলা: একটা দোকানের জন্য থিম লুকাতে এই পাতা নয় — <strong>Tenants</strong> থেকে ওই টেন্যান্টের{" "}
            <strong>Themes (this tenant)</strong> খুলুন।
          </p>
        </div>
      ) : null}

      <TierOverrideSection
        heading={props.mode === "platform" ? "Default (all plans)" : "Categories & templates"}
        categoryBlurb="Affects every template in that layout bucket unless a per-template override disagrees."
        bundle={baseBundle}
        setBundle={(action) => {
          setBaseBundle((prev) => {
            if (!prev) return prev;
            return typeof action === "function" ? action(prev) : action;
          });
        }}
      />

      {props.mode === "platform" ? (
        <div className="space-y-6">
          <section className="rounded-xl border border-amber-200 bg-amber-50/80 p-6 shadow-sm">
            <h2 className="text-lg font-semibold text-neutral-900">Per billing plan</h2>
            <p className="mt-1 text-sm text-neutral-700">
              Keys must match each tenant&apos;s <span className="font-mono text-xs">plan</span> field
              (e.g. <span className="font-mono text-xs">free</span>,{" "}
              <span className="font-mono text-xs">premium</span>). Each row affects{" "}
              <strong>every tenant on that plan</strong>, not hand-picked shops. For a single tenant, use{" "}
              <strong>Themes (this tenant)</strong> from the tenant list instead.
            </p>
            <div className="mt-4 flex flex-wrap items-end gap-3">
              <label className="block text-sm">
                <span className="text-neutral-700">Plan key</span>
                <input
                  type="text"
                  value={newPlanKey}
                  onChange={(e) => setNewPlanKey(e.target.value)}
                  placeholder="premium"
                  className="mt-1 block w-48 rounded-lg border border-neutral-300 px-3 py-2 text-sm font-mono"
                />
              </label>
              <button
                type="button"
                onClick={addPlanRow}
                className="rounded-lg border border-neutral-300 bg-white px-4 py-2 text-sm font-semibold text-neutral-800 hover:bg-neutral-50"
              >
                Add plan row
              </button>
            </div>
          </section>

          {sortedPlanKeys.map((planKey) => (
            <div key={planKey} className="space-y-8 rounded-xl border border-neutral-300 bg-neutral-50/50 p-4">
              <div className="flex flex-wrap items-center justify-between gap-3 px-2">
                <h3 className="text-base font-semibold text-neutral-900">
                  Plan: <span className="font-mono text-emerald-800">{planKey}</span>
                </h3>
                <button
                  type="button"
                  onClick={() => removePlanRow(planKey)}
                  className="text-sm font-medium text-red-700 hover:text-red-900"
                >
                  Remove plan row
                </button>
              </div>
              <TierOverrideSection
                heading="Categories"
                categoryBlurb="Overrides defaults for tenants on this plan only."
                bundle={planBundles[planKey]!}
                setBundle={(updater) =>
                  setPlanBundles((prev) => ({
                    ...prev,
                    [planKey]: typeof updater === "function" ? updater(prev[planKey]!) : updater,
                  }))
                }
              />
            </div>
          ))}
        </div>
      ) : null}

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
