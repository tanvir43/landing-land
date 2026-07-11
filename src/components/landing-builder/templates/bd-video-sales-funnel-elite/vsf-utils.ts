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

export function vsfLeadingVar(locale: LandingThemeLocale): string {
  return locale === "bn" ? "var(--lp-leading-bn)" : "var(--lp-leading-en)";
}

export function vsfPreferCompactLayout(
  previewViewport?: "mobile" | "desktop",
): boolean {
  return previewViewport === "mobile";
}

/**
 * Whether a section should stay gated behind a scroll-in reveal.
 *
 * Live pages and the admin editor preview (which sets `previewViewport`) keep
 * the whileInView reveals. The public `/templates/.../preview` iframe sets
 * `preview` but NOT `previewViewport`; inside those scaled, full-height embeds
 * IntersectionObserver often never fires, so whileInView sections would stay
 * stuck at opacity 0 (blank). In that case we render content visible
 * immediately instead of animating it in.
 */
export function vsfRevealOnScroll(
  reduced?: boolean | null,
  preview?: boolean,
  previewViewport?: "mobile" | "desktop",
): boolean {
  if (reduced) return false;
  if (preview === true && previewViewport == null) return false;
  return true;
}

export function vsfCheckoutHref(checkoutAnchorId: string | null): string {
  return checkoutAnchorId ? `#checkout-${checkoutAnchorId}` : "#lp-checkout";
}

export function vsfScrollToCheckout(checkoutAnchorId: string | null): void {
  const id = checkoutAnchorId ? `checkout-${checkoutAnchorId}` : "lp-checkout";
  document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
}

export function vsfDefaultHeroCta(locale: LandingThemeLocale): {
  primary: string;
  secondary: string;
} {
  return locale === "bn"
    ? { primary: "এখনই অর্ডার করুন", secondary: "ডেমো দেখুন" }
    : { primary: "Order now", secondary: "See demo" };
}

export function vsfSectionEyebrow(
  locale: LandingThemeLocale,
  key:
    | "video-topbar"
    | "problem-solution"
    | "demo-showcase"
    | "why-works"
    | "customer-proof"
    | "offer-urgency"
    | "checkout"
    | "last-push",
): string {
  const map: Record<typeof key, { bn: string; en: string }> = {
    "video-topbar": { bn: "ভিডিও অফার লাইভ", en: "Video offer live" },
    "problem-solution": { bn: "সমস্যা → সমাধান", en: "Problem → solution" },
    "demo-showcase": { bn: "লাইভ ডেমো", en: "Live demo" },
    "why-works": { bn: "কেন কাজ করে", en: "Why it works" },
    "customer-proof": { bn: "ক্রেতার প্রমাণ", en: "Buyer proof" },
    "offer-urgency": { bn: "সীমিত অফার", en: "Limited offer" },
    checkout: { bn: "অর্ডার টার্মিনাল", en: "Order terminal" },
    "last-push": { bn: "শেষ সুযোগ", en: "Final push" },
  };
  return map[key][locale];
}

export const vsfSectionAnchor = {
  hero: "#lp-hero",
  demo: "#lp-demo-showcase",
  proof: "#lp-customer-proof",
  urgency: "#lp-offer-urgency",
} as const;

export function vsfSplitBody(body: string): { lead: string; rest: string } {
  const parts = body.split(/\n\n+/);
  if (parts.length <= 1) return { lead: body.trim(), rest: "" };
  return { lead: parts[0]!.trim(), rest: parts.slice(1).join("\n\n").trim() };
}

export function vsfParsePackBody(body: string): {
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

export function vsfExtractFeatureLines(body: string): string[] {
  return body
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => /^[•\-✓]/.test(l))
    .map((l) => l.replace(/^[-•✓]\s*/, ""));
}

export function vsfIsFeaturedPack(title: string): boolean {
  const t = title.trim();
  if (!t) return false;
  if (startsWithLeadingEmoji(t)) return true;
  return /(most\s*popular|best\s*deal|hot\s*deal|ডেমো|বেস্ট\s*ডিল|হট\s*ডিল|ভিডিও)/i.test(t);
}

export function vsfCleanPackTitle(title: string): string {
  return stripLeadingEmoji(title)
    .replace(/·\s*(most\s*popular|best\s*deal|hot\s*deal)/i, "")
    .trim();
}

export function vsfParsePriceNumber(input: string | null | undefined): number | null {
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

function vsfFirstPriceInLine(line: string | null | undefined): number | null {
  if (!line) return null;
  const mrpMatch = line.match(/MRP\s*[৳]?\s*([0-9০-৯,.\s/\-]+)/i);
  if (mrpMatch) {
    const n = vsfParsePriceNumber(mrpMatch[1]);
    if (n) return n;
  }
  const takaMatch = line.match(/৳\s*([0-9০-৯,.\s/\-]+)/);
  if (takaMatch) {
    const n = vsfParsePriceNumber(takaMatch[1]);
    if (n) return n;
  }
  return vsfParsePriceNumber(line);
}

type PackItem = { title: string; body: string };

export function vsfPackDisplayPricing(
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
    vsfParsePackBody,
  );
  if (variantPricing) return variantPricing;

  const parsed = vsfParsePackBody(item.body);
  const syncProduct =
    !productDrivesPackVariants(product) &&
    isProductPriced(product) &&
    shouldSyncPackPriceFromProduct(items, index, vsfIsFeaturedPack);
  const productPack = syncProduct
    ? packPriceFromProductLocalized(product, locale)
    : null;
  return syncProduct
    ? { detail: parsed.detail, price: productPack!.price, compare: productPack!.compare }
    : parsed;
}

