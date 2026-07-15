import { notFound } from "next/navigation";
import { getServerSession } from "next-auth";

import { authOptions } from "@/lib/auth-options";
import { readActiveTenantCookie } from "@/lib/active-tenant";
import { getTemplateCatalogAdminTenantId } from "@/lib/template-catalog-admin";
import {
  cloneTemplateBlocks,
  getTemplateById,
  type LandingLocale,
} from "@/lib/landing-templates";
import type { LandingTemplateProductPlan } from "@/lib/landing-templates/types";
import { getOrCreateSiteSettings } from "@/lib/settings";
import { serializeSettings } from "@/lib/serialize";
import { buildPreviewProduct } from "@/lib/template-preview";
import {
  resolveTemplateCatalogPrice,
  splitTemplatePricingStorage,
} from "@/lib/template-pricing";
import {
  parseTemplateProductPlanOverrides,
  resolveCatalogTemplatePlan,
} from "@/lib/template-product-plan-overrides";
import { TemplatePreviewEditor } from "@/components/templates/TemplatePreviewEditor";
import { getTenantTemplateEntitlementPlan } from "@/lib/template-entitlements";
import { getThemeBillingCopy } from "@/lib/theme-billing-settings";
import { getThemePaymentSettings } from "@/lib/theme-payment-settings.server";

export const dynamic = "force-dynamic";

type Props = {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

/**
 * Live preview of a built-in landing template. When opened directly it turns
 * into the inline visual editor in place (contentEditable text, click-to-edit
 * images, section tooling) via `TemplatePreviewEditor`. When embedded as the
 * iframe thumbnail on the `/templates` catalog it renders as a plain,
 * non-interactive preview. Tracking is always suppressed via `preview`.
 */
export default async function TemplatePreviewPage({ params, searchParams }: Props) {
  const { id } = await params;
  const template = getTemplateById(id);
  if (!template) notFound();

  const sp = await searchParams;
  const localeParam = sp.locale;
  const locale: LandingLocale =
    localeParam === "en" || localeParam === "bn" ? localeParam : template.defaultLocale;

  const settingsRow = await getOrCreateSiteSettings();
  const [settings, billingCopy, paymentSettings] = await Promise.all([
    Promise.resolve(serializeSettings(settingsRow)),
    getThemeBillingCopy(),
    getThemePaymentSettings(),
  ]);
  const blocks = cloneTemplateBlocks(template, locale);
  const product = buildPreviewProduct(template, locale);

  const pricingRaw = (settingsRow as { templatePricing?: unknown }).templatePricing;
  const { overrides, planDefaults } = splitTemplatePricingStorage(pricingRaw);
  const planOverrides = parseTemplateProductPlanOverrides(
    (settingsRow as { templateProductPlanOverrides?: unknown }).templateProductPlanOverrides,
  );
  const catalogPlan = resolveCatalogTemplatePlan(template, planOverrides);
  const priceEntry = resolveTemplateCatalogPrice(
    template.id,
    catalogPlan,
    overrides,
    planDefaults,
  );
  const premiumPriceEntry = resolveTemplateCatalogPrice(
    template.id,
    "premium",
    overrides,
    planDefaults,
  );

  // Resolve the active tenant so uploads from the ephemeral preview editor are
  // tenant-scoped (there is no saved landing page yet). Done without redirect so
  // the public catalog iframe thumbnail keeps rendering for anonymous visitors.
  const session = await getServerSession(authOptions);
  const role = session?.user?.role ?? null;
  let uploadScopedTenantId: string | null = null;
  let entitlementPlan: LandingTemplateProductPlan | null = null;
  if (role === "super_admin") {
    // Prefer the impersonated tenant; otherwise fall back to the showcase tenant
    // so a super admin can upload without first selecting a tenant.
    uploadScopedTenantId = readActiveTenantCookie() ?? (await getTemplateCatalogAdminTenantId());
  } else if (session?.user?.id) {
    uploadScopedTenantId = session.user.tenantId ?? null;
  }
  if (uploadScopedTenantId) {
    entitlementPlan = await getTenantTemplateEntitlementPlan(uploadScopedTenantId, template.id);
  }

  return (
    <TemplatePreviewEditor
      key={`${template.id}-${locale}`}
      templateId={template.id}
      templateName={template.name}
      initialBlocks={blocks}
      product={product}
      settings={settings}
      theme={template.theme}
      locale={locale}
      catalogPrice={priceEntry?.price ?? null}
      catalogCompareAtPrice={priceEntry?.compareAtPrice ?? null}
      premiumCatalogPrice={premiumPriceEntry?.price ?? null}
      premiumCatalogCompareAtPrice={premiumPriceEntry?.compareAtPrice ?? null}
      catalogPlan={catalogPlan}
      entitlementPlan={entitlementPlan}
      uploadScopedTenantId={uploadScopedTenantId}
      videoUploadPremiumMessage={billingCopy.videoUploadPremiumMessage}
      paymentSettings={paymentSettings}
    />
  );
}
