"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";

import type { LandingTemplateProductPlan } from "@/lib/landing-templates/types";
import { landingTemplateProductPlanLabel } from "@/lib/landing-templates/product-plan";
import type { TemplatePrice } from "@/lib/template-pricing";

const PLANS: readonly LandingTemplateProductPlan[] = ["regular", "standard", "premium"];

type PlanChoice = LandingTemplateProductPlan | "default" | "hidden";

function toPriceDraft(price?: TemplatePrice): { price: string; compareAtPrice: string } {
  return {
    price: price && price.price > 0 ? String(price.price) : "",
    compareAtPrice:
      price && price.compareAtPrice && price.compareAtPrice > 0
        ? String(price.compareAtPrice)
        : "",
  };
}

export function TemplateCatalogSettingsForm({
  templateId,
  templateName,
  defaultPlan,
  currentPlan,
  hasPlanOverride,
  initialPricing,
}: {
  templateId: string;
  templateName: string;
  defaultPlan: LandingTemplateProductPlan;
  currentPlan: LandingTemplateProductPlan | null;
  hasPlanOverride: boolean;
  initialPricing: Record<string, TemplatePrice>;
}) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  const initialChoice: PlanChoice = !hasPlanOverride
    ? "default"
    : currentPlan === null
      ? "hidden"
      : currentPlan;

  const [planChoice, setPlanChoice] = useState<PlanChoice>(initialChoice);
  const [priceDraft, setPriceDraft] = useState(() => toPriceDraft(initialPricing[templateId]));

  function updatePrice(field: "price" | "compareAtPrice", value: string) {
    const clean = value.replace(/[^\d]/g, "");
    setPriceDraft((prev) => ({ ...prev, [field]: clean }));
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      const plan =
        planChoice === "default" ? "default" : planChoice === "hidden" ? null : planChoice;

      const pricingPayload: Record<string, { price: number; compareAtPrice: number | null }> =
        Object.fromEntries(
          Object.entries(initialPricing).map(([id, p]) => [
            id,
            { price: p.price, compareAtPrice: p.compareAtPrice ?? null },
          ]),
        );

      const price = Number(priceDraft.price);
      if (!Number.isFinite(price) || price <= 0) {
        delete pricingPayload[templateId];
      } else {
        const compareAt = Number(priceDraft.compareAtPrice);
        pricingPayload[templateId] = {
          price,
          compareAtPrice: Number.isFinite(compareAt) && compareAt > price ? compareAt : null,
        };
      }

      const [planRes, pricingRes] = await Promise.all([
        fetch("/api/platform/template-product-plan", {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ templateId, plan }),
        }),
        fetch("/api/settings", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ templatePricing: pricingPayload }),
        }),
      ]);

      const planData = await planRes.json().catch(() => ({}));
      const pricingData = await pricingRes.json().catch(() => ({}));

      if (!planRes.ok) {
        toast.error(typeof planData.error === "string" ? planData.error : "প্ল্যান সেভ হয়নি");
        return;
      }
      if (!pricingRes.ok) {
        toast.error(typeof pricingData.error === "string" ? pricingData.error : "মূল্য সেভ হয়নি");
        return;
      }

      toast.success("ক্যাটালগ সেটিংস সেভ হয়েছে");
      router.refresh();
    } catch {
      toast.error("সেভ হয়নি");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="space-y-8">
      <section className="space-y-4">
        <div>
          <h2 className="text-sm font-semibold uppercase tracking-wide text-violet-700">Plan badge</h2>
          <p className="mt-1 text-sm text-neutral-600">
            <span className="font-semibold text-neutral-800">{templateName}</span> — পাবলিক{" "}
            <code className="rounded bg-neutral-100 px-1">/templates</code> কার্ডে যে প্ল্যান ব্যাজ
            দেখাবে তা নির্ধারণ করুন।
          </p>
        </div>

        <fieldset className="space-y-2">
          <legend className="sr-only">প্ল্যান ব্যাজ</legend>
          {PLANS.map((plan) => (
            <label
              key={plan}
              className={`flex cursor-pointer items-start gap-3 rounded-lg border px-4 py-3 transition ${
                planChoice === plan
                  ? "border-emerald-400 bg-emerald-50/80"
                  : "border-neutral-200 bg-white hover:border-neutral-300"
              }`}
            >
              <input
                type="radio"
                name="plan"
                value={plan}
                checked={planChoice === plan}
                onChange={() => setPlanChoice(plan)}
                className="mt-1"
              />
              <span>
                <span className="block font-semibold text-neutral-900">
                  {landingTemplateProductPlanLabel(plan, "bn")}
                  <span className="ml-2 font-normal text-neutral-500">
                    ({landingTemplateProductPlanLabel(plan, "en")})
                  </span>
                </span>
                {defaultPlan === plan && !hasPlanOverride ? (
                  <span className="mt-0.5 block text-xs text-emerald-700">বিল্ট-ইন ডিফল্ট</span>
                ) : null}
              </span>
            </label>
          ))}

          <label
            className={`flex cursor-pointer items-start gap-3 rounded-lg border px-4 py-3 transition ${
              planChoice === "default"
                ? "border-emerald-400 bg-emerald-50/80"
                : "border-neutral-200 bg-white hover:border-neutral-300"
            }`}
          >
            <input
              type="radio"
              name="plan"
              value="default"
              checked={planChoice === "default"}
              onChange={() => setPlanChoice("default")}
              className="mt-1"
            />
            <span>
              <span className="block font-semibold text-neutral-900">ডিফল্ট ব্যবহার করুন</span>
              <span className="mt-0.5 block text-xs text-neutral-600">
                ওভাররাইড সরিয়ে রেজিস্ট্রি ডিফল্ট (
                {landingTemplateProductPlanLabel(defaultPlan, "bn")}) দেখাবে।
              </span>
            </span>
          </label>

          <label
            className={`flex cursor-pointer items-start gap-3 rounded-lg border px-4 py-3 transition ${
              planChoice === "hidden"
                ? "border-amber-400 bg-amber-50/80"
                : "border-neutral-200 bg-white hover:border-neutral-300"
            }`}
          >
            <input
              type="radio"
              name="plan"
              value="hidden"
              checked={planChoice === "hidden"}
              onChange={() => setPlanChoice("hidden")}
              className="mt-1"
            />
            <span>
              <span className="block font-semibold text-neutral-900">প্ল্যান ব্যাজ লুকান</span>
              <span className="mt-0.5 block text-xs text-neutral-600">
                ক্যাটালগ কার্ডে কোনো প্ল্যান চিপ দেখাবে না।
              </span>
            </span>
          </label>
        </fieldset>
      </section>

      <section className="space-y-4 border-t border-neutral-100 pt-8">
        <div>
          <h2 className="text-sm font-semibold uppercase tracking-wide text-emerald-700">
            Catalog price
          </h2>
          <p className="mt-1 text-sm text-neutral-600">
            খালি রাখলে পাবলিক ক্যাটালগ কার্ডে মূল্য দেখাবে না।
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <label className="flex flex-col text-sm font-medium text-neutral-700">
            Price (৳)
            <input
              inputMode="numeric"
              value={priceDraft.price}
              onChange={(e) => updatePrice("price", e.target.value)}
              placeholder="e.g. 2990"
              className="mt-1.5 rounded-lg border border-neutral-300 px-3 py-2.5 text-right text-lg font-semibold tabular-nums focus:border-emerald-500 focus:outline-none"
            />
          </label>
          <label className="flex flex-col text-sm font-medium text-neutral-700">
            Compare-at (৳)
            <input
              inputMode="numeric"
              value={priceDraft.compareAtPrice}
              onChange={(e) => updatePrice("compareAtPrice", e.target.value)}
              placeholder="Optional strike-through"
              className="mt-1.5 rounded-lg border border-neutral-300 px-3 py-2.5 text-right tabular-nums text-neutral-600 focus:border-emerald-500 focus:outline-none"
            />
          </label>
        </div>
      </section>

      <div className="flex flex-wrap items-center gap-3 border-t border-neutral-100 pt-6">
        <button
          type="submit"
          disabled={loading}
          className="rounded-lg bg-emerald-700 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-800 disabled:opacity-50"
        >
          {loading ? "সেভ হচ্ছে…" : "সেভ করুন"}
        </button>
        <button
          type="button"
          disabled={loading}
          onClick={() => router.push("/templates")}
          className="rounded-lg border border-neutral-300 bg-white px-5 py-2.5 text-sm font-semibold text-neutral-700 transition hover:bg-neutral-50 disabled:opacity-50"
        >
          বাতিল
        </button>
      </div>
    </form>
  );
}
