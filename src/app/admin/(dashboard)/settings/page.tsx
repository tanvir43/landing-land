import Link from "next/link";
import { getOrCreateSiteSettings } from "@/lib/settings";
import { decimalToNumber } from "@/lib/types";
import { prisma } from "@/lib/prisma";
import { getOptionalTenantScope } from "@/lib/admin-scope";
import { parseShowcaseMarketing } from "@/lib/showcase-featured";
import { SettingsForm } from "@/components/admin/SettingsForm";
import { TenantBrandingForm } from "@/components/admin/TenantBrandingForm";
import { TenantMetaPixelForm } from "@/components/admin/TenantMetaPixelForm";
import { TenantDomainsPanel } from "@/components/admin/TenantDomainsPanel";
import { parseTenantTrackingSettings } from "@/lib/tenant-tracking-settings";
import { getStorefrontCnameTarget } from "@/server/tenant-domains";
import { ShowcaseFeaturedStorefrontForm } from "@/components/admin/ShowcaseFeaturedStorefrontForm";
import { parseTenantBranding } from "@/lib/tenant-branding";
import { TemplatePricingForm } from "@/components/admin/TemplatePricingForm";
import { ThemePaymentSettingsForm } from "@/components/admin/ThemePaymentSettingsForm";
import { splitTemplatePricingStorage } from "@/lib/template-pricing";
import {
  parseTemplateProductPlanOverrides,
  resolveCatalogTemplatePlan,
} from "@/lib/template-product-plan-overrides";
import { ALL_TEMPLATES, getTemplateProductPlan } from "@/lib/landing-templates";

export const metadata = {
  title: "Settings | Sniporder Admin",
};

