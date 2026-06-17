import type { LandingProduct } from "@/components/landing/types";
import type { CartLine } from "@/components/landing/types";
import {
  META_PIXEL_CURRENCY,
  metaContentName,
  unitPriceForVariant,
} from "@/lib/meta-pixel/product-payload";

function pixelMoney(n: number): number {
  const x = Number(n);
  if (!Number.isFinite(x) || x < 0) return 0;
  return Math.round(x * 100) / 100;
}

function ga4ItemFromProduct(p: LandingProduct, variantLabel: string | null, quantity = 1) {
  const price = pixelMoney(unitPriceForVariant(p, variantLabel));
  return {
    item_id: p.id,
    item_name: metaContentName(p),
    price,
    quantity: Math.max(1, Math.floor(Number(quantity)) || 1),
  };
}

export function ga4ViewItemParams(p: LandingProduct) {
  const variantLabel = p.variants[0]?.label ?? null;
  const value = pixelMoney(unitPriceForVariant(p, variantLabel));
  return {
    currency: META_PIXEL_CURRENCY,
    value,
    items: [ga4ItemFromProduct(p, variantLabel)],
  };
}

export function ga4BeginCheckoutParamsFromProduct(
  p: LandingProduct,
  value: number,
  quantity: number,
) {
  const variantLabel = p.variants[0]?.label ?? null;
  return {
    currency: META_PIXEL_CURRENCY,
    value: pixelMoney(value),
    items: [ga4ItemFromProduct(p, variantLabel, quantity)],
  };
}

export function ga4BeginCheckoutParamsFromCart(lines: CartLine[], deliveryCharge: number) {
  const items = lines.map((l) => ga4ItemFromProduct(l.product, l.variantLabel, l.quantity));
  const subtotal = lines.reduce(
    (sum, l) => sum + unitPriceForVariant(l.product, l.variantLabel) * l.quantity,
    0,
  );
  return {
    currency: META_PIXEL_CURRENCY,
    value: pixelMoney(subtotal + Number(deliveryCharge)),
    items,
  };
}

export function ga4PurchaseParamsFromCart(
  lines: CartLine[],
  deliveryCharge: number,
  transactionId?: string | null,
) {
  const base = ga4BeginCheckoutParamsFromCart(lines, deliveryCharge);
  const transaction_id =
    typeof transactionId === "string" && transactionId.trim() ? transactionId.trim() : undefined;
  return {
    ...base,
    ...(transaction_id ? { transaction_id } : {}),
  };
}

export function ga4PurchaseParamsSingleProduct(
  product: LandingProduct,
  variantLabel: string | null,
  quantity: number,
  deliveryCharge: number,
  transactionId?: string | null,
) {
  const unit = unitPriceForVariant(product, variantLabel);
  const value = pixelMoney(unit * Number(quantity) + Number(deliveryCharge));
  const transaction_id =
    typeof transactionId === "string" && transactionId.trim() ? transactionId.trim() : undefined;
  return {
    currency: META_PIXEL_CURRENCY,
    value,
    items: [ga4ItemFromProduct(product, variantLabel, quantity)],
    ...(transaction_id ? { transaction_id } : {}),
  };
}
