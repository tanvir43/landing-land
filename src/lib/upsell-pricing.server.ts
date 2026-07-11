import type { Product, ProductUpsell, ProductUpsellDiscountType } from "@/generated/prisma/client";
import { decimalToNumber } from "@/lib/types";

export type UpsellProductPriceInput = {
  price: number;
  discountPrice: number | null;
};

export type UpsellRulePricingInput = {
  discountType: ProductUpsellDiscountType;
  /** Fixed BDT amount or percent (0–100); ignored when discountType is none. */
  discountValue: number | null;
};

export type UpsellRuleEligibilityInput = {
  isActive: boolean;
};

export type UpsellProductEligibilityInput = {
  isActive: boolean;
  stock: number;
};

export type ResolvedUpsellOffer = {
  /** Catalog unit price before the upsell rule discount. */
  originalPrice: number;
  /** Authoritative upsell unit price after the rule discount. */
  offerPrice: number;
  savingsAmount: number;
  /** Rounded whole-number percent for display badges. */
  savingsPercent: number;
};

/** Round to two decimal places (BDT / schema precision). */
export function roundUpsellMoney(amount: number): number {
  return Math.round(amount * 100) / 100;
}

function assertNever(value: never): never {
  throw new Error(`Unhandled discount type: ${String(value)}`);
}

/**
 * Base catalog unit price for an upsell product (product discount, not rule discount).
 * Mirrors main-product pricing: use discountPrice when set and positive.
 */
export function upsellCatalogUnitPrice(product: UpsellProductPriceInput): number {
  if (product.discountPrice != null && product.discountPrice > 0) {
    return roundUpsellMoney(product.discountPrice);
  }
  return roundUpsellMoney(product.price);
}

/**
 * Apply a ProductUpsell discount rule to a catalog unit price.
 */
export function computeUpsellOfferUnitPrice(
  catalogUnitPrice: number,
  rule: UpsellRulePricingInput,
): number {
  const base = Math.max(0, catalogUnitPrice);

  switch (rule.discountType) {
    case "none":
      return roundUpsellMoney(base);
    case "fixed": {
      const amount = Math.max(0, rule.discountValue ?? 0);
      return roundUpsellMoney(Math.max(0, base - amount));
    }
    case "percent": {
      const pct = Math.min(100, Math.max(0, rule.discountValue ?? 0));
      return roundUpsellMoney(base * (1 - pct / 100));
    }
    default:
      return assertNever(rule.discountType);
  }
}

/** Whether an upsell rule should appear in checkout (public offers API). */
export function isUpsellOfferEligible(
  rule: UpsellRuleEligibilityInput,
  product: UpsellProductEligibilityInput,
): boolean {
  return rule.isActive && product.isActive && product.stock > 0;
}

/** Resolve original + offer price from plain numeric inputs. */
export function resolveUpsellOfferPricing(
  product: UpsellProductPriceInput,
  rule: UpsellRulePricingInput,
): Pick<ResolvedUpsellOffer, "originalPrice" | "offerPrice" | "savingsAmount" | "savingsPercent"> {
  const originalPrice = upsellCatalogUnitPrice(product);
  const offerPrice = computeUpsellOfferUnitPrice(originalPrice, rule);
  const savingsAmount = roundUpsellMoney(Math.max(0, originalPrice - offerPrice));
  const savingsPercent =
    originalPrice > 0 ? Math.round((savingsAmount / originalPrice) * 100) : 0;

  return { originalPrice, offerPrice, savingsAmount, savingsPercent };
}

/**
 * Full resolution from Prisma rows. Returns null when the offer is ineligible
 * (inactive rule, inactive product, or zero stock).
 */
export function resolveUpsellOffer(
  rule: Pick<ProductUpsell, "discountType" | "discountValue" | "isActive">,
  product: Pick<Product, "price" | "discountPrice" | "isActive" | "stock">,
): ResolvedUpsellOffer | null {
  if (!isUpsellOfferEligible(rule, product)) return null;

  return resolveUpsellOfferPricing(
    {
      price: decimalToNumber(product.price),
      discountPrice:
        product.discountPrice != null ? decimalToNumber(product.discountPrice) : null,
    },
    {
      discountType: rule.discountType,
      discountValue:
        rule.discountValue != null ? decimalToNumber(rule.discountValue) : null,
    },
  );
}

export function upsellCatalogUnitPriceFromProduct(
  product: Pick<Product, "price" | "discountPrice">,
): number {
  return upsellCatalogUnitPrice({
    price: decimalToNumber(product.price),
    discountPrice:
      product.discountPrice != null ? decimalToNumber(product.discountPrice) : null,
  });
}

export function computeUpsellOfferFromRule(
  rule: Pick<ProductUpsell, "discountType" | "discountValue">,
  catalogUnitPrice: number,
): number {
  return computeUpsellOfferUnitPrice(catalogUnitPrice, {
    discountType: rule.discountType,
    discountValue:
      rule.discountValue != null ? decimalToNumber(rule.discountValue) : null,
  });
}
