import type { LandingThemeLocale } from "@/lib/landing-blocks";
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
