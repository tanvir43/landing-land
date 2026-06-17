export type ProductVariant = {
  label: string;
  price: number;
};

export type OrderLineItemItemType = "main" | "upsell";

export type OrderLineItem = {
  productId: string;
  productName: string;
  productNameEn?: string;
  variantLabel: string | null;
  quantity: number;
  unitPrice: number;
  /** Present on new orders; omitted on legacy rows (treated as main). */
  itemType?: OrderLineItemItemType;
  /** Set when itemType is "upsell"; references ProductUpsell.id. */
  upsellRuleId?: string;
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

export function parseOrderLineItems(raw: unknown): OrderLineItem[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .filter(
      (item): item is Record<string, unknown> =>
        item != null && typeof item === "object",
    )
    .map((item) => {
      const line: OrderLineItem = {
        productId: String(item.productId ?? ""),
        productName: String(item.productName ?? ""),
        variantLabel:
          item.variantLabel != null && String(item.variantLabel).trim() !== ""
            ? String(item.variantLabel)
            : null,
        quantity: Number(item.quantity) || 0,
        unitPrice: decimalToNumber(item.unitPrice),
      };
      if (typeof item.productNameEn === "string" && item.productNameEn.trim() !== "") {
        line.productNameEn = item.productNameEn;
      }
      if (item.itemType === "main" || item.itemType === "upsell") {
        line.itemType = item.itemType;
      }
      if (typeof item.upsellRuleId === "string" && item.upsellRuleId.trim() !== "") {
        line.upsellRuleId = item.upsellRuleId.trim();
      }
      return line;
    })
    .filter((item) => item.productId !== "" && item.quantity > 0);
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
