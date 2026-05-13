import type { LandingProduct } from "@/components/landing/types";
import type { CartLine } from "@/components/landing/types";

/** ISO 4217 — use ASCII letters only (avoid invisible Unicode from editors). */
export const META_PIXEL_CURRENCY = "BDT";

function pixelMoney(n: number): number {
  const x = Number(n);
  if (!Number.isFinite(x) || x < 0) return 0;
  return Math.round(x * 100) / 100;
}

export function unitPriceForVariant(p: LandingProduct, variantLabel: string | null): number {
  if (variantLabel) {
    const v = p.variants.find((x) => x.label === variantLabel);
    if (v) return v.price;
  }
  if (p.discountPrice != null && p.discountPrice > 0) return p.discountPrice;
  return p.price;
}

export function metaContentName(p: LandingProduct): string {
  return (p.nameEn || p.name || "").trim() || "Product";
}

export function viewContentPayloadForProduct(p: LandingProduct) {
  const value = pixelMoney(unitPriceForVariant(p, p.variants[0]?.label ?? null));
  return {
    content_ids: [p.id],
    content_type: "product",
    content_name: metaContentName(p),
    value,
    currency: META_PIXEL_CURRENCY,
  };
}

export function addToCartPayloadForLine(line: CartLine) {
  const value = pixelMoney(unitPriceForVariant(line.product, line.variantLabel) * line.quantity);
  return {
    content_ids: [line.productId],
    content_type: "product",
    content_name: metaContentName(line.product),
    contents: [{ id: line.productId, quantity: line.quantity }],
    value,
    currency: META_PIXEL_CURRENCY,
  };
}

export function purchasePayloadFromCart(
  lines: CartLine[],
  deliveryCharge: number,
  orderNumber?: string | null,
) {
  const content_ids = lines.map((l) => l.productId);
  const subtotal = lines.reduce(
    (sum, l) => sum + unitPriceForVariant(l.product, l.variantLabel) * l.quantity,
    0,
  );
  const value = pixelMoney(subtotal + Number(deliveryCharge));
  const order_id =
    typeof orderNumber === "string" && orderNumber.trim() ? orderNumber.trim() : undefined;
  return {
    content_ids,
    content_type: "product",
    value,
    currency: META_PIXEL_CURRENCY,
    num_items: lines.reduce((n, l) => n + l.quantity, 0),
    ...(order_id ? { order_id } : {}),
  };
}

export function purchasePayloadSingleProduct(
  product: LandingProduct,
  variantLabel: string | null,
  quantity: number,
  deliveryCharge: number,
  orderNumber?: string | null,
) {
  const unit = unitPriceForVariant(product, variantLabel);
  const value = pixelMoney(unit * Number(quantity) + Number(deliveryCharge));
  const order_id =
    typeof orderNumber === "string" && orderNumber.trim() ? orderNumber.trim() : undefined;
  return {
    content_ids: [product.id],
    content_type: "product",
    content_name: metaContentName(product),
    value,
    currency: META_PIXEL_CURRENCY,
    num_items: Math.max(0, Math.floor(Number(quantity)) || 0),
    ...(order_id ? { order_id } : {}),
  };
}
