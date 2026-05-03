import Link from "next/link";
import { getTenantScopeOrRedirect } from "@/lib/admin-scope";
import { tenantMayDelete } from "@/lib/api-helpers";
import { ProductForm } from "@/components/admin/ProductForm";

export const metadata = {
  title: "New product | Sniporder Admin",
};

export default async function NewProductPage() {
  const { role, tenantId } = await getTenantScopeOrRedirect();
  const canPurge = tenantMayDelete(role);
  return (
    <div>
      <Link href="/admin/products" className="text-sm font-medium text-emerald-700 hover:underline">
        ← Products
      </Link>
      <h1 className="mt-4 text-2xl font-bold text-neutral-900">New product</h1>
      <p className="mt-1 text-neutral-600">Add a product to the marketing landing page.</p>
      <div className="mt-8">
        <ProductForm
          uploadScopedTenantId={tenantId}
          canDeleteProduct={canPurge}
          canPurgeTenantImages={canPurge}
        />
      </div>
    </div>
  );
}
