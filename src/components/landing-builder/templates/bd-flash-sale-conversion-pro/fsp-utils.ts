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
export function fspLeadingVar(locale: LandingThemeLocale): string {
  return locale === "bn" ? "var(--lp-leading-bn)" : "var(--lp-leading-en)";
}

/** Mobile preview viewport forces compact single-column composition. */
export function fspPreferCompactLayout(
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
export function fspAnimateEntrance(
  preview?: boolean,
  reduced?: boolean | null,
  previewViewport?: "mobile" | "desktop",
): boolean {
  return preview === true && previewViewport != null && !reduced;
}

/** Anchor href for in-page jump to the inline checkout block. */
export function fspCheckoutHref(checkoutAnchorId: string | null): string {
  return checkoutAnchorId ? `#checkout-${checkoutAnchorId}` : "#lp-checkout";
}

export function fspScrollToCheckout(checkoutAnchorId: string | null): void {
  const id = checkoutAnchorId ? `checkout-${checkoutAnchorId}` : "lp-checkout";
  document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
}

/** Default hero CTA copy — used when the page block leaves them empty. */
export function fspDefaultHeroCta(locale: LandingThemeLocale): {
  primary: string;
  secondary: string;
} {
  return locale === "bn"
    ? { primary: "এখনই অর্ডার করুন", secondary: "অফার দেখুন" }
    : { primary: "Grab the deal", secondary: "See offers" };
}

/**
 * Section eyebrow defaults — keeps the BD flash-sale voice across blocks.
 * Used by each section component when the persisted block has no eyebrow
 * or chapter copy.
 */
export function fspSectionEyebrow(
  locale: LandingThemeLocale,
  key:
    | "flash-topbar"
    | "offer-compare"
    | "product-rail"
    | "why-buying"
    | "customer-reviews"
    | "stock-urgency"
    | "checkout"
    | "last-push",
): string {
  const map: Record<typeof key, { bn: string; en: string }> = {
    "flash-topbar": { bn: "ফ্ল্যাশ সেল লাইভ", en: "Flash sale live" },
    "offer-compare": { bn: "অফার তুলনা", en: "Offer compare" },
    "product-rail": { bn: "হট ডিলস", en: "Hot deals" },
    "why-buying": { bn: "কেন কিনছেন", en: "Why buyers grab it" },
    "customer-reviews": { bn: "ভেরিফায়েড ক্রেতা", en: "Verified buyers" },
    "stock-urgency": { bn: "স্টক সীমিত", en: "Limited stock" },
    "checkout": { bn: "চেকআউট", en: "Checkout" },
    "last-push": { bn: "শেষ সুযোগ", en: "Final push" },
  };
  return map[key][locale];
}

/** Section anchor map — keeps secondary-CTA scroll targets in one place. */
export const fspSectionAnchor = {
  hero: "#lp-hero",
  offerCompare: "#lp-offer-compare",
  rail: "#lp-product-rail",
  why: "#lp-why-buying",
  proof: "#lp-customer-reviews",
  urgency: "#lp-stock-urgency",
} as const;

/**
 * Split body copy on the first blank line into a lead (first paragraph)
 * and the rest. Lets sections render an emphasized lead-in followed by
 * supporting paragraphs without parsing markdown.
 */
export function fspSplitBody(body: string): { lead: string; rest: string } {
  const parts = body.split(/\n\n+/);
  if (parts.length <= 1) return { lead: body.trim(), rest: "" };
  return { lead: parts[0]!.trim(), rest: parts.slice(1).join("\n\n").trim() };
}

/**
 * Parse a rail / pack card body string.
 * Convention used in catalog presets:
 *   line 1 — short detail / units
 *   line 2 — current price (carries ৳ / $)
 *   line 3 — MRP / Save line
 *
 * Lines that start with • / - / ✓ become feature bullets and are NOT
 * pulled into the structured fields.
 */
export function fspParsePackBody(body: string): {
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

/** Pull bullet lines (• / - / ✓ prefixed) from a body string. */
export function fspExtractFeatureLines(body: string): string[] {
  return body
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => /^[•\-✓]/.test(l))
    .map((l) => l.replace(/^[-•✓]\s*/, ""));
}

/**
 * Featured / "Most popular" pack detection — flame/star emoji prefix OR
 * "MOST POPULAR" / "BEST DEAL" anywhere in the title.
 */
export function fspIsFeaturedPack(title: string): boolean {
  const t = title.trim();
  if (!t) return false;
  if (startsWithLeadingEmoji(t)) return true;
  return /(most\s*popular|best\s*deal|hot\s*deal|বেস্ট\s*ডিল|সবচেয়ে\s*জনপ্রিয়|হট\s*ডিল)/i.test(t);
}

export function fspCleanPackTitle(title: string): string {
  return stripLeadingEmoji(title)
    .replace(/·\s*(most\s*popular|best\s*deal|hot\s*deal|বেস্ট\s*ডিল|হট\s*ডিল)/i, "")
    .trim();
}

export function fspMostPopularLabel(locale: LandingThemeLocale): string {
  return locale === "bn" ? "হট ডিল" : "Hot deal";
}

export function fspDefaultHeroTrustChips(locale: LandingThemeLocale): string[] {
  return locale === "bn"
    ? ["ক্যাশ অন ডেলিভারি", "দ্রুত ডেলিভারি", "১০০% অরিজিনাল", "৭ দিন রিটার্ন"]
    : ["Cash on delivery", "Express delivery", "100% authentic", "7-day returns"];
}

export function fspDefaultCheckoutTrustChips(locale: LandingThemeLocale): string[] {
  return locale === "bn"
    ? ["ক্যাশ অন ডেলিভারি", "এক্সপ্রেস ডেলিভারি", "১০০% অরিজিনাল", "৭ দিন রিটার্ন"]
    : ["Cash on delivery", "Express delivery", "100% authentic", "7-day returns"];
}

export function fspDefaultCheckoutNextSteps(locale: LandingThemeLocale): string[] {
  return locale === "bn"
    ? ["১৫ মিনিটে কনফার্মেশন কল", "প্যাক ও ডিসপ্যাচ", "হাতে পেয়ে পেমেন্ট"]
    : ["15-min confirmation call", "Packed & dispatched", "Pay on delivery"];
}

export function fspDefaultLastPushAssurances(locale: LandingThemeLocale): string[] {
  return locale === "bn"
    ? ["ক্যাশ অন ডেলিভারি", "৭ দিন রিটার্ন", "১ মিনিটে চেকআউট"]
    : ["Cash on delivery", "7-day returns", "1-minute checkout"];
}

export function fspDefaultCountdownUnitLabels(locale: LandingThemeLocale): string[] {
  return locale === "bn" ? ["ঘণ্টা", "মিনিট", "সেকেন্ড"] : ["Hours", "Minutes", "Seconds"];
}

/** Resolve a string array field with locale defaults and stable edit paths. */
export function fspResolveStringList(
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

/**
 * Numeric parsing for currency strings like "৳ 1,890 /-" or "1290".
 * Returns null if no integer survives. Used by offer compare math.
 */
export function fspParsePriceNumber(input: string | null | undefined): number | null {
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

/**
 * Format a number into a `৳` price string using the page's locale.
 * Bangla outputs Bengali digits; English uses Indian grouping.
 */
export function fspFormatTaka(n: number, locale: LandingThemeLocale): string {
  if (locale === "bn") {
    const formatted = new Intl.NumberFormat("en-IN", {
      maximumFractionDigits: 0,
    }).format(Math.round(n));
    return `৳ ${formatted.replace(/[0-9]/g, (d) => "০১২৩৪৫৬৭৮৯"[Number(d)]!)}`;
  }
  const formatted = new Intl.NumberFormat("en-IN", {
    maximumFractionDigits: 0,
  }).format(Math.round(n));
  return `৳ ${formatted}`;
}

/**
 * Calculate "Save X (Y%)" snippet from two price numbers. Returns null
 * when math isn't useful (mrp <= price, missing values, …).
 */
export function fspSavingsLine(
  price: number | null,
  mrp: number | null,
  locale: LandingThemeLocale,
): { amount: string; percent: string } | null {
  if (price == null || mrp == null) return null;
  if (mrp <= price) return null;
  const diff = mrp - price;
  const pct = Math.round((diff / mrp) * 100);
  if (pct <= 0) return null;
  const amount = fspFormatTaka(diff, locale);
  return {
    amount: locale === "bn" ? `সেভ ${amount}` : `Save ${amount}`,
    percent: locale === "bn"
      ? `${pct.toString().replace(/[0-9]/g, (d) => "০১২৩৪৫৬৭৮৯"[Number(d)]!)}% ছাড়`
      : `${pct}% off`,
  };
}

/**
 * Map a free-form trust-chip label to a semantic icon key. The renderer
 * picks an actual icon from a small lucide set. Returns `null` when no
 * semantic match — renderer falls back to a generic bolt/lightning.
 *
 * Tailored for BD FLASH-SALE / IMPULSE COMMERCE vocab.
 */
export function fspTrustIconKey(
  label: string,
):
  | "cod"
  | "delivery"
  | "stock"
  | "hotline"
  | "whatsapp"
  | "return"
  | "secure"
  | "discount"
  | "verified"
  | null {
  if (/(cash on delivery|cod|ক্যাশ)/i.test(label)) return "cod";
  if (/(delivery|shipping|ডেলিভারি|কুরিয়ার|express)/i.test(label)) return "delivery";
  if (/(stock|stock left|বাকি|স্টক)/i.test(label)) return "stock";
  if (/(hotline|call|হটলাইন|কল)/i.test(label)) return "hotline";
  if (/(whatsapp|chat|সাপোর্ট|মেসেজ)/i.test(label)) return "whatsapp";
  if (/(return|refund|রিটার্ন|ফেরত)/i.test(label)) return "return";
  if (/(secure|নিরাপদ|verified|ভেরিফায়েড)/i.test(label)) return "verified";
  if (/(off|%|discount|ছাড়|অফার|মেগা|মূল্য ছাড়)/i.test(label)) return "discount";
  if (/(checkout|order)/i.test(label)) return "secure";
  return null;
}

/**
 * Build the campaign end timestamp the topbar countdown should target.
 * Strategy: stable per session (so refreshes don't reset), uses ~7 hours
 * ahead which lands inside today/tomorrow and feels credible. The
 * countdown component clamps to >= 1 minute so it never shows "0:00:00"
 * mid-session (which would look broken).
 *
 * Stored in sessionStorage so the same visitor sees the same end time
 * across navigation within the session.
 */
export function fspResolveCampaignEnd(): number {
  if (typeof window === "undefined") {
    return Date.now() + 6 * 60 * 60 * 1000;
  }
  const KEY = "__fsp_campaign_end_v1";
  try {
    const stored = window.sessionStorage.getItem(KEY);
    if (stored) {
      const n = Number(stored);
      if (Number.isFinite(n) && n - Date.now() > 60_000) {
        return n;
      }
    }
  } catch {
    // sessionStorage unavailable — fall through with a fresh value.
  }
  /* ~6 hours 35 minutes — credible flash-sale window without looking faked. */
  const next = Date.now() + 6 * 60 * 60 * 1000 + 35 * 60 * 1000;
  try {
    window.sessionStorage.setItem(KEY, String(next));
  } catch {
    // ignore quota / privacy errors — countdown still works in-memory.
  }
  return next;
}

/** Two-digit zero-padded countdown segment ("07" / "৭"). */
export function fspPadCountdownDigits(
  n: number,
  locale: LandingThemeLocale,
): string {
  const en = String(Math.max(0, Math.floor(n))).padStart(2, "0");
  if (locale !== "bn") return en;
  return en.replace(/[0-9]/g, (d) => "০১২৩৪৫৬৭৮৯"[Number(d)]!);
}

function fspFirstPriceInLine(line: string | null | undefined): number | null {
  if (!line) return null;
  const mrpMatch = line.match(/MRP\s*[৳]?\s*([0-9০-৯,.\s/\-]+)/i);
  if (mrpMatch) {
    const n = fspParsePriceNumber(mrpMatch[1]);
    if (n) return n;
  }
  const takaMatch = line.match(/৳\s*([0-9০-৯,.\s/\-]+)/);
  if (takaMatch) {
    const n = fspParsePriceNumber(takaMatch[1]);
    if (n) return n;
  }
  return fspParsePriceNumber(line);
}

type FspPackItem = { title: string; body: string };

/** True when the pack body contains a parseable deal price line. */
export function fspPackBodyHasDealPrice(body: string): boolean {
  const { price } = fspParsePackBody(body);
  const line = price?.trim();
  if (!line) return false;
  return /[৳$]/.test(line) || /\d/.test(line);
}

/**
 * Featured packs default to catalog price — unless the author typed an
 * explicit price in the pack body (inline edit), which always wins.
 */
export function fspShouldSyncPackPriceFromProduct(
  item: FspPackItem,
  index: number,
  items: FspPackItem[],
  product: LandingProduct,
): boolean {
  if (productDrivesPackVariants(product)) return false;
  if (fspPackBodyHasDealPrice(item.body)) return false;
  return (
    isProductPriced(product) &&
    shouldSyncPackPriceFromProduct(items, index, fspIsFeaturedPack)
  );
}

export function fspPackDisplayPricing(
  item: FspPackItem,
  index: number,
  items: FspPackItem[],
  product: LandingProduct,
  locale: LandingThemeLocale,
): { detail: string | null; price: string | null; compare: string | null } {
  const blockItem = packBlockItemAt(items, index, product, locale);
  const variantPricing = variantPackDisplayPricing(
    blockItem,
    index,
    product,
    locale,
    fspParsePackBody,
  );
  if (variantPricing) return variantPricing;

  const parsed = fspParsePackBody(item.body);
  if (!fspShouldSyncPackPriceFromProduct(item, index, items, product)) {
    return parsed;
  }
  const productPack = packPriceFromProductLocalized(product, locale);
  return { detail: parsed.detail, price: productPack.price, compare: productPack.compare };
}

export function fspPackDealNumbers(
  item: FspPackItem,
  index: number,
  items: FspPackItem[],
  product: LandingProduct,
  locale: LandingThemeLocale,
): { deal: number; mrp: number } {
  const blockItem = packBlockItemAt(items, index, product, locale);
  const variantDeals = variantPackDealNumbers(
    blockItem,
    index,
    product,
    locale,
    fspParsePackBody,
    fspFirstPriceInLine,
  );
  if (variantDeals) return variantDeals;

  const parsed = fspParsePackBody(item.body);
  const syncProduct = fspShouldSyncPackPriceFromProduct(item, index, items, product);
  const productPack = syncProduct
    ? packPriceFromProductLocalized(product, locale)
    : null;
  const priceLine = syncProduct ? productPack!.price : parsed.price;
  const compareLine = syncProduct ? productPack!.compare : parsed.compare;
  const dealFromBody = fspFirstPriceInLine(priceLine);
  const mrpFromBody = fspFirstPriceInLine(compareLine);
  const deal = dealFromBody ?? productEffectivePrice(product);
  let mrp = mrpFromBody ?? deal;
  if (mrp <= deal) {
    mrp =
      syncProduct && productHasComparePrice(product) ? product.price : deal;
  }
  return { deal, mrp };
}

export function fspProductForPackSelection(
  product: LandingProduct,
  item: FspPackItem,
  index: number,
  items: FspPackItem[],
  locale: LandingThemeLocale,
): LandingProduct {
  const blockItem = packBlockItemAt(items, index, product, locale);
  const packTitle = fspCleanPackTitle(packDisplayTitle(product, index, blockItem.title));
  const { deal, mrp } = fspPackDealNumbers(blockItem, index, items, product, locale);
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
