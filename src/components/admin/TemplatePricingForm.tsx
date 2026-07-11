"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";

import type { LandingTemplateProductPlan } from "@/lib/landing-templates/types";
import type {
  TemplatePlanPricingMap,
  TemplatePrice,
  TemplatePricingMap,
} from "@/lib/template-pricing";
import {
  pricesMatch,
  resolveTemplateCatalogPrice,
  serializeTemplatePricingStorage,
} from "@/lib/template-pricing";

export type PricingTemplateRow = {
  id: string;
  name: string;
  productPlan: LandingTemplateProductPlan;
  category: string;
};

type DraftEntry = { price: string; compareAtPrice: string };

const PLAN_LABEL: Record<LandingTemplateProductPlan, string> = {
  regular: "Regular",
  standard: "Standard",
  premium: "Premium",
};

const PLAN_ORDER: readonly LandingTemplateProductPlan[] = ["regular", "standard", "premium"];

function toDraft(price?: TemplatePrice | null): DraftEntry {
  return {
    price: price && price.price > 0 ? String(price.price) : "",
    compareAtPrice:
      price && price.compareAtPrice && price.compareAtPrice > 0
        ? String(price.compareAtPrice)
        : "",
  };
}

export function TemplatePricingForm({
  templates,
  initialPlanPricing,
  initialOverrides,
  compact = false,
}: {
  templates: PricingTemplateRow[];
  initialPlanPricing: TemplatePlanPricingMap;
  initialOverrides: TemplatePricingMap;
  compact?: boolean;
}) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [draft, setDraft] = useState<Record<string, DraftEntry>>(() => {
    const out: Record<string, DraftEntry> = {};
    for (const t of templates) {
      const effective = resolveTemplateCatalogPrice(
        t.id,
        t.productPlan,
        initialOverrides,
        initialPlanPricing,
      );
      out[t.id] = toDraft(effective);
    }
    return out;
  });

  const [bulk, setBulk] = useState<Record<string, DraftEntry>>(() => {
    const out: Partial<Record<LandingTemplateProductPlan, DraftEntry>> = {};
    for (const plan of PLAN_ORDER) {
      out[plan] = toDraft(initialPlanPricing[plan]);
    }
    return out as Record<string, DraftEntry>;
  });

  /** Rows the admin edited individually in the table (not via bulk apply). */
  const [manuallyEdited, setManuallyEdited] = useState<Set<string>>(() => new Set());

  const pricedCount = useMemo(
    () => Object.values(draft).filter((d) => Number(d.price) > 0).length,
    [draft],
  );

  /** Plans that actually have templates, in display order, with their counts. */
  const plansPresent = useMemo(() => {
    const counts = new Map<LandingTemplateProductPlan, number>();
    for (const t of templates) counts.set(t.productPlan, (counts.get(t.productPlan) ?? 0) + 1);
    return PLAN_ORDER.filter((p) => counts.has(p)).map((p) => ({
      plan: p,
      count: counts.get(p) ?? 0,
    }));
  }, [templates]);

  function update(id: string, field: keyof DraftEntry, value: string) {
    const clean = value.replace(/[^\d]/g, "");
    setManuallyEdited((prev) => new Set(prev).add(id));
    setDraft((prev) => ({ ...prev, [id]: { ...prev[id]!, [field]: clean } }));
  }

  function updateBulk(plan: LandingTemplateProductPlan, field: keyof DraftEntry, value: string) {
    const clean = value.replace(/[^\d]/g, "");
    setBulk((prev) => ({
      ...prev,
      [plan]: { ...prev[plan], [field]: clean },
    }));
  }

  /** Writes the bulk price for `plan` onto every template in that plan. */
  function applyPlan(plan: LandingTemplateProductPlan) {
    const entry = bulk[plan];
    const price = entry ? Number(entry.price) : 0;
    if (!entry || !Number.isFinite(price) || price <= 0) {
      toast.error(`Set a price for ${PLAN_LABEL[plan]} first`);
      return;
    }
    setManuallyEdited((prev) => {
      const next = new Set(prev);
      for (const t of templates) {
        if (t.productPlan === plan) next.delete(t.id);
      }
      return next;
    });
    setDraft((prev) => {
      const next = { ...prev };
      let n = 0;
      for (const t of templates) {
        if (t.productPlan !== plan) continue;
        next[t.id] = { price: entry.price, compareAtPrice: entry.compareAtPrice };
        n += 1;
      }
      toast.success(`Applied to ${n} ${PLAN_LABEL[plan]} template${n === 1 ? "" : "s"}`);
      return next;
    });
  }

  /** Clears prices for every template in `plan`. */
  function clearPlan(plan: LandingTemplateProductPlan) {
    setManuallyEdited((prev) => {
      const next = new Set(prev);
      for (const t of templates) {
        if (t.productPlan === plan) next.delete(t.id);
      }
      return next;
    });
    setDraft((prev) => {
      const next = { ...prev };
      for (const t of templates) {
        if (t.productPlan !== plan) continue;
        next[t.id] = { price: "", compareAtPrice: "" };
      }
      return next;
    });
  }

  function draftToPrice(entry: DraftEntry | undefined): TemplatePrice | null {
    if (!entry) return null;
    const price = Number(entry.price);
    if (!Number.isFinite(price) || price <= 0) return null;
    const compareAt = Number(entry.compareAtPrice);
    return {
      price,
      compareAtPrice: Number.isFinite(compareAt) && compareAt > price ? compareAt : null,
    };
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      const planDefaults: TemplatePlanPricingMap = {};
      for (const plan of PLAN_ORDER) {
        const entry = bulk[plan];
        const price = entry ? Number(entry.price) : 0;
        if (!entry || !Number.isFinite(price) || price <= 0) continue;
        const compareAt = Number(entry.compareAtPrice);
        planDefaults[plan] = {
          price,
          compareAtPrice: Number.isFinite(compareAt) && compareAt > price ? compareAt : null,
        };
      }

      const overrides: TemplatePricingMap = {};
      for (const t of templates) {
        const planDefault = planDefaults[t.productPlan];
        const resolved = draftToPrice(draft[t.id]);
        if (!resolved) continue;

        if (planDefault) {
          // Bulk price wins for every template unless this row was edited individually.
          if (!manuallyEdited.has(t.id)) continue;
          if (pricesMatch(resolved, planDefault)) continue;
          overrides[t.id] = { ...resolved, forPlan: t.productPlan };
          continue;
        }

        // No bulk for this plan — keep a per-template override only when manually set.
        if (!manuallyEdited.has(t.id)) continue;
        overrides[t.id] = { ...resolved, forPlan: t.productPlan };
      }

      const payload = serializeTemplatePricingStorage(overrides, planDefaults);
      const res = await fetch("/api/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ templatePricing: payload }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        toast.error(typeof data.error === "string" ? data.error : "Save failed");
        return;
      }
      toast.success("Template pricing updated");
      router.refresh();
    } catch {
      toast.error("Save failed");
    } finally {
      setLoading(false);
    }
  }

  const single = compact && templates.length === 1 ? templates[0]! : null;

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {!compact ? (
        <div className="rounded-xl border border-emerald-900/10 bg-emerald-50/40 p-4 text-sm text-neutral-700">
          <p className="font-medium text-emerald-950">Pricing shown on the public template catalog</p>
          <p className="mt-1">
            Set plan bulk prices below — saving applies them to every template in that plan
            (including preview customizations). Adjust an individual row only when a template needs
            its own price.
          </p>
          <p className="mt-2 text-xs text-neutral-500">
            {pricedCount} of {templates.length} templates priced.
          </p>
        </div>
      ) : null}

      {!compact ? (
        <div className="rounded-xl border border-neutral-200 bg-neutral-50/60 p-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-neutral-900">Bulk pricing by category</h3>
            <span className="text-xs text-neutral-500">
              Sets one price for every template in a category
            </span>
          </div>
          <div className="mt-4 space-y-3">
            {plansPresent.map(({ plan, count }) => (
              <div
                key={plan}
                className="flex flex-wrap items-end gap-3 rounded-lg border border-neutral-200 bg-white px-3 py-3"
              >
                <div className="min-w-[7rem]">
                  <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700">
                    {PLAN_LABEL[plan]}
                  </span>
                  <p className="mt-1 text-xs text-neutral-400">{count} templates</p>
                </div>
                <label className="flex flex-col text-xs font-medium text-neutral-600">
                  Price (৳)
                  <input
                    inputMode="numeric"
                    value={bulk[plan]?.price ?? ""}
                    onChange={(e) => updateBulk(plan, "price", e.target.value)}
                    placeholder="—"
                    className="mt-1 w-28 rounded-lg border border-neutral-300 px-2.5 py-1.5 text-right tabular-nums focus:border-emerald-500 focus:outline-none"
                  />
                </label>
                <label className="flex flex-col text-xs font-medium text-neutral-600">
                  Compare-at (৳)
                  <input
                    inputMode="numeric"
                    value={bulk[plan]?.compareAtPrice ?? ""}
                    onChange={(e) => updateBulk(plan, "compareAtPrice", e.target.value)}
                    placeholder="—"
                    className="mt-1 w-28 rounded-lg border border-neutral-300 px-2.5 py-1.5 text-right tabular-nums text-neutral-500 focus:border-emerald-500 focus:outline-none"
                  />
                </label>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => applyPlan(plan)}
                    className="rounded-lg border border-emerald-700 bg-emerald-50 px-3 py-2 text-sm font-semibold text-emerald-800 transition hover:bg-emerald-100"
                  >
                    Apply to all
                  </button>
                  <button
                    type="button"
                    onClick={() => clearPlan(plan)}
                    className="rounded-lg border border-neutral-300 bg-white px-3 py-2 text-sm font-medium text-neutral-600 transition hover:bg-neutral-100"
                  >
                    Clear
                  </button>
                </div>
              </div>
            ))}
          </div>
          <p className="mt-3 text-xs text-neutral-500">
            Saving publishes bulk prices for each plan. Per-template rows you edit individually become
            exceptions. Use <strong>Apply to all</strong> to preview bulk prices in the table first.
          </p>
        </div>
      ) : null}

      {single ? (
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="flex flex-col text-sm font-medium text-neutral-700">
            Price (৳)
            <input
              inputMode="numeric"
              value={draft[single.id]?.price ?? ""}
              onChange={(e) => update(single.id, "price", e.target.value)}
              placeholder="e.g. 2990"
              className="mt-1.5 rounded-lg border border-neutral-300 px-3 py-2.5 text-right text-lg font-semibold tabular-nums focus:border-emerald-500 focus:outline-none"
            />
          </label>
          <label className="flex flex-col text-sm font-medium text-neutral-700">
            Compare-at (৳)
            <input
              inputMode="numeric"
              value={draft[single.id]?.compareAtPrice ?? ""}
              onChange={(e) => update(single.id, "compareAtPrice", e.target.value)}
              placeholder="Optional strike-through"
              className="mt-1.5 rounded-lg border border-neutral-300 px-3 py-2.5 text-right tabular-nums text-neutral-600 focus:border-emerald-500 focus:outline-none"
            />
          </label>
        </div>
      ) : (
        <div className="overflow-hidden rounded-xl border border-neutral-200">
          <table className="w-full text-sm">
            <thead className="bg-neutral-50 text-left text-xs font-semibold uppercase tracking-wide text-neutral-500">
              <tr>
                <th className="px-4 py-3">Template</th>
                <th className="px-4 py-3">Plan</th>
                <th className="px-4 py-3 w-36">Price (৳)</th>
                <th className="px-4 py-3 w-36">Compare-at (৳)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {templates.map((t) => (
                <tr key={t.id} className="hover:bg-neutral-50/60">
                  <td className="px-4 py-3">
                    <p className="font-medium text-neutral-900">{t.name}</p>
                    <p className="text-xs text-neutral-400">{t.id}</p>
                  </td>
                  <td className="px-4 py-3">
                    <span className="rounded-full bg-neutral-100 px-2 py-0.5 text-xs font-medium text-neutral-600">
                      {PLAN_LABEL[t.productPlan]}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <input
                      inputMode="numeric"
                      value={draft[t.id]?.price ?? ""}
                      onChange={(e) => update(t.id, "price", e.target.value)}
                      placeholder="—"
                      className="w-28 rounded-lg border border-neutral-300 px-2.5 py-1.5 text-right tabular-nums focus:border-emerald-500 focus:outline-none"
                    />
                  </td>
                  <td className="px-4 py-3">
                    <input
                      inputMode="numeric"
                      value={draft[t.id]?.compareAtPrice ?? ""}
                      onChange={(e) => update(t.id, "compareAtPrice", e.target.value)}
                      placeholder="—"
                      className="w-28 rounded-lg border border-neutral-300 px-2.5 py-1.5 text-right tabular-nums text-neutral-500 focus:border-emerald-500 focus:outline-none"
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <button
        type="submit"
        disabled={loading}
        className="rounded-lg bg-emerald-800 px-4 py-2 font-semibold text-white shadow-sm transition hover:bg-emerald-900 disabled:opacity-50"
      >
        {loading ? "Saving…" : compact ? "Save catalog price" : "Save template pricing"}
      </button>
    </form>
  );
}
