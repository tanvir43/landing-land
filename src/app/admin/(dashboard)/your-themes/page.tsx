import Link from "next/link";

import { getTenantScopeOrRedirect } from "@/lib/admin-scope";
import { listTenantTemplateEntitlements } from "@/lib/template-entitlements";
import { ALL_TEMPLATES, getTemplateProductPlan } from "@/lib/landing-templates";
import type { LandingTemplateProductPlan } from "@/lib/landing-templates/types";
import { getOrCreateSiteSettings } from "@/lib/settings";
import {
  resolveTemplateCatalogPrice,
  splitTemplatePricingStorage,
} from "@/lib/template-pricing";
import {
  parseTemplateProductPlanOverrides,
  resolveCatalogTemplatePlan,
} from "@/lib/template-product-plan-overrides";
import { YourThemesCatalog } from "@/components/templates/YourThemesCatalog";
import type { CatalogItem } from "@/components/templates/TemplateCatalog";
import { getThemeBillingCopy } from "@/lib/theme-billing-settings";
import { getThemePaymentSettings } from "@/lib/theme-payment-settings.server";

export const metadata = {
  title: "Your Themes | Sniporder Admin",
};

export const dynamic = "force-dynamic";

export default async function YourThemesPage() {
  const { tenantId } = await getTenantScopeOrRedirect();

  const [entitlements, settings, billingCopy, paymentSettings] = await Promise.all([
    listTenantTemplateEntitlements(tenantId),
    getOrCreateSiteSettings(),
    getThemeBillingCopy(),
    getThemePaymentSettings(),
  ]);

  const pricingRaw = (settings as { templatePricing?: unknown }).templatePricing;
  const { overrides, planDefaults } = splitTemplatePricingStorage(pricingRaw);
  const planOverrides = parseTemplateProductPlanOverrides(
    (settings as { templateProductPlanOverrides?: unknown }).templateProductPlanOverrides,
  );

  const entitlementByTemplateId = new Map(entitlements.map((e) => [e.templateId, e]));
  const ownedIds = new Set(entitlements.map((e) => e.templateId));

  const items: CatalogItem[] = ALL_TEMPLATES.filter((t) => ownedIds.has(t.id)).map((t) => {
    const entitlement = entitlementByTemplateId.get(t.id);
    const catalogPlan = resolveCatalogTemplatePlan(t, planOverrides);
    const renewPlan: LandingTemplateProductPlan | null =
      entitlement?.productPlan ?? catalogPlan;
    const priceEntry = resolveTemplateCatalogPrice(
      t.id,
      renewPlan ?? catalogPlan,
      overrides,
      planDefaults,
    );
    return {
      id: t.id,
      name: t.name,
      description: t.description,
      plan: catalogPlan,
      entitlementPlan: entitlement?.productPlan ?? null,
      defaultPlan: getTemplateProductPlan(t),
      previewHref: `/templates/${encodeURIComponent(t.id)}/preview`,
      price: priceEntry?.price ?? null,
      compareAtPrice: priceEntry?.compareAtPrice ?? null,
      expired: entitlement?.expired ?? false,
      inactive: entitlement ? !entitlement.isActive : false,
    };
  });

  return (
    <div className="space-y-8">
      <header className="space-y-2">
        <p className="text-xs font-semibold uppercase tracking-wide text-emerald-700">
          Themes
        </p>
        <h1 className="text-2xl font-bold text-neutral-900">Your Themes</h1>
        <p className="max-w-2xl text-neutral-600">{billingCopy.yourThemesIntro}</p>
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
        <YourThemesCatalog items={items} billingCopy={billingCopy} paymentSettings={paymentSettings} />
      )}
    </div>
  );
}
