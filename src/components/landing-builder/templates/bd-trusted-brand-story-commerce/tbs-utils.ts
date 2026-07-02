import type { LandingThemeLocale } from "@/lib/landing-blocks";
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
