"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import toast from "react-hot-toast";
import type { ProductVariant } from "@/lib/types";
import { ImageUploadZone } from "@/components/admin/ImageUploadZone";
import { OptimizedImage } from "@/components/landing-builder/OptimizedImage";
import { deleteTenantImageClient } from "@/lib/images/client-delete";

export type ProductFormInitial = {
  id?: string;
  name: string;
  nameEn: string;
  description: string;
  images: string[];
  price: number;
  discountPrice: number | null;
  variants: ProductVariant[];
  category: string;
  isActive: boolean;
  displayOrder: number;
  stock: number;
};

const empty: ProductFormInitial = {
  name: "",
  nameEn: "",
  description: "",
  images: [],
  price: 0,
  discountPrice: null,
  variants: [],
  category: "",
  isActive: true,
  displayOrder: 0,
  stock: 0,
};

export function ProductForm({
  initial,
  uploadScopedTenantId,
  canDeleteProduct = true,
  canPurgeTenantImages = true,
}: {
  initial?: ProductFormInitial;
  /** Active admin tenant (required for super_admin uploads before a product id exists). */
  uploadScopedTenantId?: string;
  /** When false, hide product DELETE (tenant staff without delete permission). */
  canDeleteProduct?: boolean;
  /** When false, skip Cloudinary row deletes when removing/replacing images. */
  canPurgeTenantImages?: boolean;
}) {
  const router = useRouter();
  const isEdit = Boolean(initial?.id);
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState<ProductFormInitial>(initial ?? empty);
  const [imageAssetIds, setImageAssetIds] = useState<(string | undefined)[]>(() =>
    (initial?.images ?? []).map(() => undefined),
  );

  function set<K extends keyof ProductFormInitial>(key: K, value: ProductFormInitial[K]) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  function removeImageAt(index: number) {
    const aid = imageAssetIds[index];
    setForm((f) => ({
      ...f,
      images: f.images.filter((_, j) => j !== index),
    }));
    setImageAssetIds((ids) => ids.filter((_, j) => j !== index));
    if (aid && canPurgeTenantImages) void deleteTenantImageClient(aid);
  }

  function addVariant() {
    setForm((f) => ({
      ...f,
      variants: [...f.variants, { label: "", price: 0 }],
    }));
  }

  function updateVariant(i: number, patch: Partial<ProductVariant>) {
    setForm((f) => ({
      ...f,
      variants: f.variants.map((v, j) => (j === i ? { ...v, ...patch } : v)),
    }));
  }

  function removeVariant(i: number) {
    setForm((f) => ({
      ...f,
      variants: f.variants.filter((_, j) => j !== i),
    }));
  }

  async function handleDelete() {
    if (!isEdit || !initial?.id) return;
    if (!confirm("Delete this product permanently?")) return;
    setLoading(true);
    try {
      const res = await fetch(`/api/products/${initial.id}`, { method: "DELETE" });
      if (!res.ok) throw new Error();
      toast.success("Product deleted");
      router.push("/admin/products");
      router.refresh();
    } catch {
      toast.error("Delete failed");
    } finally {
      setLoading(false);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      const body = {
        ...form,
        variants: form.variants.filter((v) => v.label.trim() !== ""),
      };
      const url = isEdit ? `/api/products/${initial!.id}` : "/api/products";
      const res = await fetch(url, {
        method: isEdit ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed");
      toast.success(isEdit ? "Product updated" : "Product created");
      router.push("/admin/products");
      router.refresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Save failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="mx-auto max-w-3xl space-y-6">
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="mb-1 block text-sm font-medium text-neutral-700">Name (বাংলা)</label>
          <input
            required
            value={form.name}
            onChange={(e) => set("name", e.target.value)}
            className="w-full rounded-lg border border-neutral-300 px-3 py-2"
          />
        </div>
        <div>
          <label className="mb-1 block text-sm font-medium text-neutral-700">Name (English)</label>
          <input
            required
            value={form.nameEn}
            onChange={(e) => set("nameEn", e.target.value)}
            className="w-full rounded-lg border border-neutral-300 px-3 py-2"
          />
        </div>
      </div>

      <div>
        <label className="mb-1 block text-sm font-medium text-neutral-700">Description</label>
        <textarea
          rows={4}
          value={form.description}
          onChange={(e) => set("description", e.target.value)}
          className="w-full rounded-lg border border-neutral-300 px-3 py-2"
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="mb-1 block text-sm font-medium text-neutral-700">Base price (৳)</label>
          <input
            type="number"
            required
            min={0}
            step={0.01}
            value={form.price || ""}
            onChange={(e) => set("price", Number(e.target.value))}
            className="w-full rounded-lg border border-neutral-300 px-3 py-2"
          />
        </div>
        <div>
          <label className="mb-1 block text-sm font-medium text-neutral-700">
            Sale price (৳, optional)
          </label>
          <input
            type="number"
            min={0}
            step={0.01}
            value={form.discountPrice ?? ""}
            onChange={(e) =>
              set(
                "discountPrice",
                e.target.value === "" ? null : Number(e.target.value),
              )
            }
            className="w-full rounded-lg border border-neutral-300 px-3 py-2"
          />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div>
          <label className="mb-1 block text-sm font-medium text-neutral-700">Category</label>
          <input
            value={form.category}
            onChange={(e) => set("category", e.target.value)}
            className="w-full rounded-lg border border-neutral-300 px-3 py-2"
            placeholder="e.g. Dry Fish"
          />
        </div>
        <div>
          <label className="mb-1 block text-sm font-medium text-neutral-700">Display order</label>
          <input
            type="number"
            value={form.displayOrder}
            onChange={(e) => set("displayOrder", Number(e.target.value))}
            className="w-full rounded-lg border border-neutral-300 px-3 py-2"
          />
        </div>
        <div>
          <label className="mb-1 block text-sm font-medium text-neutral-700">Stock</label>
          <input
            type="number"
            min={0}
            value={form.stock}
            onChange={(e) => set("stock", Number(e.target.value))}
            className="w-full rounded-lg border border-neutral-300 px-3 py-2"
          />
        </div>
      </div>

      <label className="flex items-center gap-2 text-sm">
        <input
          type="checkbox"
          checked={form.isActive}
          onChange={(e) => set("isActive", e.target.checked)}
        />
        Show on landing page
      </label>

      <div>
        <div className="mb-2 flex items-center justify-between">
          <label className="text-sm font-medium text-neutral-700">Variants (optional)</label>
          <button
            type="button"
            onClick={addVariant}
            className="text-sm font-medium text-emerald-700 hover:underline"
          >
            + Add variant
          </button>
        </div>
        <div className="space-y-2">
          {form.variants.map((v, i) => (
            <div key={i} className="flex gap-2">
              <input
                placeholder="Label e.g. 500g"
                value={v.label}
                onChange={(e) => updateVariant(i, { label: e.target.value })}
                className="flex-1 rounded-lg border border-neutral-300 px-3 py-2"
              />
              <input
                type="number"
                placeholder="Price"
                min={0}
                step={0.01}
                value={v.price || ""}
                onChange={(e) => updateVariant(i, { price: Number(e.target.value) })}
                className="w-32 rounded-lg border border-neutral-300 px-3 py-2"
              />
              <button
                type="button"
                onClick={() => removeVariant(i)}
                className="rounded-lg border border-neutral-300 px-2 text-red-600 hover:bg-red-50"
              >
                ×
              </button>
            </div>
          ))}
        </div>
      </div>

      <div>
        <label className="mb-2 block text-sm font-medium text-neutral-700">Images</label>
        <div className="space-y-4">
          {form.images.length > 0 ? (
            <div className="grid gap-4 sm:grid-cols-2">
              {form.images.map((url, i) => (
                <div
                  key={url + i}
                  className="relative aspect-square w-full max-w-lg overflow-hidden rounded-xl border-2 border-neutral-200 bg-neutral-100 shadow-sm"
                >
                  <OptimizedImage
                    src={url}
                    alt=""
                    fill
                    className="object-contain p-2"
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 512px"
                  />
                  <button
                    type="button"
                    onClick={() => removeImageAt(i)}
                    className="absolute right-2 top-2 rounded-md bg-black/70 px-2 py-1 text-sm font-medium text-white hover:bg-black/85"
                  >
                    Remove
                  </button>
                </div>
              ))}
            </div>
          ) : null}
          <div className="w-full max-w-2xl">
            <ImageUploadZone
              context="product"
              productId={isEdit ? initial!.id : null}
              scopedTenantId={uploadScopedTenantId ?? null}
              deletePreviousAfterReplace={canPurgeTenantImages}
              onUploaded={(r) => {
                setForm((f) => ({ ...f, images: [...f.images, r.url] }));
                setImageAssetIds((ids) => [...ids, r.imageId]);
              }}
              hint="JPEG, PNG, or WebP — stored on Cloudinary."
              chooseLabel="+ Add image"
              className="w-full max-w-lg"
            />
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <button
          type="submit"
          disabled={loading}
          className="rounded-lg bg-emerald-700 px-6 py-2.5 font-semibold text-white hover:bg-emerald-800 disabled:opacity-60"
        >
          {loading ? "Saving…" : isEdit ? "Update product" : "Create product"}
        </button>
        <button
          type="button"
          onClick={() => router.back()}
          className="rounded-lg border border-neutral-300 px-6 py-2.5 font-medium text-neutral-700 hover:bg-neutral-50"
        >
          Cancel
        </button>
        {isEdit && canDeleteProduct ? (
          <button
            type="button"
            disabled={loading}
            onClick={() => void handleDelete()}
            className="ml-auto rounded-lg border border-red-200 px-4 py-2.5 text-sm font-semibold text-red-700 hover:bg-red-50 disabled:opacity-60"
          >
            Delete
          </button>
        ) : null}
      </div>
    </form>
  );
}
