import type { LandingProduct } from "@/components/landing/types";
import type { LandingThemeLocale } from "@/lib/landing-blocks";
import type {
  LandingImageObjectFit,
  LandingImageObjectPosition,
} from "@/lib/landing-image-display";
import { productHasComparePrice } from "@/components/landing-builder/LandingProductPrice";
import { productMrpCompareLine } from "@/lib/landing-product-deal-copy";
import { formatBdtPrice } from "@/lib/template-pricing";

export type PackSyncItem = {
  title: string;
  body: string;
  icon?: string;
  imageUrl?: string;
  imageTenantImageId?: string;
  imageObjectFit?: LandingImageObjectFit;
  imageObjectPosition?: LandingImageObjectPosition;
};

export type ParsedPackBody = {
  detail: string | null;
  price: string | null;
  compare: string | null;
};

/** Product modal variants drive pack rail rows when at least one variant exists. */
export function productDrivesPackVariants(product: LandingProduct): boolean {
  return Boolean(product.variants?.length);
}

export function packDisplayRowCount(product: LandingProduct, blockItems: PackSyncItem[]): number {
  if (productDrivesPackVariants(product)) {
    return Math.max(product.variants.length, blockItems.length);
  }
  return blockItems.length;
}

export function packDisplayIndices(
  product: LandingProduct,
  blockItems: PackSyncItem[],
): number[] {
  const count = packDisplayRowCount(product, blockItems);
  return Array.from({ length: count }, (_, i) => i);
}

function defaultPackItemFromVariant(
  variant: { label: string; price: number },
  locale: LandingThemeLocale,
): PackSyncItem {
  const lead = locale === "bn" ? "প্যাকেজ" : "Package";
  return {
    title: variant.label,
    body: `${lead}\n${formatBdtPrice(variant.price)}`,
  };
}

/** Block item for a pack row — extends template cards when variants outnumber block items. */
export function packBlockItemAt(
  blockItems: PackSyncItem[],
  index: number,
  product: LandingProduct,
  locale: LandingThemeLocale,
): PackSyncItem {
  const variant = product.variants[index];
  if (!productDrivesPackVariants(product) || !variant) {
    return blockItems[index] ?? { title: "", body: "" };
  }
  return blockItems[index] ?? defaultPackItemFromVariant(variant, locale);
}

/** Title shown on pack cards — variant label wins when syncing from the product modal. */
export function packDisplayTitle(
  product: LandingProduct,
  index: number,
  blockTitle: string,
): string {
  const variant = product.variants[index];
  if (productDrivesPackVariants(product) && variant?.label?.trim()) {
    return variant.label.trim();
  }
  return blockTitle;
}

export function parsePackBodyLines(body: string): ParsedPackBody {
  const lines = body
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);
  let detail: string | null = null;
  let price: string | null = null;
  let compare: string | null = null;
  for (const line of lines) {
    if (/(MRP|সেভ|Save|save)/i.test(line)) {
      compare = compare ? `${compare} · ${line}` : line;
    } else if (price === null && (/[৳$]/.test(line) || /^from\s/i.test(line))) {
      price = line;
    } else if (detail === null) {
      detail = line;
    } else if (compare === null) {
      compare = line;
    }
  }
  return { detail, price, compare };
}

/**
 * Pricing lines for a pack row when product variants are the source of truth.
 * Marketing copy (detail, bullets) still comes from the block body.
 */
export function variantPackDisplayPricing(
  item: PackSyncItem,
  index: number,
  product: LandingProduct,
  locale: LandingThemeLocale,
  parseBody: (body: string) => ParsedPackBody = parsePackBodyLines,
): ParsedPackBody | null {
  const variant = product.variants[index];
  if (!productDrivesPackVariants(product) || !variant) return null;

  const parsed = parseBody(item.body);
  const price = formatBdtPrice(variant.price);
  let compare = parsed.compare;
  if (index === 0 && productHasComparePrice(product)) {
    compare = productMrpCompareLine(product, locale);
  }
  return { detail: parsed.detail, price, compare };
}

export function variantPackDealNumbers(
  item: PackSyncItem,
  index: number,
  product: LandingProduct,
  locale: LandingThemeLocale,
  parseBody: (body: string) => ParsedPackBody,
  firstPriceInLine: (line: string | null | undefined) => number | null,
): { deal: number; mrp: number } | null {
  const variant = product.variants[index];
  if (!productDrivesPackVariants(product) || !variant) return null;

  const deal = variant.price;
  const parsed = parseBody(item.body);
  let mrp = firstPriceInLine(parsed.compare) ?? deal;
  if (mrp <= deal && index === 0 && productHasComparePrice(product)) {
    mrp = product.price;
  }
  if (mrp < deal) mrp = deal;
  return { deal, mrp };
}

/** Put the selected pack first so checkout defaults to the clicked variant. */
export function reorderVariantsForSelection(
  variants: LandingProduct["variants"],
  selectedIndex: number,
): LandingProduct["variants"] {
  if (selectedIndex <= 0 || selectedIndex >= variants.length) return variants;
  const selected = variants[selectedIndex]!;
  return [selected, ...variants.filter((_, i) => i !== selectedIndex)];
}

/** Body text with variant price injected for generic package-grid cards. */
export function packDisplayBody(
  item: PackSyncItem,
  index: number,
  product: LandingProduct,
  locale: LandingThemeLocale,
): string {
  const pricing = variantPackDisplayPricing(item, index, product, locale);
  if (!pricing) return item.body;

  const lines = item.body.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
  const kept: string[] = [];
  for (const line of lines) {
    if (/^[•\-✓]/.test(line)) {
      kept.push(line);
      continue;
    }
    if (/[৳$]/.test(line) || /(MRP|সেভ|Save)/i.test(line)) continue;
    kept.push(line);
  }

  const parts: string[] = [];
  if (pricing.detail && !kept.includes(pricing.detail)) {
    parts.push(pricing.detail);
  } else if (kept.length > 0 && !/^[•\-✓]/.test(kept[0]!)) {
    parts.push(kept.shift()!);
  }
  if (pricing.price) parts.push(pricing.price);
  if (pricing.compare) parts.push(pricing.compare);
  parts.push(...kept);
  return parts.join("\n") || item.body;
}
