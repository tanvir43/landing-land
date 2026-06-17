import type { ProductUpsell } from "@/generated/prisma/client";
import { resolveUpsellOfferPricing } from "@/lib/upsell-pricing.server";
import type { UpsellProductSnapshot } from "@/lib/product-upsell-admin";
import { decimalToNumber } from "@/lib/types";

export type PublicUpsellOffer = {
  id: string;
  priority: number;
  benefitBn: string;
  benefitEn: string | null;
  discountType: ProductUpsell["discountType"];
  discountValue: number | null;
  displayType: ProductUpsell["displayType"];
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

/** Checkout-facing upsell offer (active rule + eligible product + resolved prices). */
export function serializePublicUpsellOffer(
  rule: ProductUpsell,
  upsellProduct: UpsellProductSnapshot,
): PublicUpsellOffer {
  const price = decimalToNumber(upsellProduct.price);
  const discountPrice =
    upsellProduct.discountPrice != null ? decimalToNumber(upsellProduct.discountPrice) : null;
  const ruleDiscountValue =
    rule.discountValue != null ? decimalToNumber(rule.discountValue) : null;

  const pricing = resolveUpsellOfferPricing(
    { price, discountPrice },
    { discountType: rule.discountType, discountValue: ruleDiscountValue },
  );

  return {
    id: rule.id,
    priority: rule.priority,
    benefitBn: rule.benefitBn,
    benefitEn: rule.benefitEn,
    discountType: rule.discountType,
    discountValue: ruleDiscountValue,
    displayType: rule.displayType,
    defaultSelected: rule.defaultSelected,
    product: {
      id: upsellProduct.id,
      name: upsellProduct.name,
      nameEn: upsellProduct.nameEn,
      images: upsellProduct.images,
    },
    ...pricing,
  };
}
