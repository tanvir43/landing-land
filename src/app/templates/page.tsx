import type { Metadata } from "next";
import { getServerSession } from "next-auth";

import { authOptions } from "@/lib/auth-options";
import { prisma } from "@/lib/prisma";
import { readActiveTenantCookie } from "@/lib/active-tenant";
import { AdminSidebarTray } from "@/components/admin/AdminSidebarTray";
import { MarketingHeader } from "@/components/marketing/MarketingHeader";
import { TemplateCatalog } from "@/components/templates/TemplateCatalog";
import { TemplatePreviewUserMenu } from "@/components/templates/TemplatePreviewUserMenu";
import { getPublicTemplateCatalogItems } from "@/lib/public-template-catalog";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "টেমপ্লেট ও মূল্য | Sniporder",
  description:
    "Sniporder-এর সব ল্যান্ডিং পেজ টেমপ্লেট লাইভ প্রিভিউ ও মূল্যসহ দেখুন। আপনার পণ্যের জন্য সঠিক থিমটি বেছে নিন।",
};

type Branding = { displayName?: string; accentColor?: string };

function parseBranding(v: unknown): Branding {
  if (v && typeof v === "object" && !Array.isArray(v)) return v as Branding;
  return {};
}

export default async function TemplatesPage() {
  const session = await getServerSession(authOptions);
  const role = session?.user?.role;
  const isSuperAdmin = role === "super_admin";
  const isTenantAdmin = role === "tenant_admin" || role === "tenant_super_admin";
  const showAdminTray = isSuperAdmin || isTenantAdmin;
  const items = await getPublicTemplateCatalogItems({ isSuperAdmin });

  const marketingContent = (
    <div className="so-marketing-page">
      <MarketingHeader>
        <TemplatePreviewUserMenu callbackUrl="/templates" />
      </MarketingHeader>

      <section className="so-marketing-container so-section-spacing">
        <div className="so-section-header">
          <p className="so-section-eyebrow">সব টেমপ্লেট</p>
          <h1 className="so-section-title mt-3 sm:text-4xl">
            লাইভ প্রিভিউ ও মূল্যসহ আমাদের সব থিম
          </h1>
          <p className="so-section-desc">
            প্রতিটি টেমপ্লেটের লাইভ প্রিভিউ ও মূল্য দেখুন। যেকোনো থিমে ক্লিক করে পুরো পেজটি নতুন ট্যাবে
            খুলে দেখুন।
          </p>
        </div>

        <div className="mt-14 lg:mt-16">
          <TemplateCatalog items={items} showInlineEditorFlags={isSuperAdmin} />
        </div>
      </section>
    </div>
  );

  if (!showAdminTray || !role) return marketingContent;

  if (isSuperAdmin) {
    const activeTenantId = readActiveTenantCookie();
    const [currentTenant, allTenants] = await Promise.all([
      activeTenantId
        ? prisma.tenant.findUnique({ where: { id: activeTenantId } })
        : Promise.resolve(null),
      prisma.tenant.findMany({
        where: { isActive: true, deletedAt: null },
        orderBy: { name: "asc" },
        select: { id: true, name: true, slug: true },
      }),
    ]);

    const branding = currentTenant ? parseBranding(currentTenant.branding) : {};
    const brand = {
      displayName: branding.displayName || currentTenant?.name || "Sniporder",
      accentColor: branding.accentColor ?? null,
    };

    return (
      <AdminSidebarTray
        brand={brand}
        role={role}
        activeTenantId={activeTenantId}
        tenantsForPicker={allTenants}
      >
        {marketingContent}
      </AdminSidebarTray>
    );
  }

  const tenantId = session.user.tenantId;
  const currentTenant = tenantId
    ? await prisma.tenant.findUnique({ where: { id: tenantId } })
    : null;
  const branding = currentTenant ? parseBranding(currentTenant.branding) : {};
  const brand = {
    displayName: branding.displayName || currentTenant?.name || "Admin",
    accentColor: branding.accentColor ?? null,
  };

  return (
    <AdminSidebarTray brand={brand} role={role} activeTenantId={null}>
      {marketingContent}
    </AdminSidebarTray>
  );
}
