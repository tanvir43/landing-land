import Link from "next/link";
import type { LandingSettings } from "@/components/landing/types";
import { prisma } from "@/lib/prisma";
import { getTenantScopeOrRedirect } from "@/lib/admin-scope";
import { serializeProduct, serializeSettings } from "@/lib/serialize";
import { getOrCreateSiteSettings } from "@/lib/settings";
import { NewLandingPageForm } from "@/components/admin/NewLandingPageForm";

export const metadata = {
  title: "New landing page | Sniporder Admin",
};

export default async function NewLandingPagePage({
  searchParams,
}: {
  searchParams: { template?: string };
}) {
  const { tenantId } = await getTenantScopeOrRedirect();
  const initialTemplateId = searchParams.template?.trim() || undefined;

  const [products, settingsRow] = await Promise.all([
    prisma.product.findMany({
      where: { tenantId },
      orderBy: [{ displayOrder: "asc" }, { createdAt: "desc" }],
    }),
    getOrCreateSiteSettings(),
  ]);
  const productsJson = products.map(serializeProduct);
  const settingsJson = serializeSettings(settingsRow) as LandingSettings;

  return (
    <div>
      <Link href="/admin/landing-pages" className="text-sm font-medium text-emerald-700 hover:underline">
        ← Landing pages
      </Link>
      <h1 className="mt-4 text-2xl font-bold text-neutral-900">New landing page</h1>
      <p className="mt-1 text-neutral-600">
        Pick a theme, then give the page a title, URL slug, and primary product.
      </p>
      <div className="mt-8">
        <NewLandingPageForm
          products={productsJson}
          settings={settingsJson}
          initialTemplateId={initialTemplateId}
        />
      </div>
    </div>
  );
}
