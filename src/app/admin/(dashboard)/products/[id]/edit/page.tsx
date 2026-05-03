import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { decimalToNumber, parseVariants } from "@/lib/types";
import { getTenantScopeOrRedirect } from "@/lib/admin-scope";
import { tenantMayDelete } from "@/lib/api-helpers";
import { ProductForm } from "@/components/admin/ProductForm";

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props) {
  const { id } = await params;
  const p = await prisma.product.findUnique({ where: { id } });
  return { title: p ? `Edit ${p.nameEn} | Sniporder` : "Edit product" };
}

export default async function EditProductPage({ params }: Props) {
  const { tenantId, role } = await getTenantScopeOrRedirect();
  const canPurge = tenantMayDelete(role);
  const { id } = await params;

  const p = await prisma.product.findFirst({ where: { id, tenantId } });
  if (!p) notFound();

  const initial = {
    id: p.id,
    name: p.name,
    nameEn: p.nameEn,
    description: p.description,
    images: [...p.images],
    price: decimalToNumber(p.price),
    discountPrice: p.discountPrice != null ? decimalToNumber(p.discountPrice) : null,
    variants: parseVariants(p.variants),
    category: p.category,
    isActive: p.isActive,
    displayOrder: p.displayOrder,
    stock: p.stock,
  };

  return (
    <div>
      <Link href="/admin/products" className="text-sm font-medium text-emerald-700 hover:underline">
        ← Products
      </Link>
      <h1 className="mt-4 text-2xl font-bold text-neutral-900">Edit product</h1>
      <p className="mt-1 text-neutral-600">{p.nameEn}</p>
      <div className="mt-8">
        <ProductForm
          initial={initial}
          uploadScopedTenantId={tenantId}
          canDeleteProduct={canPurge}
          canPurgeTenantImages={canPurge}
        />
      </div>
    </div>
  );
}
