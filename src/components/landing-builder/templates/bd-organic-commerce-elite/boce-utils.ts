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

/**
 * Locale-aware leading for body copy. Bengali glyphs need a hair more
 * line-height for readability; English keeps standard book leading.
 */
export function boceLeadingVar(locale: LandingThemeLocale): string {
  return locale === "bn" ? "var(--lp-leading-bn)" : "var(--lp-leading-en)";
}

/** Mobile preview viewport forces compact single-column composition. */
export function bocePreferCompactLayout(
  previewViewport?: "mobile" | "desktop",
): boolean {
  return previewViewport === "mobile";
}

/** See `tbsAnimateEntrance` — admin editor frame only, not public template embeds. */
export function boceAnimateEntrance(
  preview?: boolean,
  reduced?: boolean | null,
  previewViewport?: "mobile" | "desktop",
): boolean {
  return preview === true && previewViewport != null && !reduced;
}

/** Anchor href for in-page jump to the inline checkout block. */
export function boceCheckoutHref(checkoutAnchorId: string | null): string {
  return checkoutAnchorId ? `#checkout-${checkoutAnchorId}` : "#lp-checkout";
}

/** Smooth-scroll to the inline checkout section. */
export function boceScrollToCheckout(checkoutAnchorId: string | null): void {
  const id = checkoutAnchorId ? `checkout-${checkoutAnchorId}` : "lp-checkout";
  document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
}

/** Parse a display price string (৳ ২,৩৯০ /-, Bengali digits, etc.) into taka. */
export function boceParsePriceNumber(input: string | null | undefined): number | null {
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

/** First currency amount in a line (avoids gluing MRP + save % digits). */
function boceFirstPriceInLine(line: string | null | undefined): number | null {
  if (!line) return null;
  const mrpMatch = line.match(/MRP\s*[৳]?\s*([0-9০-৯,.\s/\-]+)/i);
  if (mrpMatch) {
    const n = boceParsePriceNumber(mrpMatch[1]);
    if (n) return n;
  }
  const takaMatch = line.match(/৳\s*([0-9০-৯,.\s/\-]+)/);
  if (takaMatch) {
    const n = boceParsePriceNumber(takaMatch[1]);
    if (n) return n;
  }
  return boceParsePriceNumber(line);
}

type PackItem = { title: string; body: string };

/** True when the pack body contains a parseable deal price line. */
export function bocePackBodyHasDealPrice(body: string): boolean {
  const { price } = boceParsePackBody(body);
  const line = price?.trim();
  if (!line) return false;
  return /[৳$]/.test(line) || /\d/.test(line);
}

/**
 * Featured packs default to catalog price — unless the author typed an
 * explicit price in the pack body (inline edit), which always wins.
 */
export function boceShouldSyncPackPriceFromProduct(
  item: PackItem,
  index: number,
  items: PackItem[],
  product: LandingProduct,
): boolean {
  if (productDrivesPackVariants(product)) return false;
  if (bocePackBodyHasDealPrice(item.body)) return false;
  return (
    isProductPriced(product) &&
    shouldSyncPackPriceFromProduct(items, index, boceIsFeaturedPack)
  );
}

export function bocePackDisplayPricing(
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
    boceParsePackBody,
  );
  if (variantPricing) return variantPricing;

  const parsed = boceParsePackBody(item.body);
  if (!boceShouldSyncPackPriceFromProduct(item, index, items, product)) {
    return parsed;
  }
  const productPack = packPriceFromProductLocalized(product, locale);
  return { detail: parsed.detail, price: productPack.price, compare: productPack.compare };
}

/** Deal + MRP numbers for a pack card (body text or synced catalog product). */
export function bocePackDealNumbers(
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
    boceParsePackBody,
    boceFirstPriceInLine,
  );
  if (variantDeals) return variantDeals;

  const parsed = boceParsePackBody(item.body);
  const syncProduct = boceShouldSyncPackPriceFromProduct(item, index, items, product);
  const productPack = syncProduct
    ? packPriceFromProductLocalized(product, locale)
    : null;
  const priceLine = syncProduct ? productPack!.price : parsed.price;
  const compareLine = syncProduct ? productPack!.compare : parsed.compare;

  const dealFromBody = boceFirstPriceInLine(priceLine);
  const mrpFromBody = boceFirstPriceInLine(compareLine);

  const deal = dealFromBody ?? productEffectivePrice(product);
  let mrp = mrpFromBody ?? deal;
  if (mrp <= deal) {
    mrp =
      syncProduct && productHasComparePrice(product) ? product.price : deal;
  }
  return { deal, mrp };
}

