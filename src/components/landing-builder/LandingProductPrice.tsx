"use client";

import type { LandingProduct } from "@/components/landing/types";
import { formatBdtPrice } from "@/lib/template-pricing";

export function productEffectivePrice(product: LandingProduct): number {
  if (product.discountPrice != null && product.discountPrice > 0) {
    return product.discountPrice;
  }
  return product.price;
}

export function productHasComparePrice(product: LandingProduct): boolean {
  return (
    product.discountPrice != null &&
    product.discountPrice > 0 &&
    product.discountPrice < product.price
  );
}

/**
 * Live product price with optional struck-through compare (original) price.
 */
export function LandingProductPrice({
  product,
  className,
  compareClassName,
}: {
  product: LandingProduct;
  className?: string;
  compareClassName?: string;
}) {
  const effective = productEffectivePrice(product);
  const hasCompare = productHasComparePrice(product);

  return (
    <p className={`tabular-nums ${className ?? ""}`.trim()}>
      {formatBdtPrice(effective)}
      {hasCompare ? (
        <span className={compareClassName ?? "ml-2 line-through opacity-60"}>
          {formatBdtPrice(product.price)}
        </span>
      ) : null}
    </p>
  );
}