export default async function AdminSettingsPage() {
  const { tenantId, role } = await getOptionalTenantScope();
  const canEditGlobalLandingDefaults = role === "super_admin";

  const [s, tenant] = await Promise.all([
    canEditGlobalLandingDefaults ? getOrCreateSiteSettings() : Promise.resolve(null),
    tenantId
      ? prisma.tenant.findUnique({
          where: { id: tenantId },
          select: { id: true, name: true, slug: true, branding: true, trackingSettings: true },
        })
      : Promise.resolve(null),
  ]);

  const initial = s
    ? {
        heroTitle: s.heroTitle,
        heroSubtitle: s.heroSubtitle,
        heroCtaText: s.heroCtaText,
        heroBannerUrl: s.heroBannerUrl,
        whatsappNumber: s.whatsappNumber,
        phoneNumber: s.phoneNumber,
        deliveryChargeDefault: decimalToNumber(s.deliveryChargeDefault),
        deliveryZonesEnabled: s.deliveryZonesEnabled,
        deliveryChargeInside: decimalToNumber(s.deliveryChargeInside),
        deliveryChargeOutside: decimalToNumber(s.deliveryChargeOutside),
        deliveryZoneInsideLabel: s.deliveryZoneInsideLabel,
        deliveryZoneOutsideLabel: s.deliveryZoneOutsideLabel,
        trustBadge1: s.trustBadge1,
        trustBadge2: s.trustBadge2,
        trustBadge3: s.trustBadge3,
        footerNote: s.footerNote,
        footerCompanyName: s.footerCompanyName,
        footerAddress: s.footerAddress,
        footerContactHeading: s.footerContactHeading,
        footerStoreLabel: s.footerStoreLabel,
        footerStoreUrl: s.footerStoreUrl,
        footerStoreLinkText: s.footerStoreLinkText,
        footerCopyrightLine: s.footerCopyrightLine,
      }
    : null;

  const branding = tenant ? parseTenantBranding(tenant.branding) : {};
  const tenantTracking = tenant ? parseTenantTrackingSettings(tenant.trackingSettings) : {};
  const templatePlanOverrides =
    s != null
      ? parseTemplateProductPlanOverrides(
          (s as { templateProductPlanOverrides?: unknown }).templateProductPlanOverrides,
        )
      : {};
  const { overrides: templatePricingOverrides, planDefaults: templatePlanPricing } =
    splitTemplatePricingStorage(s != null ? (s as { templatePricing?: unknown }).templatePricing : undefined);

  return (
    <div className="space-y-10">
      {canEditGlobalLandingDefaults && !tenant ? (
        <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-950">
          <p className="font-medium">Platform view — tenant settings hidden</p>
          <p className="mt-1 text-amber-900/90">
            Pick a tenant from the sidebar dropdown to edit branding, domains, and tracking. Platform
            homepage settings below work without selecting a tenant.
          </p>
        </div>
      ) : null}

      {tenant ? (
        <section>
          <h1 className="text-2xl font-bold text-neutral-900">Tenant branding</h1>
          <p className="mt-1 max-w-2xl text-neutral-600">
            Your display name and accent color personalize the admin workspace. Upload a store
            logo and choose header or footer placement on published landing pages — for all
            templates or per template.
          </p>
          <div className="mt-6 max-w-3xl">
            <TenantBrandingForm
              tenantId={tenant.id}
              slug={tenant.slug}
              tenantName={tenant.name}
              initialBranding={branding}
            />
          </div>
        </section>
      ) : null}

      {tenant ? (
        <section>
          <h2 className="text-2xl font-bold text-neutral-900">Custom domains</h2>
          <p className="mt-1 max-w-2xl text-neutral-600">
            Run your published landing pages on your own domain (e.g.{" "}
            <span className="font-mono text-sm">yourbrand.com</span>). Open the setup guide for
            step-by-step DNS, hosting, and verification instructions, then connect your hostname
            below.
          </p>
          <div className="mt-6 max-w-3xl">
            <TenantDomainsPanel
              tenantId={tenant.id}
              tenantSlug={tenant.slug}
              compact
              cnameTarget={getStorefrontCnameTarget()}
              guidelineVariant="tenant"
            />
          </div>
        </section>
      ) : null}

      {tenant ? (
        <section>
          <h2 className="sr-only">Tracking settings</h2>
          <TenantMetaPixelForm tenantId={tenant.id} slug={tenant.slug} initial={tenantTracking} />
        </section>
      ) : null}

      <section>
        <h2 className="text-2xl font-bold text-neutral-900">Landing page defaults</h2>
        {canEditGlobalLandingDefaults ? (
          <>
            <p className="mt-1 text-neutral-600">
              Platform-wide hero, contact numbers, delivery charge, and trust badges used as
              defaults on public pages (super admin only).
            </p>
            <div className="mt-8">
              {initial ? <SettingsForm initial={initial} /> : null}
            </div>
          </>
        ) : (
          <p className="mt-2 text-sm text-neutral-600">
            Global landing defaults are managed by Sniporder. Use{" "}
            <span className="font-medium text-neutral-800">Tenant branding</span> for your store
            logo placement, and the landing page editor for page-specific content.
          </p>
        )}
      </section>

      {canEditGlobalLandingDefaults ? (
        <section>
          <h2 className="text-2xl font-bold text-neutral-900">Public homepage — inline editor</h2>
          <p className="mt-1 max-w-2xl text-neutral-600">
            Sniporder মার্কেটিং হোমপেজ (
            <code className="rounded bg-neutral-100 px-1">/</code>) এর টেক্সট ইনলাইন এডিট করুন।
            পেজটি হুবহু খুলে টেক্সটে ক্লিক করে বদলান; সেভ করলে লাইভ সাইটে reflect হবে।
          </p>
          <div className="mt-6">
            <Link
              href="/admin/homepage-editor"
              className="inline-flex items-center rounded-lg bg-emerald-700 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-800"
            >
              হোমপেজ খুলে এডিট করুন
            </Link>
          </div>
        </section>
      ) : null}

      {canEditGlobalLandingDefaults && s ? (
        <section>
          <h2 className="text-2xl font-bold text-neutral-900">Public homepage — featured storefront</h2>
          <p className="mt-1 max-w-2xl text-neutral-600">
            Controls the tenant demo linked from the Sniporder marketing site (<code className="rounded bg-neutral-100 px-1">/</code>
            and <code className="rounded bg-neutral-100 px-1">/v0-landing</code>). Pick a published landing to showcase its template
            and theme.
          </p>
          <div className="mt-8">
            <ShowcaseFeaturedStorefrontForm
              initialTenantSlug={s.showcaseTenantSlug}
              initialLandingSlug={s.showcaseLandingSlug}
              initialMarketing={parseShowcaseMarketing(s.showcaseMarketing)}
            />
          </div>
        </section>
      ) : null}

      {canEditGlobalLandingDefaults ? (
        <section>
          <h2 className="text-2xl font-bold text-neutral-900">Public homepage — live previews gallery</h2>
          <p className="mt-1 max-w-2xl text-neutral-600">
            Homepage carousel এখন প্রতিটি টেমপ্লেটের{" "}
            <Link href="/templates" className="font-medium text-emerald-800 underline-offset-2 hover:underline">
              /templates → প্ল্যান ও মূল্য
            </Link>{" "}
            পেজ থেকে কন্ট্রোল হয়। সেখানে &quot;হোমপেজ ক্যারোসেলে দেখাও&quot; চেকবক্স টগল করুন।
          </p>
        </section>
      ) : null}

      {canEditGlobalLandingDefaults ? (
        <section>
          <h2 className="text-2xl font-bold text-neutral-900">Theme payment methods</h2>
          <p className="mt-1 max-w-2xl text-neutral-600">
            Unlock/renew checkout-এ bKash ও Nagad কার্ড দেখানো বা লুকানো, এবং সেন্ড-মানি নম্বর
            এডিট/অ্যাড/রিমুভ করুন (super admin only).
          </p>
          <div className="mt-8">
            <ThemePaymentSettingsForm />
          </div>
        </section>
      ) : null}

      {canEditGlobalLandingDefaults && s ? (
        <section>
          <h2 className="text-2xl font-bold text-neutral-900">Template pricing</h2>
          <p className="mt-1 max-w-2xl text-neutral-600">
            Set a price for each landing-page template. Prices appear on the public template catalog
            (<code className="rounded bg-neutral-100 px-1">/templates</code>) where visitors browse
            every theme as a live preview (super admin only).
          </p>
          <div className="mt-8">
            <TemplatePricingForm
              templates={ALL_TEMPLATES.map((t) => ({
                id: t.id,
                name: t.name,
                productPlan:
                  resolveCatalogTemplatePlan(t, templatePlanOverrides) ?? getTemplateProductPlan(t),
                category: t.category,
              }))}
              initialPlanPricing={templatePlanPricing}
              initialOverrides={templatePricingOverrides}
            />
          </div>
        </section>
      ) : null}
    </div>
  );
}
