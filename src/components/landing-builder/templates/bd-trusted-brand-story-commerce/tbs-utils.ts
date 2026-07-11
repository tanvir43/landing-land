import type { LandingThemeLocale } from "@/lib/landing-blocks";
import type { LandingProduct } from "@/components/landing/types";
import {
  isProductPriced,
  packPriceFromProductLocalized,
  shouldSyncPackPriceFromProduct,
} from "@/lib/landing-product-deal-copy";
import {
  packBlockItemAt,
  packDisplayTitle,
  productDrivesPackVariants,
  reorderVariantsForSelection,
  variantPackDealNumbers,
  variantPackDisplayPricing,
} from "@/lib/pack-variant-sync";
import {
  productEffectivePrice,
  productHasComparePrice,
} from "@/components/landing-builder/LandingProductPrice";
import { startsWithLeadingEmoji, stripLeadingEmoji } from "@/lib/strip-leading-emoji";

export function tbsLeadingVar(locale: LandingThemeLocale): string {
  return locale === "bn" ? "var(--lp-leading-bn)" : "var(--lp-leading-en)";
}

export function tbsPreferCompactLayout(
  previewViewport?: "mobile" | "desktop",
): boolean {
  return previewViewport === "mobile";
}

/**
 * Scroll-in animations only in the admin editor preview frame (mobile/desktop
 * toggle). Public `/templates/.../preview` sets `preview` for tracking but not
 * `previewViewport` — those iframes must render content visible immediately
 * because IntersectionObserver often never fires inside scaled embeds.
 */
export function tbsAnimateEntrance(
  preview?: boolean,
  reduced?: boolean | null,
  previewViewport?: "mobile" | "desktop",
): boolean {
  return preview === true && previewViewport != null && !reduced;
}

export function tbsCheckoutHref(checkoutAnchorId: string | null): string {
  return checkoutAnchorId ? `#checkout-${checkoutAnchorId}` : "#lp-checkout";
}

export function tbsScrollToCheckout(checkoutAnchorId: string | null): void {
  const id = checkoutAnchorId ? `checkout-${checkoutAnchorId}` : "lp-checkout";
  document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
}

export function tbsDefaultHeroCta(locale: LandingThemeLocale): {
  primary: string;
  secondary: string;
} {
  return locale === "bn"
    ? { primary: "নিরাপদে অর্ডার করুন", secondary: "ব্র্যান্ড গল্প দেখুন" }
    : { primary: "Order with confidence", secondary: "Our brand story" };
}

export function tbsSectionEyebrow(
  locale: LandingThemeLocale,
  key:
    | "brand-story"
    | "product-showcase"
    | "why-trust"
    | "customer-reviews"
    | "quality-guarantee",
): string {
  const map: Record<typeof key, { bn: string; en: string }> = {
    "brand-story": { bn: "আমাদের গল্প", en: "Our story" },
    "product-showcase": { bn: "প্রিমিয়াম কালেকশন", en: "Premium collection" },
    "why-trust": { bn: "কেন বিশ্বাস করেন", en: "Why customers trust us" },
    "customer-reviews": { bn: "ক্রেতার কণ্ঠ", en: "Customer voices" },
    "quality-guarantee": { bn: "মানের প্রতিশ্রুতি", en: "Quality promise" },
  };
  return map[key][locale];
}

export function tbsSplitBody(body: string): { lead: string; rest: string } {
  const parts = body.split(/\n\n+/);
  if (parts.length <= 1) return { lead: body.trim(), rest: "" };
  return { lead: parts[0]!.trim(), rest: parts.slice(1).join("\n\n").trim() };
}

export function tbsParsePackBody(body: string): {
  detail: string | null;
  price: string | null;
  compare: string | null;
} {
  const lines = body
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);
  let detail: string | null = null;
  let price: string | null = null;
  let compare: string | null = null;
  for (const line of lines) {
    if (/^[•\-✓]/.test(line)) continue;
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

export function tbsExtractFeatureLines(body: string): string[] {
  return body
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => /^[•\-✓]/.test(l))
    .map((l) => l.replace(/^[-•✓]\s*/, ""));
}

export function tbsIsFeaturedPack(title: string): boolean {
  const t = title.trim();
  if (!t) return false;
  if (startsWithLeadingEmoji(t)) return true;
  return /(signature|বিশেষ|premium|প্রিমিয়াম|সেরা)/i.test(t);
}

export function tbsCleanPackTitle(title: string): string {
  return stripLeadingEmoji(title)
    .replace(/·\s*(signature|premium|বিশেষ|প্রিমিয়াম)/i, "")
    .trim();
}

export function tbsFeaturedLabel(locale: LandingThemeLocale): string {
  return locale === "bn" ? "সিগনেচার পিক" : "Signature pick";
}

