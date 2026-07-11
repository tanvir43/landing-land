import type { LandingProduct } from "@/components/landing/types";
import type { LandingThemeLocale } from "@/lib/landing-blocks";
import {
  productEffectivePrice,
  productHasComparePrice,
} from "@/components/landing-builder/LandingProductPrice";
import { formatBdtPrice } from "@/lib/template-pricing";

/** True when the product modal has a usable catalog price. */
export function isProductPriced(product: LandingProduct): boolean {
  return product.price > 0;
}

/**
 * Keep the first variant price aligned with the catalog offer so checkout,
 * pack cards, and `/api/orders` all read the same unit price after a product-tab edit.
 */
export function syncDefaultVariantPrice(product: LandingProduct): LandingProduct {
  if (!product.variants?.length) return product;
  const effective = productEffectivePrice(product);
  const variants = product.variants.map((v, i) =>
    i === 0 ? { ...v, price: effective } : v,
  );
  return { ...product, variants };
}

export function productDiscountPercent(product: LandingProduct): number | null {
  if (!productHasComparePrice(product)) return null;
  return Math.round(((product.price - product.discountPrice!) / product.price) * 100);
}

/** Hero deal headline — offer price with locale prefix. */
export function productHeroDealTitle(
  product: LandingProduct,
  locale: LandingThemeLocale,
  style: "compact" | "starting",
): string {
  const price = formatBdtPrice(productEffectivePrice(product));
  if (style === "starting") {
    return locale === "bn" ? `শুরু মাত্র ${price}` : `Starting at ${price}`;
  }
  return locale === "bn" ? `মাত্র ${price}` : `Only ${price}`;
}

/** MRP / compare line shown beside or under the deal price. */
export function productMrpCompareLine(
  product: LandingProduct,
  locale: LandingThemeLocale,
): string {
  if (!productHasComparePrice(product)) return "";
  const mrp = formatBdtPrice(product.price);
  const pct = productDiscountPercent(product);
  const saveWord = locale === "bn" ? "সেভ" : "Save";
  if (pct != null && pct > 0) {
    return `MRP ${mrp} · ${saveWord} ${pct}%`;
  }
  return `MRP ${mrp}`;
}

export function productDiscountBadge(
  product: LandingProduct,
  locale: LandingThemeLocale,
): string | null {
  const pct = productDiscountPercent(product);
  if (pct == null || pct <= 0) return null;
  return locale === "bn" ? `${pct}% ছাড়` : `${pct}% off`;
}

export type ProductStructuredOffer = {
  mrp: { value: string; label: string };
  deal: { value: string; label: string };
  saveAmount: { value: string; label: string };
  savePercent: { value: string; suffix: string; label: string };
};

/** FSP offer-compare grid cells derived from product.price / discountPrice. */
export function structuredOfferFromProduct(
  product: LandingProduct,
  locale: LandingThemeLocale,
): ProductStructuredOffer | null {
  if (!isProductPriced(product)) return null;
  const dealNum = productEffectivePrice(product);
  const mrpNum = product.price;
  const savings = Math.max(0, mrpNum - dealNum);
  const pct = productHasComparePrice(product)
    ? productDiscountPercent(product) ?? 0
    : 0;

  return {
    mrp: {
      value: formatBdtPrice(mrpNum),
      label: locale === "bn" ? "নিয়মিত দাম" : "Regular price",
    },
    deal: {
      value: formatBdtPrice(dealNum),
      label: locale === "bn" ? "ফ্ল্যাশ সেল দাম" : "Flash sale price",
    },
    saveAmount: {
      value: formatBdtPrice(savings),
      label: locale === "bn" ? "মোট সেভ" : "You save",
    },
    savePercent: {
      value: String(pct),
      suffix: "%",
      label: locale === "bn" ? "ডিসকাউন্ট" : "Discount",
    },
  };
}

/** Use product price on the featured pack, or the first pack when none is featured. */
export function shouldSyncPackPriceFromProduct(
  items: Array<{ title: string }>,
  index: number,
  isFeaturedPack: (title: string) => boolean,
): boolean {
  if (isFeaturedPack(items[index]?.title ?? "")) return true;
  const anyFeatured = items.some((it) => isFeaturedPack(it.title));
  return !anyFeatured && index === 0;
}

export function packPriceFromProductLocalized(
  product: LandingProduct,
  locale: LandingThemeLocale,
): { price: string; compare: string | null } {
  return {
    price: formatBdtPrice(productEffectivePrice(product)),
    compare: productHasComparePrice(product)
      ? productMrpCompareLine(product, locale)
      : null,
  };
}
