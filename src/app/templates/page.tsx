import type { Metadata } from "next";
import Link from "next/link";
import { BarChart3 } from "lucide-react";
import { getServerSession } from "next-auth";

import { ALL_TEMPLATES, getTemplateProductPlan } from "@/lib/landing-templates";
import { authOptions } from "@/lib/auth-options";
import { prisma } from "@/lib/prisma";
import { readActiveTenantCookie } from "@/lib/active-tenant";
import { AdminSidebar } from "@/components/admin/AdminSidebar";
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
import { TemplatePreviewUserMenu } from "@/components/templates/TemplatePreviewUserMenu";
import { templateHasFullInlineEditor } from "@/lib/template-inline-editor";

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
  const [settings, session] = await Promise.all([
    getOrCreateSiteSettings(),
    getServerSession(authOptions),
  ]);
  const isSuperAdmin = session?.user?.role === "super_admin";
  const pricingRaw = (settings as { templatePricing?: unknown }).templatePricing;
  const { overrides: pricingOverrides, planDefaults } = splitTemplatePricingStorage(pricingRaw);
  const planOverrides = parseTemplateProductPlanOverrides(
    (settings as { templateProductPlanOverrides?: unknown }).templateProductPlanOverrides,
  );

  const items: CatalogItem[] = ALL_TEMPLATES.map((t) => {
    const plan = resolveCatalogTemplatePlan(t, planOverrides);
    const priceEntry = resolveTemplateCatalogPrice(t.id, plan, pricingOverrides, planDefaults);
    return {
      id: t.id,
      name: t.name,
      description: t.description,
      plan,
      defaultPlan: getTemplateProductPlan(t),
      previewHref: `/templates/${encodeURIComponent(t.id)}/preview`,
      catalogHref: isSuperAdmin
        ? `/admin/templates/${encodeURIComponent(t.id)}/pricing`
        : undefined,
      price: priceEntry?.price ?? null,
      compareAtPrice: priceEntry?.compareAtPrice ?? null,
      ...(isSuperAdmin
        ? { hasFullInlineEditor: templateHasFullInlineEditor(t.id) }
        : {}),
    };
  });

  const content = (
    <div className="min-h-screen bg-white font-bengali text-neutral-900">
      <header className="sticky top-0 z-40 border-b border-neutral-200/80 bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3.5 sm:px-6">
          <Link href="/" className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-md bg-[#059669] text-white shadow-sm">
              <BarChart3 className="h-5 w-5" strokeWidth={2.25} />
            </span>
            <span className="text-xl font-bold tracking-tight text-neutral-900">Sniporder</span>
          </Link>
          <TemplatePreviewUserMenu callbackUrl="/templates" />
        </div>
      </header>

      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-sm font-semibold uppercase tracking-widest text-[#059669]">
            সব টেমপ্লেট
          </p>
          <h1 className="mt-3 text-3xl font-bold text-neutral-900 sm:text-4xl">
            লাইভ প্রিভিউ ও মূল্যসহ আমাদের সব থিম
          </h1>
          <p className="mt-4 text-base leading-relaxed text-neutral-600">
            প্রতিটি টেমপ্লেটের লাইভ প্রিভিউ ও মূল্য দেখুন। যেকোনো থিমে ক্লিক করে পুরো পেজটি নতুন ট্যাবে
            খুলে দেখুন।
          </p>
        </div>

        <div className="mt-12">
          <TemplateCatalog items={items} showInlineEditorFlags={isSuperAdmin} />
        </div>
      </section>
    </div>
  );

  if (!isSuperAdmin) return content;

  const activeTenantId = readActiveTenantCookie();
  const [currentTenant, allTenants] = await Promise.all([
    activeTenantId
      ? prisma.tenant.findUnique({ where: { id: activeTenantId } })
      : Promise.resolve(null),
    prisma.tenant.findMany({
      where: { isActive: true },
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
    <div className="flex min-h-screen bg-neutral-100">
      <AdminSidebar
        brand={brand}
        role="super_admin"
        activeTenantId={activeTenantId}
        tenantsForPicker={allTenants}
      />
      <main className="min-w-0 flex-1 overflow-auto">{content}</main>
    </div>
  );
}
