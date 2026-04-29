import Link from "next/link";
import Image from "next/image";
import { prisma } from "@/lib/prisma";
import { decimalToNumber } from "@/lib/types";
import { getTenantScopeOrRedirect } from "@/lib/admin-scope";
import { ProductActiveToggle } from "@/components/admin/ProductActiveToggle";

export const metadata = {
  title: "Products | Sniporder Admin",
};

export default async function AdminProductsPage() {
  const { tenantId } = await getTenantScopeOrRedirect();

  const products = await prisma.product.findMany({
    where: { tenantId },
    orderBy: [{ displayOrder: "asc" }, { createdAt: "desc" }],
  });

  return (
    <div>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-neutral-900">Products</h1>
          <p className="mt-1 text-neutral-600">Manage what appears on the public landing page.</p>
        </div>
        <Link
          href="/admin/products/new"
          className="inline-flex items-center justify-center rounded-lg bg-emerald-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-800"
        >
          Add product
        </Link>
      </div>

      <div className="mt-8 overflow-hidden rounded-xl border border-neutral-200 bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead className="border-b border-neutral-200 bg-neutral-50 text-neutral-600">
              <tr>
                <th className="px-4 py-3 font-medium">Image</th>
                <th className="px-4 py-3 font-medium">Name</th>
                <th className="px-4 py-3 font-medium">Price</th>
                <th className="px-4 py-3 font-medium">Order</th>
                <th className="px-4 py-3 font-medium">Active</th>
                <th className="px-4 py-3 font-medium">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {products.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-12 text-center text-neutral-500">
                    No products yet.{" "}
                    <Link href="/admin/products/new" className="font-medium text-emerald-700 underline">
                      Add your first product
                    </Link>
                  </td>
                </tr>
              ) : (
                products.map((p) => {
                  const img = p.images[0];
                  const price = decimalToNumber(p.price);
                  const disc = p.discountPrice != null ? decimalToNumber(p.discountPrice) : null;
                  return (
                    <tr key={p.id} className="hover:bg-neutral-50/80">
                      <td className="px-4 py-2">
                        <div className="relative h-14 w-14 overflow-hidden rounded-lg bg-neutral-100">
                          {img ? (
                            <Image
                              src={img}
                              alt=""
                              fill
                              className="object-cover"
                              sizes="56px"
                            />
                          ) : (
                            <span className="flex h-full items-center justify-center text-xs text-neutral-400">
                              —
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="px-4 py-2">
                        <p className="font-medium text-neutral-900">{p.name}</p>
                        <p className="text-xs text-neutral-500">{p.nameEn}</p>
                      </td>
                      <td className="px-4 py-2">
                        {disc != null && disc > 0 ? (
                          <span>
                            <span className="font-semibold text-emerald-800">{disc} ৳</span>
                            <span className="ml-1 text-xs text-neutral-400 line-through">
                              {price} ৳
                            </span>
                          </span>
                        ) : (
                          <span className="font-semibold">{price} ৳</span>
                        )}
                      </td>
                      <td className="px-4 py-2">
                        <span className="text-neutral-700">{p.displayOrder}</span>
                      </td>
                      <td className="px-4 py-2">
                        <ProductActiveToggle
                          productId={p.id}
                          isActive={p.isActive}
                          payload={{
                            name: p.name,
                            nameEn: p.nameEn,
                            description: p.description,
                            images: [...p.images],
                            price: decimalToNumber(p.price),
                            discountPrice:
                              p.discountPrice != null ? decimalToNumber(p.discountPrice) : null,
                            variants: p.variants,
                            category: p.category,
                            displayOrder: p.displayOrder,
                            stock: p.stock,
                          }}
                        />
                      </td>
                      <td className="px-4 py-2">
                        <Link
                          href={`/admin/products/${p.id}/edit`}
                          className="font-medium text-emerald-700 hover:underline"
                        >
                          Edit
                        </Link>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