export function vsfPackDealNumbers(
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
    vsfParsePackBody,
    vsfFirstPriceInLine,
  );
  if (variantDeals) return variantDeals;

  const parsed = vsfParsePackBody(item.body);
  const dealFromBody = vsfFirstPriceInLine(parsed.price);
  const mrpFromBody = vsfFirstPriceInLine(parsed.compare);

  // Inline-edited pack body always wins over catalog product sync.
  if (dealFromBody != null) {
    let mrp = mrpFromBody ?? dealFromBody;
    if (mrp <= dealFromBody) mrp = dealFromBody;
    return { deal: dealFromBody, mrp };
  }

  const syncProduct =
    !productDrivesPackVariants(product) &&
    isProductPriced(product) &&
    shouldSyncPackPriceFromProduct(items, index, vsfIsFeaturedPack);
  const productPack = syncProduct
    ? packPriceFromProductLocalized(product, locale)
    : null;
  const priceLine = syncProduct ? productPack!.price : parsed.price;
  const compareLine = syncProduct ? productPack!.compare : parsed.compare;
  const deal = vsfFirstPriceInLine(priceLine) ?? productEffectivePrice(product);
  let mrp = vsfFirstPriceInLine(compareLine) ?? deal;
  if (mrp <= deal) {
    mrp =
      syncProduct && productHasComparePrice(product) ? product.price : deal;
  }
  return { deal, mrp };
}

export function vsfProductForPackSelection(
  product: LandingProduct,
  item: PackItem,
  index: number,
  items: PackItem[],
  locale: LandingThemeLocale,
): LandingProduct {
  const blockItem = packBlockItemAt(items, index, product, locale);
  const packTitle = vsfCleanPackTitle(packDisplayTitle(product, index, blockItem.title));
  const { deal, mrp } = vsfPackDealNumbers(blockItem, index, items, product, locale);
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

export function vsfMostPopularLabel(locale: LandingThemeLocale): string {
  return locale === "bn" ? "টপ ডেমো" : "Top demo";
}

export function vsfDefaultHeroTrustChips(locale: LandingThemeLocale): string[] {
  return locale === "bn"
    ? ["ক্যাশ অন ডেলিভারি", "দ্রুত ডেলিভারি", "অরিজিনাল প্রোডাক্ট", "৭ দিন রিটার্ন"]
    : ["Cash on delivery", "Fast delivery", "Authentic product", "7-day returns"];
}

export function vsfDefaultCheckoutTrustChips(locale: LandingThemeLocale): string[] {
  return locale === "bn"
    ? ["ক্যাশ অন ডেলিভারি", "দ্রুত ডেলিভারি", "অরিজিনাল গ্যারান্টি", "৭ দিন রিটার্ন"]
    : ["Cash on delivery", "Fast delivery", "Authentic guarantee", "7-day returns"];
}

export function vsfDefaultCheckoutNextSteps(locale: LandingThemeLocale): string[] {
  return locale === "bn"
    ? ["কনফার্মেশন কল", "প্যাক ও ডেলিভারি", "হাতে পেয়ে পেমেন্ট"]
    : ["Confirmation call", "Packed & shipped", "Pay on delivery"];
}

export function vsfDefaultCountdownUnitLabels(locale: LandingThemeLocale): string[] {
  return locale === "bn" ? ["ঘণ্টা", "মিনিট", "সেকেন্ড"] : ["Hr", "Min", "Sec"];
}

export function vsfDefaultProblemFlowSteps(locale: LandingThemeLocale): string[] {
  return locale === "bn"
    ? ["সমস্যা বুঝেছেন", "ডেমো দেখেছেন", "এখন অর্ডার করুন"]
    : ["You felt the pain", "You saw the demo", "Order now"];
}

export function vsfDefaultUrgencyTrustChips(locale: LandingThemeLocale): string[] {
  return locale === "bn"
    ? ["২৪-৪৮ ঘণ্টা ডেলিভারি", "সীমিত স্টক"]
    : ["24–48h delivery", "Limited stock"];
}

/** Resolve a string array field with locale defaults and stable edit paths. */
export function vsfResolveStringList(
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

const CAMPAIGN_KEY = "__vsf_campaign_end_v1";

export function vsfResolveCampaignEnd(): number {
  if (typeof window === "undefined") {
    return Date.now() + 5 * 60 * 60 * 1000;
  }
  try {
    const stored = window.sessionStorage.getItem(CAMPAIGN_KEY);
    if (stored) {
      const n = Number(stored);
      if (Number.isFinite(n) && n - Date.now() > 60_000) return n;
    }
  } catch {
    // ignore
  }
  const next = Date.now() + 5 * 60 * 60 * 1000 + 22 * 60 * 1000;
  try {
    window.sessionStorage.setItem(CAMPAIGN_KEY, String(next));
  } catch {
    // ignore
  }
  return next;
}

export function vsfPadCountdownDigits(
  n: number,
  locale: LandingThemeLocale,
): string {
  const en = String(Math.max(0, Math.floor(n))).padStart(2, "0");
  if (locale !== "bn") return en;
  return en.replace(/[0-9]/g, (d) => "০১২৩৪৫৬৭৮৯"[Number(d)]!);
}

/** Append mute+playsinline-friendly params when user taps play (mobile-safe). */
export function vsfEmbedWithAutoplay(embedSrc: string): string {
  try {
    const u = new URL(embedSrc);
    if (u.hostname.includes("youtube.com")) {
      u.searchParams.set("autoplay", "1");
      u.searchParams.set("mute", "1");
      u.searchParams.set("playsinline", "1");
      u.searchParams.set("rel", "0");
    }
    if (u.hostname.includes("vimeo.com")) {
      u.searchParams.set("autoplay", "1");
      u.searchParams.set("muted", "1");
    }
    return u.toString();
  } catch {
    return embedSrc;
  }
}
