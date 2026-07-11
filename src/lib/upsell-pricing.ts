import type { LandingProduct } from "@/components/landing/types";
import type { LandingThemeLocale } from "@/lib/landing-blocks";

function catalogEffectivePrice(
  product: Pick<LandingProduct, "price" | "discountPrice">,
): number {
  if (product.discountPrice != null && product.discountPrice > 0) {
    return product.discountPrice;
  }
  return product.price;
}

/** Mirrors one item from `GET /api/public/upsells/[productId]`. */
export type UpsellOffer = {
  id: string;
  priority: number;
  benefitBn: string;
  benefitEn: string | null;
  discountType: "none" | "fixed" | "percent";
  discountValue: number | null;
  displayType: "list" | "card" | "carousel";
  defaultSelected: boolean;
  product: {
    id: string;
    name: string;
    nameEn: string;
    images: string[];
  };
  originalPrice: number;
  offerPrice: number;
  savingsAmount: number;
  savingsPercent: number;
};

export type UpsellSelection = {
  ruleId: string;
  productId: string;
  quantity: number;
};

export const DEFAULT_UPSELL_MAX_QTY = 10;

/** BDT display — prices are already resolved by the public API. */
export function formatUpsellPrice(amount: number): string {
  const n = Number(amount);
  if (!Number.isFinite(n) || n < 0) return "৳0";
  return `৳${n.toLocaleString("en-BD")}`;
}

export function upsellOfferLabel(offer: UpsellOffer, locale: LandingThemeLocale): string {
  return locale === "bn" ? offer.product.name : offer.product.nameEn || offer.product.name;
}

export function upsellBenefitCopy(offer: UpsellOffer, locale: LandingThemeLocale): string {
  if (locale === "en" && offer.benefitEn?.trim()) {
    return offer.benefitEn.trim();
  }
  return offer.benefitBn.trim();
}

export function upsellSavingsBadgeText(
  offer: Pick<UpsellOffer, "savingsAmount" | "savingsPercent">,
  locale: LandingThemeLocale,
): string | null {
  if (offer.savingsAmount <= 0 && offer.savingsPercent <= 0) return null;
  if (locale === "bn") {
    if (offer.savingsPercent > 0) return `${offer.savingsPercent}% ছাড়`;
    return `${formatUpsellPrice(offer.savingsAmount)} সাশ্রয়`;
  }
  if (offer.savingsPercent > 0) return `${offer.savingsPercent}% off`;
  return `Save ${formatUpsellPrice(offer.savingsAmount)}`;
}

export function upsellLineTotal(offer: UpsellOffer, quantity: number): number {
  const qty = Math.max(0, Math.floor(quantity));
  return Math.round(offer.offerPrice * qty * 100) / 100;
}

export function findUpsellSelection(
  selections: UpsellSelection[],
  ruleId: string,
): UpsellSelection | undefined {
  return selections.find((s) => s.ruleId === ruleId);
}

export function isUpsellSelected(selections: UpsellSelection[], ruleId: string): boolean {
  return selections.some((s) => s.ruleId === ruleId);
}

function roundMoney(amount: number): number {
  return Math.round(amount * 100) / 100;
}

/** Main product unit price — mirrors server `effectiveUnitPrice` in `/api/orders`. */
export function mainProductUnitPrice(
  product: Pick<LandingProduct, "price" | "discountPrice" | "variants">,
  variantLabel: string | null = null,
): number {
  const effective = catalogEffectivePrice(product);

  if (!variantLabel) {
    return roundMoney(effective);
  }

  const variant = product.variants.find((v) => v.label === variantLabel);
  if (!variant) {
    return roundMoney(effective);
  }

  const isFirstVariant = product.variants[0]?.label === variantLabel;

  // Multi-SKU catalog: first option tracks live offer price from the product tab.
  if (isFirstVariant && product.variants.length > 1) {
    return roundMoney(effective);
  }

  // Single-variant products (default catalog or pack snapshot) use live effective price.
  if (product.variants.length === 1) {
    return roundMoney(effective);
  }

  return roundMoney(variant.price);
}

export function mainProductLineTotal(
  product: Pick<LandingProduct, "price" | "discountPrice" | "variants">,
  quantity: number,
  variantLabel: string | null = null,
): number {
  const qty = Math.max(0, Math.floor(quantity));
  return roundMoney(mainProductUnitPrice(product, variantLabel) * qty);
}

export type OrderSummaryLine = {
  kind: "main" | "upsell";
  key: string;
  label: string;
  amount: number;
};

export type LiveOrderTotals = {
  lines: OrderSummaryLine[];
  subtotal: number;
  deliveryCharge: number;
  grandTotal: number;
};

/** Live checkout totals for display — upsell prices come from the public API (server-resolved). */
export function computeLiveOrderTotals(input: {
  product: Pick<LandingProduct, "price" | "discountPrice" | "variants">;
  mainQuantity: number;
  variantLabel?: string | null;
  upsellOffers: UpsellOffer[];
  upsellSelections: UpsellSelection[];
  deliveryCharge: number;
  locale?: LandingThemeLocale;
}): LiveOrderTotals {
  const locale = input.locale ?? "bn";
  const variantLabel = input.variantLabel ?? null;
  const mainQty = Math.max(1, Math.floor(input.mainQuantity));

  const lines: OrderSummaryLine[] = [
    {
      kind: "main",
      key: "main",
      label: locale === "bn" ? "মূল পণ্য" : "Main product",
      amount: mainProductLineTotal(input.product, mainQty, variantLabel),
    },
  ];

  const offerById = new Map(input.upsellOffers.map((offer) => [offer.id, offer]));
  for (const selection of input.upsellSelections) {
    if (selection.quantity < 1) continue;
    const offer = offerById.get(selection.ruleId);
    if (!offer || offer.product.id !== selection.productId) continue;
    lines.push({
      kind: "upsell",
      key: selection.ruleId,
      label: upsellOfferLabel(offer, locale),
      amount: upsellLineTotal(offer, selection.quantity),
    });
  }

  const subtotal = roundMoney(lines.reduce((sum, line) => sum + line.amount, 0));
  const deliveryCharge = roundMoney(Math.max(0, input.deliveryCharge));
  const grandTotal = roundMoney(subtotal + deliveryCharge);

  return { lines, subtotal, deliveryCharge, grandTotal };
}
