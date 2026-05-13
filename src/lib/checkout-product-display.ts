import type { LandingProduct } from "@/components/landing/types";

/**
 * When the checkout block overrides the catalog thumbnail, prepend that URL
 * to `images` so inline checkout, drawer cart, and order snapshots stay consistent.
 */
export function mergeCheckoutProductThumbnail(
  product: LandingProduct,
  checkoutProductImageUrl?: string | null,
): LandingProduct {
  const t = typeof checkoutProductImageUrl === "string" ? checkoutProductImageUrl.trim() : "";
  if (!t) return product;
  const rest = product.images.filter((u) => u !== t);
  return { ...product, images: [t, ...rest] };
}
