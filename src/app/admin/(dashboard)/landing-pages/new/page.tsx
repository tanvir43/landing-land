import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { getTenantScopeOrRedirect } from "@/lib/admin-scope";
import { serializeProduct } from "@/lib/serialize";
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

  const products = await prisma.product.findMany({
    where: { tenantId },
    orderBy: [{ displayOrder: "asc" }, { createdAt: "desc" }],
  });
  const productsJson = products.map(serializeProduct);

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
        <NewLandingPageForm products={productsJson} initialTemplateId={initialTemplateId} />
      </div>
    </div>
  );
}
