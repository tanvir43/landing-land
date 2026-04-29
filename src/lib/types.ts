export type ProductVariant = {
  label: string;
  price: number;
};

export type OrderLineItem = {
  productId: string;
  productName: string;
  productNameEn?: string;
  variantLabel: string | null;
  quantity: number;
  unitPrice: number;
};

export type OrderStatus =
  | "pending"
  | "confirmed"
  | "shipped"
  | "delivered"
  | "cancelled";

export type PaymentMethod = "cod" | "bkash" | "nagad" | "online";

export function decimalToNumber(d: unknown): number {
  if (d == null) return 0;
  if (typeof d === "number") return d;
  if (typeof d === "object" && d !== null && "toString" in d) {
    return Number(String(d));
  }
  return Number(d);
}

export function parseVariants(raw: unknown): ProductVariant[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .filter(
      (v): v is { label: string; price: number } =>
        v != null &&
        typeof v === "object" &&
        "label" in v &&
        "price" in v &&
        typeof (v as { label: unknown }).label === "string" &&
        typeof (v as { price: unknown }).price === "number",
    )
    .map((v) => ({ label: v.label, price: v.price }));
}
