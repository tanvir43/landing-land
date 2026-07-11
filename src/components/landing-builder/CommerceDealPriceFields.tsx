"use client";

import type { LandingProduct } from "@/components/landing/types";
import type { LandingThemeLocale } from "@/lib/landing-blocks";
import { EditableText } from "@/components/landing-builder/edit/EditableText";
import {
  isProductPriced,
  productDiscountBadge,
  productHeroDealTitle,
  productMrpCompareLine,
} from "@/lib/landing-product-deal-copy";
import { productHasComparePrice } from "@/components/landing-builder/LandingProductPrice";

type Props = {
  product: LandingProduct;
  locale: LandingThemeLocale;
  blockId: string;
  titleStyle?: "compact" | "starting";
  dealTitle: string;
  dealCompare: string;
  titleClassName: string;
  compareClassName: string;
  titlePlaceholder?: string;
  comparePlaceholder?: string;
};

/**
 * Hero deal panel price row: reads live from the product modal when
 * `product.price` is set; otherwise falls back to editable block fields.
 */
export function CommerceDealPriceFields({
  product,
  locale,
  blockId,
  titleStyle = "compact",
  dealTitle,
  dealCompare,
  titleClassName,
  compareClassName,
  titlePlaceholder = "Deal price",
  comparePlaceholder = "Compare price",
}: Props) {
  if (isProductPriced(product)) {
    return (
      <>
        <p className={titleClassName}>{productHeroDealTitle(product, locale, titleStyle)}</p>
        {productHasComparePrice(product) ? (
          <p className={compareClassName}>{productMrpCompareLine(product, locale)}</p>
        ) : null}
      </>
    );
  }

  return (
    <>
      <EditableText
        as="p"
        blockId={blockId}
        path="fdfDealPanel.title"
        value={dealTitle}
        placeholder={titlePlaceholder}
        ariaLabel="Deal price"
        className={titleClassName}
      />
      <EditableText
        as="p"
        blockId={blockId}
        path="fdfDealPanel.compareLine"
        value={dealCompare}
        placeholder={comparePlaceholder}
        ariaLabel="Compare price"
        className={compareClassName}
      />
    </>
  );
}

/** Floating % badge on hero media — product-driven when priced. */
export function CommerceDealDiscountBadge({
  product,
  locale,
  blockId,
  fallback,
  className,
  as: Tag = "span",
}: {
  product: LandingProduct;
  locale: LandingThemeLocale;
  blockId: string;
  fallback: string;
  className?: string;
  as?: "span" | "p";
}) {
  if (isProductPriced(product)) {
    const label = productDiscountBadge(product, locale) ?? fallback;
    return <Tag className={className}>{label}</Tag>;
  }
  return (
    <EditableText
      as={Tag}
      blockId={blockId}
      path="fdfDealPanel.eyebrow"
      value={fallback}
      placeholder="60% off"
      ariaLabel="Discount badge"
      className={className}
      removable={false}
    />
  );
}