export function tbsTrustIconKey(
  label: string,
):
  | "cod"
  | "delivery"
  | "satisfaction"
  | "hotline"
  | "support"
  | "quality"
  | "handmade"
  | null {
  if (/(cash on delivery|cod|ক্যাশ)/i.test(label)) return "cod";
  if (/(delivery|shipping|ডেলিভারি|কুরিয়ার)/i.test(label)) return "delivery";
  if (/(satisfaction|খুশি|রেটিং|review|মতামত)/i.test(label)) return "satisfaction";
  if (/(hotline|call|হটলাইন|কল|phone)/i.test(label)) return "hotline";
  if (/(whatsapp|support|সাপোর্ট|chat|মেসেজ)/i.test(label)) return "support";
  if (/(quality|মান|fresh|তাজা|গ্যারান্টি|guarantee)/i.test(label)) return "quality";
  if (/(handmade|হাতে|craft|হোমমেড|ঘরোয়া)/i.test(label)) return "handmade";
  return null;
}

export const tbsSectionAnchor = {
  story: "#lp-brand-story",
  showcase: "#lp-product-showcase",
  trust: "#lp-why-trust",
  reviews: "#lp-customer-reviews",
  guarantee: "#lp-quality-guarantee",
} as const;

export function tbsDefaultHeroTrustChips(locale: LandingThemeLocale): string[] {
  return locale === "bn"
    ? ["প্রিমিয়াম ব্র্যান্ড", "ক্যাশ অন ডেলিভারি", "নির্ভরযোগ্য ডেলিভারি", "৯৮% সন্তুষ্টি"]
    : ["Premium brand", "Cash on delivery", "Reliable delivery", "98% satisfaction"];
}

export function tbsDefaultStoryTags(locale: LandingThemeLocale): string[] {
  return locale === "bn"
    ? ["নিজস্ব উৎস · স্বচ্ছ সাপ্লাই চেইন", "হাতে তৈরি · সীমিত ব্যাচ", "পরিবার-চালিত ব্র্যান্ড"]
    : ["Own sourcing · transparent supply", "Handcrafted · limited batches", "Family-run brand"];
}

export function tbsDefaultStoryTimeline(
  locale: LandingThemeLocale,
): { title: string; body: string }[] {
  return locale === "bn"
    ? [
        { title: "উৎপত্তি", body: "ছোট রান্নাঘর থেকে — পরিবারের রেসিপি ও যত্ন।" },
        { title: "প্রসেস", body: "প্রতিটি ব্যাচ আলাদাভাবে তৈরি, চেক ও প্যাক।" },
        { title: "আপনার কাছে", body: "স্বচ্ছ প্যাকেজিং সহ নির্ভরযোগ্য ডেলিভারি।" },
      ]
    : [
        { title: "Origin", body: "From a small kitchen — family recipes and care." },
        { title: "Process", body: "Each batch made, checked, and packed separately." },
        { title: "To you", body: "Reliable delivery with transparent packaging." },
      ];
}

export function tbsDefaultBenefitHighlights(
  locale: LandingThemeLocale,
): { value: string; label: string }[] {
  return locale === "bn"
    ? [
        { value: "৯৮%", label: "সন্তুষ্টি" },
        { value: "৭", label: "দিন রিটার্ন" },
        { value: "৪.৯★", label: "রেটিং" },
      ]
    : [
        { value: "98%", label: "Satisfaction" },
        { value: "7", label: "Day returns" },
        { value: "4.9★", label: "Rating" },
      ];
}

export function tbsDefaultCheckoutTrustChips(locale: LandingThemeLocale): string[] {
  return locale === "bn"
    ? ["ক্যাশ অন ডেলিভারি", "হাতে তৈরি মান", "নির্ভরযোগ্য ডেলিভারি", "ফেরত গ্যারান্টি"]
    : ["Cash on delivery", "Handcrafted quality", "Reliable delivery", "Return guarantee"];
}

export function tbsDefaultCheckoutNextSteps(locale: LandingThemeLocale): string[] {
  return locale === "bn"
    ? ["অর্ডার কনফার্মেশন কল", "প্যাক ও ডেলিভারি", "হাতে পেয়ে পেমেন্ট"]
    : ["Confirmation call", "Packed & shipped", "Pay on delivery"];
}

export function tbsResolveStringList(
  stored: string[] | undefined,
  defaults: string[],
  editing: boolean,
): { value: string; pathIndex: number }[] {
  const count = Math.max(defaults.length, stored?.length ?? 0, editing ? defaults.length : 0);
  return Array.from({ length: count }, (_, i) => ({
    value: stored?.[i]?.trim() || defaults[i] || "",
    pathIndex: i,
  })).filter((row) => row.value || editing);
}

export function tbsResolveTimeline(
  stored: { title: string; body: string }[] | undefined,
  defaults: { title: string; body: string }[],
  editing: boolean,
): { title: string; body: string; pathIndex: number }[] {
  const count = Math.max(defaults.length, stored?.length ?? 0, editing ? defaults.length : 0);
  return Array.from({ length: count }, (_, i) => ({
    title: stored?.[i]?.title?.trim() || defaults[i]?.title || "",
    body: stored?.[i]?.body?.trim() || defaults[i]?.body || "",
    pathIndex: i,
  })).filter((row) => row.title || row.body || editing);
}

