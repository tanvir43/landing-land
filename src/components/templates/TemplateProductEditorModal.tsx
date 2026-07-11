"use client";

import { useEffect, useState } from "react";
import { Plus, Trash2, X } from "lucide-react";

import { ImageUploadZone } from "@/components/admin/ImageUploadZone";
import type { LandingProduct } from "@/components/landing/types";
import {
  productEffectivePrice,
  productHasComparePrice,
} from "@/components/landing-builder/LandingProductPrice";
import { formatBdtPrice } from "@/lib/template-pricing";
import { syncDefaultVariantPrice } from "@/lib/landing-product-deal-copy";

type ApiProduct = LandingProduct & { isActive?: boolean; stock?: number };

const CUSTOM_PRODUCT = "__custom__";

type Props = {
  product: LandingProduct;
  uploadScopedTenantId: string | null;
  onChange: (next: LandingProduct) => void;
  onClose: () => void;
};

/**
 * Product setup panel for the template preview editor. Changes apply live to
 * checkout, sticky bars, hero deal panels, offer-compare, and featured pack
 * price blocks on the canvas.
 */
export function TemplateProductEditorModal({
  product,
  uploadScopedTenantId,
  onChange,
  onClose,
}: Props) {
  const [variants, setVariants] = useState(product.variants);
  const [catalog, setCatalog] = useState<ApiProduct[]>([]);
  const [catalogLoading, setCatalogLoading] = useState(true);
  const [selectedId, setSelectedId] = useState(
    product.id.startsWith("preview-") ? CUSTOM_PRODUCT : product.id,
  );

  useEffect(() => {
    let cancelled = false;
    setCatalogLoading(true);
    const qs = uploadScopedTenantId
      ? `?scopedTenantId=${encodeURIComponent(uploadScopedTenantId)}`
      : "";
    fetch(`/api/products${qs}`, { credentials: "include" })
      .then((r) => (r.ok ? r.json() : []))
      .then((rows: ApiProduct[]) => {
        if (!cancelled) setCatalog(Array.isArray(rows) ? rows : []);
      })
      .catch(() => {
        if (!cancelled) setCatalog([]);
      })
      .finally(() => {
        if (!cancelled) setCatalogLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [uploadScopedTenantId]);

  function patch<K extends keyof LandingProduct>(key: K, value: LandingProduct[K]) {
    let next = { ...product, [key]: value };
    if (key === "price" || key === "discountPrice") {
      next = syncDefaultVariantPrice(next);
      setVariants(next.variants);
    }
    onChange(next);
  }

  function syncVariants(next: LandingProduct["variants"]) {
    setVariants(next);
    patch("variants", next);
  }

  function applyCatalogProduct(p: ApiProduct) {
    onChange({
      id: p.id,
      name: p.name,
      nameEn: p.nameEn,
      description: p.description,
      images: p.images?.length ? p.images : product.images,
      price: p.price,
      discountPrice: p.discountPrice,
      variants: p.variants ?? [],
      category: p.category,
      displayOrder: p.displayOrder ?? 0,
    });
    setVariants(p.variants ?? []);
  }

  function onProductSelect(nextId: string) {
    setSelectedId(nextId);
    if (nextId === CUSTOM_PRODUCT) return;
    const picked = catalog.find((p) => p.id === nextId);
    if (picked) applyCatalogProduct(picked);
  }

  const effective = productEffectivePrice(product);
  const hasCompare = productHasComparePrice(product);
  const savings = hasCompare ? product.price - (product.discountPrice ?? product.price) : 0;

  return (
    <div
      className="fixed inset-0 z-[70] flex items-end justify-center bg-neutral-900/50 p-0 sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Product setup"
      onClick={onClose}
    >
      <div
        className="flex max-h-[92vh] w-full max-w-lg flex-col overflow-hidden rounded-t-2xl bg-white shadow-xl sm:rounded-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3 border-b border-neutral-200 px-5 py-4">
          <div>
            <h2 className="text-base font-semibold text-neutral-900">পণ্য সেটআপ</h2>
            <p className="mt-0.5 text-xs text-neutral-500">
              Checkout, sticky bar ও যেখানে দাম দেখায় সেখানে লাইভ আপডেট হবে।
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close product editor"
            className="rounded-md p-1 text-neutral-500 hover:bg-neutral-100"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="min-h-0 flex-1 space-y-4 overflow-y-auto px-5 py-4">
          <div>
            <label className="mb-1 block text-xs font-semibold text-neutral-700">
              পণ্য বেছে নিন
            </label>
            <select
              className="w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm"
              value={selectedId}
              onChange={(e) => onProductSelect(e.target.value)}
              disabled={catalogLoading}
            >
              <option value={CUSTOM_PRODUCT}>
                {product.id.startsWith("preview-")
                  ? "নতুন / ডেমো পণ্য (নিচে এডিট করুন)"
                  : "বর্তমান পণ্য (এডিট চালিয়ে যান)"}
              </option>
              {catalog.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                  {p.nameEn && p.name !== p.nameEn ? ` · ${p.nameEn}` : ""}
                </option>
              ))}
            </select>
            {catalogLoading ? (
              <p className="mt-1 text-[11px] text-neutral-400">পণ্যের তালিকা লোড হচ্ছে…</p>
            ) : catalog.length === 0 ? (
              <p className="mt-1 text-[11px] text-neutral-500">
                কোনো সেভ করা পণ্য নেই — নিচে নতুন পণ্য সেটআপ করুন।
              </p>
            ) : null}
          </div>

          <div className="rounded-xl border border-emerald-200 bg-emerald-50/80 px-4 py-3">
            <p className="text-[10px] font-semibold uppercase tracking-wide text-emerald-800">
              দাম প্রিভিউ (পেজে যেভাবে দেখাবে)
            </p>
            <div className="mt-2 flex flex-wrap items-baseline gap-x-3 gap-y-1">
              <span className="text-lg font-bold tabular-nums text-neutral-900">
                {formatBdtPrice(effective)}
              </span>
              {hasCompare ? (
                <>
                  <span className="text-sm tabular-nums text-neutral-400 line-through">
                    {formatBdtPrice(product.price)}
                  </span>
                  <span className="text-xs font-medium text-emerald-700">
                    {formatBdtPrice(savings)} সাশ্রয়
                  </span>
                </>
              ) : (
                <span className="text-xs text-neutral-500">কোনো compare মূল্য নেই</span>
              )}
            </div>
          </div>

          <div>
            <span className="mb-1 block text-xs font-semibold text-neutral-700">Product photo</span>
            <ImageUploadZone
              context="page"
              scopedTenantId={uploadScopedTenantId}
              previewUrl={product.images[0] ?? null}
              chooseLabel={product.images[0] ? "Replace photo" : "Upload photo"}
              onUploaded={(r) => patch("images", [r.url, ...product.images.slice(1)])}
              onRemoveImage={() => patch("images", product.images.slice(1))}
              deletePreviousAfterReplace={false}
            />
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-neutral-700">নাম (বাংলা)</label>
              <input
                className="w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm"
                value={product.name}
                onChange={(e) => patch("name", e.target.value)}
                placeholder="আপনার পণ্যের নাম"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-neutral-700">Name (English)</label>
              <input
                className="w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm"
                value={product.nameEn}
                onChange={(e) => patch("nameEn", e.target.value)}
                placeholder="Product name"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-neutral-700">বিবরণ</label>
            <textarea
              rows={3}
              className="w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm"
              value={product.description}
              onChange={(e) => patch("description", e.target.value)}
              placeholder="Short product description"
            />
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-neutral-700">
                মূল্য / compare (৳)
              </label>
              <input
                type="number"
                min={0}
                step={1}
                className="w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm"
                value={product.price || ""}
                onChange={(e) => patch("price", Number(e.target.value) || 0)}
                placeholder="Original price"
              />
              <p className="mt-1 text-[10px] text-neutral-500">আগের দাম — compare এ strikethrough</p>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-neutral-700">
                বিক্রয় মূল্য (৳)
              </label>
              <input
                type="number"
                min={0}
                step={1}
                className="w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm"
                value={product.discountPrice ?? ""}
                onChange={(e) => {
                  const v = e.target.value.trim();
                  patch("discountPrice", v ? Number(v) : null);
                }}
                placeholder="Offer price"
              />
              <p className="mt-1 text-[10px] text-neutral-500">খালি রাখলে শুধু মূল্য দেখাবে</p>
            </div>
          </div>

          <div>
            <div className="mb-2 flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-neutral-700">ভ্যারিয়েন্ট / প্যাক</span>
              <button
                type="button"
                className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 hover:underline"
                onClick={() =>
                  syncVariants([
                    ...variants,
                    {
                      label: localeVariantLabel(variants.length),
                      price: product.discountPrice ?? product.price,
                    },
                  ])
                }
              >
                <Plus className="h-3.5 w-3.5" />
                Add option
              </button>
            </div>
            {variants.length === 0 ? (
              <p className="text-xs text-neutral-500">No variants — checkout uses base / offer price.</p>
            ) : (
              <div className="space-y-2">
                {variants.map((v, i) => (
                  <div key={i} className="flex gap-2">
                    <input
                      className="min-w-0 flex-1 rounded-lg border border-neutral-300 px-2 py-1.5 text-sm"
                      placeholder="Label"
                      value={v.label}
                      onChange={(e) => {
                        const next = [...variants];
                        next[i] = { ...next[i], label: e.target.value };
                        syncVariants(next);
                      }}
                    />
                    <input
                      type="number"
                      min={0}
                      className="w-24 rounded-lg border border-neutral-300 px-2 py-1.5 text-sm"
                      placeholder="৳"
                      value={v.price || ""}
                      onChange={(e) => {
                        const next = [...variants];
                        next[i] = { ...next[i], price: Number(e.target.value) || 0 };
                        syncVariants(next);
                      }}
                    />
                    <button
                      type="button"
                      aria-label="Remove variant"
                      className="rounded-lg border border-neutral-200 p-2 text-neutral-500 hover:bg-red-50 hover:text-red-600"
                      onClick={() => syncVariants(variants.filter((_, j) => j !== i))}
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="border-t border-neutral-200 bg-neutral-50 px-5 py-3">
          <button
            type="button"
            onClick={onClose}
            className="w-full rounded-lg bg-emerald-700 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-800"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
}

function localeVariantLabel(index: number): string {
  const labels = ["১টি", "২টি", "৩টি"];
  return labels[index] ?? `Option ${index + 1}`;
}