/**
 * Product snapshot for checkout after a pack CTA — applies pack title as variant
 * and pack price lines as discountPrice / price.
 */
export function boceProductForPackSelection(
  product: LandingProduct,
  item: PackItem,
  index: number,
  items: PackItem[],
  locale: LandingThemeLocale,
): LandingProduct {
  const blockItem = packBlockItemAt(items, index, product, locale);
  const packTitle = boceCleanPackTitle(packDisplayTitle(product, index, blockItem.title));
  const { deal, mrp } = bocePackDealNumbers(blockItem, index, items, product, locale);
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

/** Hero CTA defaults — used when the page-level block leaves them empty. */
export function boceDefaultHeroCta(locale: LandingThemeLocale): {
  primary: string;
  secondary: string;
} {
  return locale === "bn"
    ? { primary: "এখনই অর্ডার করুন", secondary: "প্যাকেজ দেখুন" }
    : { primary: "Order now", secondary: "See the packs" };
}

/**
 * Section eyebrow defaults — paired with each section's heading.
 * Avoids empty eyebrows when a tenant hasn't customized copy.
 *
 * NOTE: keeps the BD F-commerce voice. NOT generic ecommerce labels.
 */
export function boceSectionEyebrow(
  locale: LandingThemeLocale,
  key:
    | "freshness-source"
    | "product-rail"
    | "appetite-benefits"
    | "fresh-proof"
    | "harvest-urgency"
    | "final-assurance",
): string {
  const map: Record<typeof key, { bn: string; en: string }> = {
    "freshness-source": { bn: "আমাদের সোর্স", en: "Our source" },
    "product-rail": { bn: "ফ্রেশ প্যাকেজ", en: "Fresh packs" },
    "appetite-benefits": { bn: "কেন আমরা আলাদা", en: "Why we're different" },
    "fresh-proof": { bn: "ক্রেতার মতামত", en: "Customer voices" },
    "harvest-urgency": { bn: "সিজনাল স্টক", en: "Seasonal stock" },
    "final-assurance": { bn: "সিদ্ধান্ত আপনার", en: "Your call" },
  };
  return map[key][locale];
}

/**
 * Split body copy on the first blank line into a lead (first paragraph)
 * and the rest. Lets sections render an emphasized lead-in followed by
 * supporting paragraphs without parsing markdown.
 */
export function boceSplitBody(body: string): { lead: string; rest: string } {
  const parts = body.split(/\n\n+/);
  if (parts.length <= 1) return { lead: body.trim(), rest: "" };
  return { lead: parts[0]!.trim(), rest: parts.slice(1).join("\n\n").trim() };
}

/**
 * Lightweight parser for pack-card body strings used in `product-rail`.
 * Convention:  detail \n price (anything with ৳/$/from) \n MRP / সেভ line
 *
 * Lines starting with "MRP" / "সেভ" / "Save" are captured as a
 * comparison line so the renderer can show an anchor price strike with
 * savings — central to BD high-conversion psychology.
 */
export function boceParsePackBody(body: string): {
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
 * Identify the "Most popular" / featured pack card — flame/star emoji
 * prefix OR "MOST POPULAR" anywhere in the title.
 */
export function boceIsFeaturedPack(title: string): boolean {
  const t = title.trim();
  if (!t) return false;
  if (startsWithLeadingEmoji(t)) return true;
  return /(most\s*popular|best\s*value|বেস্ট\s*ভ্যালু|সেরা)/i.test(t);
}

/** Cleans the title by stripping the featured marker. */
export function boceCleanPackTitle(title: string): string {
  return stripLeadingEmoji(title)
    .replace(/·\s*(most\s*popular|best\s*value|বেস্ট\s*ভ্যালু|সেরা)/i, "")
    .trim();
}

/** "Most popular" badge label in the active locale. */
export function boceMostPopularLabel(locale: LandingThemeLocale): string {
  return locale === "bn" ? "সবচেয়ে জনপ্রিয়" : "Most popular";
}

export function boceDefaultHeroTrustChips(locale: LandingThemeLocale): string[] {
  return locale === "bn"
    ? ["১০০% অর্গানিক", "৭২ ঘণ্টায় ডেলিভারি", "ক্যাশ অন ডেলিভারি", "ফ্রেশনেস গ্যারান্টি"]
    : ["100% organic", "72h nationwide delivery", "Cash on delivery", "Freshness guarantee"];
}

export function boceDefaultCheckoutTrustChips(locale: LandingThemeLocale): string[] {
  return locale === "bn"
    ? ["ক্যাশ অন ডেলিভারি", "১০০% অর্গানিক", "৭২ ঘণ্টায় ডেলিভারি", "ফেরত গ্যারান্টি"]
    : ["Cash on delivery", "100% organic", "72-hour delivery", "Return guarantee"];
}

export function boceDefaultFreshnessTags(locale: LandingThemeLocale): string[] {
  return locale === "bn"
    ? ["নিজস্ব কৃষক, রংপুর + চাঁপাইনবাবগঞ্জ", "সূর্যপাকা · প্রাকৃতিক স্বাদ", "অর্গানিক সার, জিরো কেমিক্যাল"]
    : ["Own farmers · Rangpur + Chapainawabganj", "Sun-ripened · natural sweetness", "Organic fertilizer, zero chemicals"];
}

export function boceDefaultFreshnessTimeline(
  locale: LandingThemeLocale,
): { title: string; body: string }[] {
  return locale === "bn"
    ? [
        { title: "গাছ থেকে পাড়া", body: "অভিজ্ঞ কৃষক, সঠিক পাকা অবস্থায় হাতে পাড়া।" },
        { title: "কোল্ড চেইন", body: "২৪ ঘণ্টায় টেম্পারেচার কন্ট্রোল্ড স্টোরেজে।" },
        { title: "আপনার দরজায়", body: "প্যাক করে সর্বোচ্চ ৭২ ঘণ্টায় ডেলিভারি।" },
      ]
    : [
        { title: "Hand-picked from tree", body: "Trained farmers harvest each piece at peak ripeness." },
        { title: "Cold chain", body: "Reaches temperature-controlled storage within 24 hours." },
        { title: "At your door", body: "Sealed and shipped to your home within 72 hours." },
      ];
}

export function boceDefaultBenefitHighlights(
  locale: LandingThemeLocale,
): { value: string; label: string }[] {
  return locale === "bn"
    ? [
        { value: "১০০%", label: "অর্গানিক" },
        { value: "০%", label: "কেমিক্যাল" },
        { value: "৪.৯★", label: "রেটিং" },
      ]
    : [
        { value: "100%", label: "Organic" },
        { value: "0%", label: "Chemicals" },
        { value: "4.9★", label: "Rating" },
      ];
}

export function boceDefaultCheckoutNextSteps(locale: LandingThemeLocale): string[] {
  return locale === "bn"
    ? ["অর্ডার কনফার্মেশন কল", "প্যাক ও ডেলিভারি", "হাতে পেয়ে পেমেন্ট"]
    : ["Confirmation call", "Packed & shipped", "Pay on delivery"];
}

export function boceDefaultFinalAssuranceChips(locale: LandingThemeLocale): string[] {
  return locale === "bn"
    ? ["Cash on Delivery", "ফ্রেশনেস গ্যারান্টি", "১০০% অর্গানিক"]
    : ["Cash on Delivery", "Freshness guarantee", "100% organic"];
}

export function boceResolveStringList(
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

export function boceResolveTimeline(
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

export function boceResolveHighlights(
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

/**
 * Maps a trust-strip item label to a semantic icon key — the renderer
 * picks an actual icon from a small lucide set. Returns null when there
 * is no semantic match (renderer falls back to a leaf icon).
 *
 * Tailored for BD ORGANIC / FOOD vocab: cold-chain, freshness,
 * harvest, hotline, COD, organic-cert, return.
 */
export function boceTrustIconKey(
  label: string,
):
  | "cod"
  | "delivery"
  | "organic"
  | "harvest"
  | "hotline"
  | "support"
  | "return"
  | "secure"
  | null {
  if (/(cash on delivery|cod|ক্যাশ)/i.test(label)) return "cod";
  if (/(delivery|shipping|ডেলিভারি|কুরিয়ার)/i.test(label)) return "delivery";
  if (/(organic|অর্গানিক|natural|১০০%|100%)/i.test(label)) return "organic";
  if (/(harvest|হারভেস্ট|fresh|তাজা|ফ্রেশ|সিজন)/i.test(label)) return "harvest";
  if (/(hotline|call|হটলাইন|কল)/i.test(label)) return "hotline";
  if (/(whatsapp|support|সাপোর্ট|chat)/i.test(label)) return "support";
  if (/(return|refund|রিটার্ন|ফেরত)/i.test(label)) return "return";
  if (/(secure|নিরাপদ|checkout)/i.test(label)) return "secure";
  return null;
}

/** Section anchor map — keeps secondary-CTA scroll targets in one place. */
export const boceSectionAnchor = {
  trust: "#lp-trust-strip",
  freshness: "#lp-freshness-source",
  rail: "#lp-product-rail",
  benefits: "#lp-appetite-benefits",
  proof: "#lp-fresh-proof",
  urgency: "#lp-harvest-urgency",
} as const;
