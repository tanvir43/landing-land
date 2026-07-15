"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";

import type { LandingTemplateProductPlan } from "@/lib/landing-templates/types";
import { landingTemplateProductPlanLabel } from "@/lib/landing-templates/product-plan";
import type { TemplatePlanPricingMap, TemplatePrice, TemplatePriceOverride } from "@/lib/template-pricing";
import {
  isStaleTemplatePriceOverride,
  pricesMatch,
  resolveTemplateCatalogPrice,
} from "@/lib/template-pricing";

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

function resolvePlanChoice(
  plan: LandingTemplateProductPlan | null,
  hasPlanOverride: boolean,
): PlanChoice {
  if (!hasPlanOverride) return "default";
  if (plan === null) return "hidden";
  return plan;
}

export function TemplateCatalogSettingsForm({
  templateId,
  templateName,
  defaultPlan,
  currentPlan,
  hasPlanOverride,
  planPricing,
  priceOverride,
  initialShowInCarousel,
}: {
  templateId: string;
  templateName: string;
  defaultPlan: LandingTemplateProductPlan;
  currentPlan: LandingTemplateProductPlan | null;
  hasPlanOverride: boolean;
  planPricing: TemplatePlanPricingMap;
  priceOverride?: TemplatePriceOverride;
  initialShowInCarousel: boolean;
}) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  const initialChoice = resolvePlanChoice(currentPlan, hasPlanOverride);
  const initialEffectivePrice = useMemo(
    () =>
      resolveTemplateCatalogPrice(
        templateId,
        currentPlan,
        priceOverride ? { [templateId]: priceOverride } : {},
        planPricing,
      ) ?? undefined,
    [templateId, currentPlan, priceOverride, planPricing],
  );

  const initialPriceIsCustom = useMemo(() => {
    if (!priceOverride || !currentPlan) return false;
    if (isStaleTemplatePriceOverride(priceOverride, currentPlan, planPricing)) return false;
    const planDefault = planPricing[currentPlan];
    if (!planDefault) return true;
    return !pricesMatch(priceOverride, planDefault);
  }, [priceOverride, currentPlan, planPricing]);

  const [planChoice, setPlanChoice] = useState<PlanChoice>(initialChoice);
  const [priceDraft, setPriceDraft] = useState(() => toPriceDraft(initialEffectivePrice));
  const [priceManuallyEdited, setPriceManuallyEdited] = useState(initialPriceIsCustom);
  const [showInCarousel, setShowInCarousel] = useState(initialShowInCarousel);

  const selectedCatalogPlan: LandingTemplateProductPlan | null =
    planChoice === "default"
      ? defaultPlan
      : planChoice === "hidden"
        ? null
        : planChoice;

  const selectedPlanDefault =
    selectedCatalogPlan != null ? planPricing[selectedCatalogPlan] : undefined;

  function onPlanChoiceChange(next: PlanChoice) {
    setPlanChoice(next);
    setPriceManuallyEdited(false);
    const nextPlan: LandingTemplateProductPlan | null =
      next === "default" ? defaultPlan : next === "hidden" ? null : next;
    const nextDefault = nextPlan != null ? planPricing[nextPlan] : undefined;
    setPriceDraft(toPriceDraft(nextDefault));
  }

  function updatePrice(field: "price" | "compareAtPrice", value: string) {
    const clean = value.replace(/[^\d]/g, "");
    setPriceManuallyEdited(true);
    setPriceDraft((prev) => ({ ...prev, [field]: clean }));
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      const plan =
        planChoice === "default" ? "default" : planChoice === "hidden" ? null : planChoice;

      const price = Number(priceDraft.price);
      const hasCustomPrice = Number.isFinite(price) && price > 0;
      const compareAt = Number(priceDraft.compareAtPrice);
      const customPrice = hasCustomPrice
        ? {
            price,
            compareAtPrice: Number.isFinite(compareAt) && compareAt > price ? compareAt : null,
          }
        : null;

      const usePlanDefault =
        !priceManuallyEdited ||
        (customPrice != null &&
          selectedPlanDefault != null &&
          pricesMatch(customPrice, selectedPlanDefault));

      const planRes = await fetch("/api/platform/template-product-plan", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ templateId, plan }),
      });
      const planData = await planRes.json().catch(() => ({}));
      if (!planRes.ok) {
        toast.error(typeof planData.error === "string" ? planData.error : "প্ল্যান সেভ হয়নি");
        return;
      }

      const priceRes = await fetch("/api/platform/template-pricing", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(
          usePlanDefault || !hasCustomPrice
            ? { templateId, price: null }
            : {
                templateId,
                price: customPrice!.price,
                compareAtPrice: customPrice!.compareAtPrice,
                forPlan: selectedCatalogPlan,
              },
        ),
      });
      const priceData = await priceRes.json().catch(() => ({}));
      if (!priceRes.ok) {
        toast.error(typeof priceData.error === "string" ? priceData.error : "মূল্য সেভ হয়নি");
        return;
      }

      if (showInCarousel !== initialShowInCarousel) {
        const galleryRes = await fetch("/api/settings/showcase-gallery", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ templateId, inGallery: showInCarousel }),
        });
        const galleryData = await galleryRes.json().catch(() => ({}));
        if (!galleryRes.ok) {
          toast.error(
            typeof galleryData.error === "string"
              ? galleryData.error
              : "হোমপেজ ক্যারোসেল সেভ হয়নি",
          );
          return;
        }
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
            প্ল্যান বদলালে স্বয়ংক্রিয়ভাবে সেটিংস পেজের সেই প্ল্যানের bulk মূল্য ব্যবহার হবে।
            শুধু এই টেমপ্লেটের জন্য আলাদা মূল্য চাইলে নিচে মূল্য এডিট করুন।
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
                onChange={() => onPlanChoiceChange(plan)}
                className="mt-1"
              />
              <span>
                <span className="block font-semibold text-neutral-900">
                  {landingTemplateProductPlanLabel(plan, "bn")}
                  <span className="ml-2 font-normal text-neutral-500">
                    ({landingTemplateProductPlanLabel(plan, "en")})
                  </span>
                </span>
                {planPricing[plan] ? (
                  <span className="mt-0.5 block text-xs text-neutral-500">
                    সেটিংস মূল্য: ৳{planPricing[plan]!.price.toLocaleString("en-US")}
                  </span>
                ) : null}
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
              onChange={() => onPlanChoiceChange("default")}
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
              onChange={() => onPlanChoiceChange("hidden")}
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
            ডিফল্টভাবে সেটিংস পেজের প্ল্যান bulk মূল্য ব্যবহার হয়। প্ল্যান বদলালে সেটিংস মূল্য
            চলে আসে; শুধু এই টেমপ্লেটের জন্য আলাদা মূল্য দিতে চাইলে এখানে এডিট করুন।
          </p>
          {selectedPlanDefault ? (
            <p className="mt-2 text-xs text-emerald-800">
              বর্তমান প্ল্যানের সেটিংস মূল্য: ৳
              {selectedPlanDefault.price.toLocaleString("en-US")}
              {selectedPlanDefault.compareAtPrice
                ? ` (compare ৳${selectedPlanDefault.compareAtPrice.toLocaleString("en-US")})`
                : ""}
            </p>
          ) : (
            <p className="mt-2 text-xs text-amber-800">
              এই প্ল্যানের জন্য এখনো সেটিংস পেজে মূল্য সেট করা নেই।
            </p>
          )}
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <label className="flex flex-col text-sm font-medium text-neutral-700">
            Price (৳)
            <input
              inputMode="numeric"
              value={priceDraft.price}
              onChange={(e) => updatePrice("price", e.target.value)}
              placeholder={selectedPlanDefault ? String(selectedPlanDefault.price) : "e.g. 2990"}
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

      <section className="space-y-4 border-t border-neutral-100 pt-8">
        <div>
          <h2 className="text-sm font-semibold uppercase tracking-wide text-amber-700">
            Homepage carousel
          </h2>
          <p className="mt-1 text-sm text-neutral-600">
            Sniporder মার্কেটিং হোমপেজ (
            <code className="rounded bg-neutral-100 px-1">/</code>) এর লাইভ প্রিভিউ ক্যারোসেলে এই
            টেমপ্লেট দেখাবে কিনা।
          </p>
        </div>
        <label className="flex cursor-pointer items-start gap-3 rounded-lg border border-neutral-200 bg-white px-4 py-3 transition hover:border-neutral-300">
          <input
            type="checkbox"
            checked={showInCarousel}
            onChange={(e) => setShowInCarousel(e.target.checked)}
            className="mt-1 h-4 w-4 rounded border-neutral-300 text-emerald-700 focus:ring-emerald-600"
          />
          <span>
            <span className="block font-semibold text-neutral-900">
              হোমপেজ ক্যারোসেলে দেখাও
            </span>
            <span className="mt-0.5 block text-xs text-neutral-600">
              চেক করলে পাবলিক হোমপেজের লাইভ প্রিভিউ স্লাইডারে এই টেমপ্লেট যোগ হবে।
            </span>
          </span>
        </label>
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
