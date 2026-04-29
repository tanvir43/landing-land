import { getOrCreateSiteSettings } from "@/lib/settings";
import { decimalToNumber } from "@/lib/types";
import { prisma } from "@/lib/prisma";
import { getTenantScopeOrRedirect } from "@/lib/admin-scope";
import { SettingsForm } from "@/components/admin/SettingsForm";
import { TenantBrandingForm } from "@/components/admin/TenantBrandingForm";

export const metadata = {
  title: "Settings | Sniporder Admin",
};

type Branding = { displayName?: string; accentColor?: string; logoUrl?: string };

function parseBranding(v: unknown): Branding {
  if (v && typeof v === "object" && !Array.isArray(v)) return v as Branding;
  return {};
}

export default async function AdminSettingsPage() {
  const { tenantId } = await getTenantScopeOrRedirect();

  const [s, tenant] = await Promise.all([
    getOrCreateSiteSettings(),
    prisma.tenant.findUnique({
      where: { id: tenantId },
      select: { id: true, name: true, slug: true, branding: true },
    }),
  ]);

  const initial = {
    heroTitle: s.heroTitle,
    heroSubtitle: s.heroSubtitle,
    heroCtaText: s.heroCtaText,
    heroBannerUrl: s.heroBannerUrl,
    whatsappNumber: s.whatsappNumber,
    phoneNumber: s.phoneNumber,
    deliveryChargeDefault: decimalToNumber(s.deliveryChargeDefault),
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
  };

  const branding = tenant ? parseBranding(tenant.branding) : {};

  return (
    <div className="space-y-10">
      {tenant ? (
        <section>
          <h1 className="text-2xl font-bold text-neutral-900">Tenant branding</h1>
          <p className="mt-1 text-neutral-600">
            Personalize the admin chrome for your workspace. These values appear in the
            sidebar and headers.
          </p>
          <div className="mt-6 max-w-2xl">
            <TenantBrandingForm
              tenantId={tenant.id}
              slug={tenant.slug}
              initial={{
                displayName: branding.displayName ?? tenant.name,
                accentColor: branding.accentColor ?? "",
                logoUrl: branding.logoUrl ?? "",
              }}
            />
          </div>
        </section>
      ) : null}

      <section>
        <h2 className="text-2xl font-bold text-neutral-900">Landing page settings</h2>
        <p className="mt-1 text-neutral-600">
          Hero content, contact numbers, delivery charge, and trust badges shown on the public page.
        </p>
        <div className="mt-8">
          <SettingsForm initial={initial} />
        </div>
      </section>
    </div>
  );
}