export function tbsResolveHighlights(
  stored: { value: string; label: string }[] | undefined,
  defaults: { value: string; label: string }[],
  editing: boolean,
): { value: string; label: string; pathIndex: number }[] {
  const count = Math.max(defaults.length, stored?.length ?? 0, editing ? defaults.length : 0);
  return Array.from({ length: count }, (_, i) => ({
    value: stored?.[i]?.value?.trim() || defaults[i]?.value || "",
    label: stored?.[i]?.label?.trim() || defaults[i]?.label || "",
    pathIndex: i,
  })).filter((row) => row.value || row.label || editing);
}

export function tbsParsePriceNumber(input: string | null | undefined): number | null {
  if (!input) return null;
  const digits = input.replace(/[^0-9০-৯]/g, "");
  if (!digits) return null;
  let asEn = digits;
  if (/[০-৯]/.test(digits)) {
    asEn = digits.replace(/[০-৯]/g, (d) => String("০১২৩৪৫৬৭৮৯".indexOf(d)));
  }
  const n = Number(asEn);
  return Number.isFinite(n) && n > 0 ? n : null;
}

function tbsFirstPriceInLine(line: string | null | undefined): number | null {
  if (!line) return null;
  const mrpMatch = line.match(/MRP\s*[৳]?\s*([0-9০-৯,.\s/\-]+)/i);
  if (mrpMatch) {
    const n = tbsParsePriceNumber(mrpMatch[1]);
    if (n) return n;
  }
  const takaMatch = line.match(/৳\s*([0-9০-৯,.\s/\-]+)/);
  if (takaMatch) {
    const n = tbsParsePriceNumber(takaMatch[1]);
    if (n) return n;
  }
  return tbsParsePriceNumber(line);
}

type PackItem = { title: string; body: string };

export function tbsPackDisplayPricing(
  item: PackItem,
  index: number,
  items: PackItem[],
  product: LandingProduct,
  locale: LandingThemeLocale,
): { detail: string | null; price: string | null; compare: string | null } {
  const blockItem = packBlockItemAt(items, index, product, locale);
  const variantPricing = variantPackDisplayPricing(
    blockItem,
    index,
    product,
    locale,
    tbsParsePackBody,
  );
  if (variantPricing) return variantPricing;

  const parsed = tbsParsePackBody(item.body);
  const syncProduct =
    !productDrivesPackVariants(product) &&
    isProductPriced(product) &&
    shouldSyncPackPriceFromProduct(items, index, tbsIsFeaturedPack);
  const productPack = syncProduct
    ? packPriceFromProductLocalized(product, locale)
    : null;
  return syncProduct
    ? { detail: parsed.detail, price: productPack!.price, compare: productPack!.compare }
    : parsed;
}

export function tbsPackDealNumbers(
  item: PackItem,
  index: number,
  items: PackItem[],
  product: LandingProduct,
  locale: LandingThemeLocale,
): { deal: number; mrp: number } {
  const blockItem = packBlockItemAt(items, index, product, locale);
  const variantDeals = variantPackDealNumbers(
    blockItem,
    index,
    product,
    locale,
    tbsParsePackBody,
    tbsFirstPriceInLine,
  );
  if (variantDeals) return variantDeals;

  const parsed = tbsParsePackBody(item.body);
  const syncProduct =
    !productDrivesPackVariants(product) &&
    isProductPriced(product) &&
    shouldSyncPackPriceFromProduct(items, index, tbsIsFeaturedPack);
  const productPack = syncProduct
    ? packPriceFromProductLocalized(product, locale)
    : null;
  const priceLine = syncProduct ? productPack!.price : parsed.price;
  const compareLine = syncProduct ? productPack!.compare : parsed.compare;
  const dealFromBody = tbsFirstPriceInLine(priceLine);
  const mrpFromBody = tbsFirstPriceInLine(compareLine);
  const deal = dealFromBody ?? productEffectivePrice(product);
  let mrp = mrpFromBody ?? deal;
  if (mrp <= deal) {
    mrp =
      syncProduct && productHasComparePrice(product) ? product.price : deal;
  }
  return { deal, mrp };
}

export function tbsProductForPackSelection(
  product: LandingProduct,
  item: PackItem,
  index: number,
  items: PackItem[],
  locale: LandingThemeLocale,
): LandingProduct {
  const blockItem = packBlockItemAt(items, index, product, locale);
  const packTitle = tbsCleanPackTitle(packDisplayTitle(product, index, blockItem.title));
  const { deal, mrp } = tbsPackDealNumbers(blockItem, index, items, product, locale);
  const hasCompare = mrp > deal;
  const variants = productDrivesPackVariants(product)
    ? reorderVariantsForSelection(product.variants, index)
    : packTitle
      ? [{ label: packTitle, price: deal }]
      : product.variants;
  return {
    ...product,
    name:
      locale === "bn"
        ? packTitle
          ? `${product.name} — ${packTitle}`
          : product.name
        : packTitle
          ? `${product.nameEn || product.name} — ${packTitle}`
          : product.nameEn || product.name,
    price: hasCompare ? mrp : deal,
    discountPrice: hasCompare ? deal : null,
    variants,
  };
}
