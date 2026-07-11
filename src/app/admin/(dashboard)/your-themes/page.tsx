import Link from "next/link";

import { getTenantScopeOrRedirect } from "@/lib/admin-scope";
import { listTenantTemplateIds } from "@/lib/template-entitlements";
import { ALL_TEMPLATES, getTemplateProductPlan } from "@/lib/landing-templates";
import { getOrCreateSiteSettings } from "@/lib/settings";
import {
  resolveTemplateCatalogPrice,
  splitTemplatePricingStorage,
} from "@/lib/template-pricing";
import {
  parseTemplateProductPlanOverrides,
  resolveCatalogTemplatePlan,
} from "@/lib/template-product-plan-overrides";
import { TemplateCatalog, type CatalogItem } from "@/components/templates/TemplateCatalog";

export const metadata = {
  title: "Your Themes | Sniporder Admin",
};

export const dynamic = "force-dynamic";

export default async function YourThemesPage() {
  const { tenantId } = await getTenantScopeOrRedirect();

  const [ownedIds, settings] = await Promise.all([
    listTenantTemplateIds(tenantId),
    getOrCreateSiteSettings(),
  ]);

  const pricingRaw = (settings as { templatePricing?: unknown }).templatePricing;
  const { overrides, planDefaults } = splitTemplatePricingStorage(pricingRaw);
  const planOverrides = parseTemplateProductPlanOverrides(
    (settings as { templateProductPlanOverrides?: unknown }).templateProductPlanOverrides,
  );

  const ownedSet = new Set(ownedIds);
  const items: CatalogItem[] = ALL_TEMPLATES.filter((t) => ownedSet.has(t.id)).map((t) => {
    const plan = resolveCatalogTemplatePlan(t, planOverrides);
    const priceEntry = resolveTemplateCatalogPrice(t.id, plan, overrides, planDefaults);
    return {
      id: t.id,
      name: t.name,
      description: t.description,
      plan,
      defaultPlan: getTemplateProductPlan(t),
      previewHref: `/templates/${encodeURIComponent(t.id)}/preview`,
      price: priceEntry?.price ?? null,
      compareAtPrice: priceEntry?.compareAtPrice ?? null,
    };
  });

  return (
    <div className="space-y-8">
      <header className="space-y-2">
        <p className="text-xs font-semibold uppercase tracking-wide text-emerald-700">
          Themes
        </p>
        <h1 className="text-2xl font-bold text-neutral-900">Your Themes</h1>
        <p className="max-w-2xl text-neutral-600">
          থিমগুলো যা আপনি কিনেছেন বা আনলক করেছেন। যেকোনো কার্ডে ক্লিক করে প্রিভিউ ও
          কাস্টমাইজ করুন — ঠিক পাবলিক ক্যাটালগের মতোই।
        </p>
        <Link
          href="/templates"
          className="inline-flex text-sm font-semibold text-emerald-700 hover:text-emerald-800"
        >
          আরও থিম ব্রাউজ করুন →
        </Link>
      </header>

      {items.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-neutral-300 bg-neutral-50 px-6 py-12 text-center">
          <p className="text-lg font-semibold text-neutral-800">এখনও কোনো থিম নেই</p>
          <p className="mt-2 text-sm text-neutral-600">
            কোনো টেমপ্লেটের প্রিভিউতে গিয়ে &quot;আমি order করতে চাই&quot; বাটনে ক্লিক করে
            থিম আনলক করুন।
          </p>
          <Link
            href="/templates"
            className="mt-4 inline-flex rounded-lg bg-emerald-700 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-800"
          >
            টেমপ্লেট ক্যাটালগ
          </Link>
        </div>
      ) : (
        <TemplateCatalog items={items} />
      )}
    </div>
  );
}
