/**
 * Editable copy + pricing for `bd-maslamas-loitta-shop-funnel` (maslamas.maslama.shop style).
 * Stored on `LandingPage.funnelConfig` as JSON.
 */

import { parseLandingImageObjectPosition } from "./landing-image-display";
import type {
  TaalPataliFunnelProductLine,
  TaalPataliFunnelSectionMedia,
  TaalPataliFunnelTestimonial,
} from "./taal-patali-funnel-config";
import type { MaslamasLoittaShopFunnelSectionId } from "./maslamas-loitta-shop-sections";
import { MASLAMAS_LOITTA_SHOP_FUNNEL_SECTION_ORDER } from "./maslamas-loitta-shop-sections";

export type MaslamasLoittaShopSectionMedia = TaalPataliFunnelSectionMedia;
export type MaslamasLoittaShopTestimonial = TaalPataliFunnelTestimonial;
export type MaslamasLoittaShopProductLine = TaalPataliFunnelProductLine;

export type MaslamasLoittaShopNavItem = { label: string; sectionId: MaslamasLoittaShopFunnelSectionId };

export type MaslamasLoittaShopWhyIcon = "zap" | "user" | "undo" | "check";

export type MaslamasLoittaShopWhyCard = {
  title: string;
  body: string;
  /** Lucide-style icon for the “why choose” row. */
  icon?: MaslamasLoittaShopWhyIcon;
};

export type MaslamasLoittaShopPackageCard = {
  name: string;
  subtitle: string;
  priceLine: string;
  bullets: string[];
  /** Optional card image (upload in admin). */
  imageUrl?: string;
};

export type MaslamasLoittaShopFunnelConfig = {
  version: 1;
  brandLabel: string;
  orderCtaLabel: string;
  hiddenSections?: MaslamasLoittaShopFunnelSectionId[];
  header: {
    navItems: MaslamasLoittaShopNavItem[];
    /** Sticky header logo (square/vertical lockup). Falls back to brand text. */
    logoMedia?: MaslamasLoittaShopSectionMedia;
    media?: MaslamasLoittaShopSectionMedia;
  };
  hero: {
    /**
     * `card` — আগের মতো গ্রেডিয়েন্ট কার্ড, ছবি/ভিডিও নিচে।
     * `banner` — WordPress থিম স্টাইল: `media.imageUrl` পুরো হিরোর ব্যাকগ্রাউন্ড, টাইটেল/ট্যাগলাইন/বডি ওভারলেতে।
     */
    layout: "card" | "banner";
    bannerOverlay: "none" | "light" | "medium" | "strong";
    /** ব্যানার মোডে সেকশনের ন্যূনতম উচ্চতা */
    bannerHeight: "sm" | "md" | "lg";
    /** When `layout` is `card` and `media` is set: image column position. */
    cardMediaSide?: "left" | "right";
    eyebrow?: string;
    title: string;
    tagline: string;
    body: string;
    phoneDisplay: string;
    media?: MaslamasLoittaShopSectionMedia;
  };
  specialty: {
    brandLine: string;
    title: string;
    /** এক লাইনের ট্যাগলাইন (বুলেটের নিচে) */
    footerLine: string;
    bullets: string[];
    media?: MaslamasLoittaShopSectionMedia;
  };
  productIntro: {
    title: string;
    body: string;
    /** Image column in split layout (`left` = image left, text right). */
    mediaSide?: "left" | "right";
    media?: MaslamasLoittaShopSectionMedia;
  };
  whyChoose: {
    titleEn: string;
    titleBn: string;
    subtitle: string;
    items: [MaslamasLoittaShopWhyCard, MaslamasLoittaShopWhyCard, MaslamasLoittaShopWhyCard];
    media?: MaslamasLoittaShopSectionMedia;
  };
  guarantee: {
    titleEn: string;
    title: string;
    body: string;
    /** Orange accent line under the body (e.g. trust line). */
    accentLine?: string;
    /** Multiple images = carousel on the right; single `media.imageUrl` still works as fallback. */
    slideshowUrls?: string[];
    media?: MaslamasLoittaShopSectionMedia;
  };
  testimonials: {
    titleEn: string;
    title: string;
    items: MaslamasLoittaShopTestimonial[];
    media?: MaslamasLoittaShopSectionMedia;
  };
  packages: {
    sectionTitleEn: string;
    sectionTitle: string;
    /** 0-based index into `items` for the highlighted (orange) card. */
    featuredIndex?: number;
    items: MaslamasLoittaShopPackageCard[];
    media?: MaslamasLoittaShopSectionMedia;
  };
  midCta: {
    headline: string;
    subline: string;
    callLabel: string;
    whatsappLabel: string;
    media?: MaslamasLoittaShopSectionMedia;
  };
  order: {
    sectionTitle: string;
    productsSubtitle: string;
    products: MaslamasLoittaShopProductLine[];
    shippingInsideBdt: number;
    shippingOutsideBdt: number;
    shippingInsideLabel: string;
    shippingOutsideLabel: string;
    emptyCartHint: string;
    labels: {
      yourDetails: string;
      fullName: string;
      address: string;
      phone: string;
      shipping: string;
      chooseShipping: string;
      orderSummary: string;
      tableProduct: string;
      tableSubtotal: string;
      rowSubtotal: string;
      rowShipment: string;
      rowTotal: string;
    };
    media?: MaslamasLoittaShopSectionMedia;
  };
  cod: { title: string; body: string; media?: MaslamasLoittaShopSectionMedia };
  placeOrder: {
    confirmHint: string;
    buttonLabelPrefix: string;
    whatsappFootnote: string;
    /** When `privacyPolicyUrl` is set: text before the link + link label + URL (live-site style). */
    privacyLead?: string;
    privacyLinkLabel?: string;
    privacyPolicyUrl?: string;
    /** Fallback: one paragraph with no link (legacy / simple). */
    privacyNote?: string;
    media?: MaslamasLoittaShopSectionMedia;
  };
  trustBullets: [string, string, string];
  closing: {
    line1: string;
    line2: string;
    line3: string;
    liveChatLabel: string;
    media?: MaslamasLoittaShopSectionMedia;
  };
  footer: {
    copyrightEntity: string;
    creditLine: string;
  };
  whatsapp: {
    orderIntroTemplate: string;
    codClosing: string;
  };
};

const FUNNEL_SECTION_ID_ALLOWED = new Set<string>(MASLAMAS_LOITTA_SHOP_FUNNEL_SECTION_ORDER);

function str(v: unknown, fallback: string): string {
  return typeof v === "string" ? v : fallback;
}

function num(v: unknown, fallback: number): number {
  const n = typeof v === "number" ? v : typeof v === "string" ? Number(v) : NaN;
  return Number.isFinite(n) && n >= 0 && n <= 1_000_000 ? n : fallback;
}

function mergeMedia(raw: unknown): MaslamasLoittaShopSectionMedia | undefined {
  if (!raw || typeof raw !== "object") return undefined;
  const o = raw as Record<string, unknown>;
  const imageUrl = str(o.imageUrl, "").trim();
  const videoUrl = str(o.videoUrl, "").trim();
  const imageAlt = str(o.imageAlt, "").trim();
  const imageFit = o.imageFit === "contain" ? "contain" : "cover";
  const imagePosition = parseLandingImageObjectPosition(o.imagePosition);
  const width = o.width === "sm" || o.width === "full" ? o.width : "md";
  const aspect =
    o.aspect === "square" || o.aspect === "auto" || o.aspect === "4/3" ? o.aspect : "video";
  if (!imageUrl && !videoUrl) return undefined;
  return {
    ...(imageUrl ? { imageUrl } : {}),
    ...(videoUrl ? { videoUrl } : {}),
    ...(imageAlt ? { imageAlt } : {}),
    imageFit,
    ...(imagePosition ? { imagePosition } : {}),
    width,
    aspect,
  };
}

function sanitizeProductKey(k: string): string | null {
  const t = k.trim().toLowerCase().replace(/[^a-z0-9_-]/g, "");
  if (!t || t.length > 48) return null;
  return t;
}

function mergeProducts(raw: unknown, def: MaslamasLoittaShopProductLine[]): MaslamasLoittaShopProductLine[] {
  if (!Array.isArray(raw)) return def.map((p) => ({ ...p }));
  const out: MaslamasLoittaShopProductLine[] = [];
  const seen = new Set<string>();
  for (const row of raw) {
    if (!row || typeof row !== "object") continue;
    const o = row as Record<string, unknown>;
    const key = sanitizeProductKey(String(o.key ?? ""));
    if (!key || seen.has(key)) continue;
    seen.add(key);
    const name = str(o.name, "").trim() || def[out.length]?.name || "Product";
    const unitPrice = num(o.unitPrice, def[out.length]?.unitPrice ?? 0);
    const subtitle =
      typeof o.subtitle === "string" && o.subtitle.trim() ? o.subtitle.trim() : undefined;
    const imageUrl = str(o.imageUrl, "").trim();
    out.push({
      key,
      name,
      unitPrice,
      subtitle,
      ...(imageUrl ? { imageUrl } : {}),
    });
  }
  return out.length > 0 ? out : def.map((p) => ({ ...p }));
}

function mergeTestimonials(raw: unknown, def: MaslamasLoittaShopTestimonial[]): MaslamasLoittaShopTestimonial[] {
  if (!Array.isArray(raw)) return def.map((x) => ({ ...x }));
  const out: MaslamasLoittaShopTestimonial[] = [];
  for (const row of raw) {
    if (!row || typeof row !== "object") continue;
    const o = row as Record<string, unknown>;
    const screenshotUrl = str(o.screenshotUrl ?? o.reviewImageUrl, "").trim();
    const reviewFormatRaw = str(o.reviewFormat, "").trim();
    const reviewFormat =
      reviewFormatRaw === "screenshot" || reviewFormatRaw === "written" ? reviewFormatRaw : undefined;
    if (screenshotUrl) {
      const screenshotAlt = str(o.screenshotAlt, "").trim();
      const screenshotCaption = str(o.screenshotCaption, "").trim();
      const item: MaslamasLoittaShopTestimonial = {
        quote: "",
        author: "",
        screenshotUrl,
        ...(screenshotAlt ? { screenshotAlt } : {}),
        ...(screenshotCaption ? { screenshotCaption } : {}),
      };
      out.push(item);
      continue;
    }
    if (reviewFormat === "screenshot") {
      out.push({ quote: "", author: "", reviewFormat: "screenshot" });
      continue;
    }
    const quote = str(o.quote, "").trim();
    const author = str(o.author, "").trim();
    if (!quote) continue;
    const avatarUrl = str(o.avatarUrl, "").trim();
    const item: MaslamasLoittaShopTestimonial = { quote, author: author || "—" };
    if (avatarUrl) item.avatarUrl = avatarUrl;
    out.push(item);
  }
  return out.length > 0 ? out : def.map((x) => ({ ...x }));
}

function mergeHiddenSections(raw: unknown): MaslamasLoittaShopFunnelSectionId[] | undefined {
  if (!Array.isArray(raw)) return undefined;
  const seen = new Set<string>();
  const out: MaslamasLoittaShopFunnelSectionId[] = [];
  for (const x of raw) {
    if (typeof x !== "string") continue;
    const id = x.trim();
    if (!FUNNEL_SECTION_ID_ALLOWED.has(id) || seen.has(id)) continue;
    seen.add(id);
    out.push(id as MaslamasLoittaShopFunnelSectionId);
  }
  return out.length > 0 ? out : undefined;
}

function mergeNavItems(raw: unknown, def: MaslamasLoittaShopNavItem[]): MaslamasLoittaShopNavItem[] {
  if (!Array.isArray(raw)) return [...def];
  const out: MaslamasLoittaShopNavItem[] = [];
  for (const row of raw) {
    if (!row || typeof row !== "object") continue;
    const o = row as Record<string, unknown>;
    const label = str(o.label, "").trim();
    const sid = str(o.sectionId, "").trim();
    if (!label || !FUNNEL_SECTION_ID_ALLOWED.has(sid)) continue;
    out.push({ label, sectionId: sid as MaslamasLoittaShopFunnelSectionId });
  }
  return out.length > 0 ? out : [...def];
}

function mergeWhyIcon(raw: unknown): MaslamasLoittaShopWhyIcon | undefined {
  const v = typeof raw === "string" ? raw.trim() : "";
  if (v === "zap" || v === "user" || v === "undo" || v === "check") return v;
  return undefined;
}

function mergeWhyTriple(
  raw: unknown,
  def: [MaslamasLoittaShopWhyCard, MaslamasLoittaShopWhyCard, MaslamasLoittaShopWhyCard],
): [MaslamasLoittaShopWhyCard, MaslamasLoittaShopWhyCard, MaslamasLoittaShopWhyCard] {
  if (!Array.isArray(raw) || raw.length < 3) return structuredClone(def);
  const cards: MaslamasLoittaShopWhyCard[] = [];
  for (let i = 0; i < 3; i++) {
    const row = raw[i];
    if (!row || typeof row !== "object") cards.push(def[i]!);
    else {
      const o = row as Record<string, unknown>;
      const icon = mergeWhyIcon(o.icon) ?? def[i]!.icon;
      cards.push({
        title: str(o.title, def[i]!.title).trim() || def[i]!.title,
        body: str(o.body, def[i]!.body),
        ...(icon ? { icon } : {}),
      });
    }
  }
  return [cards[0]!, cards[1]!, cards[2]!];
}

function mergePackages(raw: unknown, def: MaslamasLoittaShopPackageCard[]): MaslamasLoittaShopPackageCard[] {
  if (!Array.isArray(raw)) return def.map((x) => ({ ...x, bullets: [...x.bullets] }));
  const out: MaslamasLoittaShopPackageCard[] = [];
  for (const row of raw) {
    if (!row || typeof row !== "object") continue;
    const o = row as Record<string, unknown>;
    const name = str(o.name, "").trim();
    const subtitle = str(o.subtitle, "").trim();
    const priceLine = str(o.priceLine, "").trim();
    if (!name || !priceLine) continue;
    const bulletsRaw = o.bullets;
    const bullets: string[] = [];
    if (Array.isArray(bulletsRaw)) {
      for (const b of bulletsRaw) {
        if (typeof b === "string" && b.trim()) bullets.push(b.trim());
      }
    }
    const imageUrl = str(o.imageUrl, "").trim();
    out.push({
      name,
      subtitle,
      priceLine,
      bullets: bullets.length > 0 ? bullets : ["১০০% কেমিক্যালমুক্ত", "হোম ডেলিভারি", "মানি-ব্যাক গ্যারান্টি"],
      ...(imageUrl ? { imageUrl } : {}),
    });
  }
  return out.length > 0 ? out : def.map((x) => ({ ...x, bullets: [...x.bullets] }));
}

function mergeSlideshowUrls(raw: unknown, max = 12): string[] | undefined {
  if (!Array.isArray(raw)) return undefined;
  const out: string[] = [];
  for (const x of raw) {
    if (typeof x !== "string") continue;
    const t = x.trim();
    if (t) out.push(t);
    if (out.length >= max) break;
  }
  return out.length > 0 ? out : undefined;
}

function mergeFeaturedIndex(raw: unknown, len: number): number | undefined {
  const n = typeof raw === "number" ? raw : typeof raw === "string" ? Number(raw) : NaN;
  if (!Number.isFinite(n) || len <= 0) return undefined;
  const i = Math.floor(n);
  if (i < 0 || i >= len) return undefined;
  return i;
}

function mergeCardMediaSide(raw: unknown): "left" | "right" | undefined {
  return raw === "right" ? "right" : raw === "left" ? "left" : undefined;
}

function mergeBullets(raw: unknown, def: string[]): string[] {
  if (!Array.isArray(raw)) return [...def];
  const out: string[] = [];
  for (const x of raw) {
    if (typeof x !== "string") continue;
    const t = x.trim();
    if (t) out.push(t);
  }
  return out.length > 0 ? out : [...def];
}

function mergeHeroLayout(raw: unknown): "card" | "banner" {
  return raw === "banner" ? "banner" : "card";
}

function mergeBannerOverlay(raw: unknown): "none" | "light" | "medium" | "strong" {
  const v = typeof raw === "string" ? raw.trim() : "";
  if (v === "none" || v === "light" || v === "strong") return v;
  return "medium";
}

function mergeBannerHeight(raw: unknown): "sm" | "md" | "lg" {
  const v = typeof raw === "string" ? raw.trim() : "";
  if (v === "sm" || v === "lg") return v;
  return "md";
}

function trustTriple(raw: unknown, def: [string, string, string]): [string, string, string] {
  const tb = Array.isArray(raw) ? (raw.filter((x) => typeof x === "string") as string[]) : [];
  if (tb.length >= 3) return [tb[0]!, tb[1]!, tb[2]!];
  if (tb.length === 2) return [tb[0]!, tb[1]!, def[2]];
  if (tb.length === 1) return [tb[0]!, def[1], def[2]];
  return [...def];
}

export const DEFAULT_MASLAMAS_LOITTA_SHOP_FUNNEL_CONFIG: MaslamasLoittaShopFunnelConfig = {
  version: 1,
  brandLabel: "Maslama",
  orderCtaLabel: "অর্ডার করুন",
  header: {
    navItems: [
      { label: "বিশেষত্ব", sectionId: "specialty" },
      { label: "প্যাকেজ", sectionId: "packages" },
      { label: "গ্যারান্টি", sectionId: "guarantee" },
      { label: "রিভিউ", sectionId: "testimonials" },
    ],
  },
  hero: {
    layout: "card",
    bannerOverlay: "medium",
    bannerHeight: "md",
    cardMediaSide: "left",
    eyebrow: "Maslama",
    title: "প্রিমিয়াম লইট্যা শুটকি",
    tagline: "আসল স্বাদের নিশ্চয়তা",
    body:
      "সম্পূর্ণ প্রাকৃতিকভাবে রোদে শুকানো, বড় ও মাংসল সাইজ। স্বাস্থ্যকর পরিবেশে প্রসেস করা প্রিমিয়াম লইট্যা শুটকি।",
    phoneDisplay: "+880 1815 472222",
  },
  specialty: {
    brandLine: "Maslama",
    title: "আমাদের বিশেষত্ব",
    footerLine: "সমুদ্র থেকে সরাসরি সংগ্রহ করা বাছাই করা লইট্যা শুটকি নিয়ে এলো {brand}",
    bullets: [
      "সরাসরি সমুদ্র থেকে তাজা",
      "১০০% ফ্রেশ ও নিরাপদ",
      "হাইজেনিক প্রসেসিং",
      "বড় ও মাংসল প্রিমিয়াম সাইজ",
    ],
  },
  productIntro: {
    title: "প্রিমিয়াম লইট্যা শুটকি",
    mediaSide: "right",
    body:
      "একদম বাছাই করা, বড় সাইজের মাংসল লইট্যা শুটকি।\n\nসমুদ্র থেকে সরাসরি সংগ্রহ করে সম্পূর্ণ প্রাকৃতিকভাবে, কড়া রোদে শুকানো — যেখানে পাবেন ১০০% আসল স্বাদ ও কোয়ালিটির নিশ্চয়তা।\n\n👉 স্বাদ, ঘ্রাণ আর কোয়ালিটি — সব কিছুতেই আলাদা",
  },
  whyChoose: {
    titleEn: "Why Choose Us",
    titleBn: "কেন আমাদের বেছে নেবেন?",
    subtitle: "",
    items: [
      { title: "প্রিমিয়াম কোয়ালিটি", body: "কোয়ালিটিতে কোনো আপস নেই — শুধু সেরা।", icon: "zap" },
      { title: "সন্তুষ্ট কাস্টমার", body: "সারা দেশে ডেলিভারি, শত শত খুশি কাস্টমার।", icon: "user" },
      { title: "সহজ রিটার্ন", body: "সমস্যা হলে সাথে সাথে সমাধান।", icon: "undo" },
    ],
  },
  guarantee: {
    titleEn: "Our Guarantee",
    title: "১০০% মানি-ব্যাক গ্যারান্টি",
    body: "আমাদের লইট্যা শুটকিতে কোনো কেমিক্যাল বা কৃত্রিমতার প্রমাণ পেলে— বিনা প্রশ্নে ১০০% মানি-ব্যাক।",
    accentLine: "কারণ, আপনার আস্থাই আমাদের সবচেয়ে বড় অর্জন।",
  },
  testimonials: {
    titleEn: "Customer Reviews",
    title: "আমাদের সম্মানিত কাস্টমারের রিভিউ",
    items: [
      {
        quote: "প্যাকেট খুলতেই সমুদ্রের গন্ধ — একদম আসল লইট্যা। Maslama-কে ধন্যবাদ।",
        author: "রুবাইয়া, ঢাকা",
      },
      {
        quote: "বড় সাইজ, পরিষ্কার প্যাকেজিং। COD-তে নিরাপদ ডেলিভারি।",
        author: "কামরুল, চট্টগ্রাম",
      },
    ],
  },
  packages: {
    sectionTitleEn: "Package",
    sectionTitle: "আমাদের প্যাকেজসমূহ",
    featuredIndex: 1,
    items: [
      {
        name: "প্রিমিয়াম লইট্টা ১",
        subtitle: "চিকন ও মাঝারি — মাথা ও লেজ ছাড়া",
        priceLine: "৳২০০০/১ কেজি",
        bullets: ["১০০% কেমিক্যালমুক্ত", "হোম ডেলিভারি", "মানি-ব্যাক গ্যারান্টি"],
      },
      {
        name: "প্রিমিয়াম লইট্টা ২",
        subtitle: "বড় সাইজ — মাথা ও লেজ ছাড়া",
        priceLine: "৳২১৫০/১ কেজি",
        bullets: ["১০০% কেমিক্যালমুক্ত", "হোম ডেলিভারি", "মানি-ব্যাক গ্যারান্টি"],
      },
      {
        name: "প্রিমিয়াম লইট্টা ৩",
        subtitle: "মাঝারি — মাথা ও লেজসহ",
        priceLine: "৳১৫০০/১ কেজি",
        bullets: ["১০০% কেমিক্যালমুক্ত", "হোম ডেলিভারি", "মানি-ব্যাক গ্যারান্টি"],
      },
      {
        name: "প্রিমিয়াম লইট্টা ৪",
        subtitle: "চিকন ও মাঝারি — মাথা ও লেজসহ",
        priceLine: "৳৯০০/৫০০ গ্রাম",
        bullets: ["১০০% কেমিক্যালমুক্ত", "হোম ডেলিভারি", "মানি-ব্যাক গ্যারান্টি"],
      },
    ],
  },
  midCta: {
    headline: "পরিবারের জন্য নিরাপদ ও আসল স্বাদের শুটকি",
    subline: "আজই অর্ডার করুন",
    callLabel: "Call করুন",
    whatsappLabel: "WhatsApp",
  },
  order: {
    sectionTitle: "আপনার পছন্দের পণ্যটি নির্বাচন করুন",
    productsSubtitle: "",
    products: [
      { key: "sku1", name: "1 Kg লইট্টা প্রিমিয়াম শুঁটকি চিকন,মাঝারি সাইজ -মাথা ও লেজছাড়া", unitPrice: 2000 },
      { key: "sku2", name: "500 গ্রাম প্রিমিয়াম লইট্টা শুঁটকি চিকন, মাঝারি সাইজ-মাথা ও লেজছাড়া", unitPrice: 1050 },
      { key: "sku3", name: "1 Kg লইট্টা শুঁটকি চিকন,মাঝারি সাইজ-মাথা,লেজসহ", unitPrice: 1800 },
      { key: "sku4", name: "500 গ্রাম লইট্টা শুঁটকি চিকন,মাঝারি সাইজ-মাথা,লেজসহ", unitPrice: 900 },
      { key: "sku5", name: "1 Kg লইট্টা প্রিমিয়াম শুঁটকি বড় সাইজ-মাথা ও লেজছাড়া", unitPrice: 2150 },
      { key: "sku6", name: "500 গ্রাম প্রিমিয়াম লইট্টা বড় সাইজ-মাথা ও লেজছাড়া", unitPrice: 1100 },
      { key: "sku7", name: "1Kg লইট্টা মাঝারি সাইজ-মাথা ও লেজ সহ", unitPrice: 1500 },
      { key: "sku8", name: "500 গ্রাম লইট্টা বড় সাইজ মাথা ও লেজ সহ", unitPrice: 980 },
      { key: "sku9", name: "1kg লইট্টা মোটা ,বড় সাইজ মাথা ও লেজ সহ", unitPrice: 1900 },
    ],
    shippingInsideBdt: 60,
    shippingOutsideBdt: 120,
    shippingInsideLabel: "ঢাকার ভিতরে",
    shippingOutsideLabel: "ঢাকার বাহিরে",
    emptyCartHint: "পণ্য নির্বাচন করতে + চাপুন; কমপক্ষে একটি লাইনে পরিমাণ ১ রাখুন",
    labels: {
      yourDetails: "আপনার তথ্য দিন",
      fullName: "আপনার নাম *",
      address: "আপনার ঠিকানা *",
      phone: "আপনার মেবাইল নাম্বার *",
      shipping: "Shipping",
      chooseShipping: "ডেলিভারি এলাকা",
      orderSummary: "বিস্তারিত বিল",
      tableProduct: "Product",
      tableSubtotal: "Subtotal",
      rowSubtotal: "Subtotal",
      rowShipment: "Shipment",
      rowTotal: "Total",
    },
  },
  cod: {
    title: "Cash on delivery",
    body: "Pay with cash upon delivery.",
  },
  placeOrder: {
    confirmHint: "অর্ডারটি কনফার্ম করতে নিচের বাটনটিতে ক্লিক করুন 👇",
    buttonLabelPrefix: "অর্ডার কনফার্ম করুন",
    whatsappFootnote: "WhatsApp-এ মেসেজ খুলবে — সেখানে পাঠিয়ে অর্ডার নিশ্চিত করুন।",
    privacyLead:
      "Your personal data will be used to process your order, support your experience throughout this website, and for other purposes described in our ",
    privacyLinkLabel: "privacy policy",
    privacyPolicyUrl: "https://maslamas.maslama.shop/?page_id=3",
  },
  trustBullets: ["১০০% কেমিক্যালমুক্ত", "হোম ডেলিভারি", "মানি-ব্যাক গ্যারান্টি"],
  closing: {
    line1: "পরিবারের জন্য নিরাপদ ও আসল স্বাদের শুটকি",
    line2: "আজই অর্ডার করুন",
    line3: "প্রয়োজনে হোয়াটস-এপে লাইভ চ্যাট করুন",
    liveChatLabel: "লাইভ চ্যাট",
  },
  footer: {
    copyrightEntity: "SnipOrder",
    creditLine: "Developed by 🧡 Team SnipOrder",
  },
  whatsapp: {
    orderIntroTemplate: "আসসালামু আলাইকুম, {brand} — লইট্যা শুটকি অর্ডার:",
    codClosing: "COD — ইন-শা-আল্লাহ।",
  },
};

export function parseMaslamasLoittaShopFunnelConfig(raw: unknown): MaslamasLoittaShopFunnelConfig {
  const d = DEFAULT_MASLAMAS_LOITTA_SHOP_FUNNEL_CONFIG;
  if (!raw || typeof raw !== "object") return structuredClone(d);
  const r = raw as Record<string, unknown>;

  const header = r.header && typeof r.header === "object" ? (r.header as Record<string, unknown>) : {};
  const hero = r.hero && typeof r.hero === "object" ? (r.hero as Record<string, unknown>) : {};
  const specialty =
    r.specialty && typeof r.specialty === "object" ? (r.specialty as Record<string, unknown>) : {};
  const productIntro =
    r.productIntro && typeof r.productIntro === "object" ? (r.productIntro as Record<string, unknown>) : {};
  const whyChoose =
    r.whyChoose && typeof r.whyChoose === "object" ? (r.whyChoose as Record<string, unknown>) : {};
  const guarantee =
    r.guarantee && typeof r.guarantee === "object" ? (r.guarantee as Record<string, unknown>) : {};
  const testimonials =
    r.testimonials && typeof r.testimonials === "object" ? (r.testimonials as Record<string, unknown>) : {};
  const packages =
    r.packages && typeof r.packages === "object" ? (r.packages as Record<string, unknown>) : {};
  const midCta = r.midCta && typeof r.midCta === "object" ? (r.midCta as Record<string, unknown>) : {};
  const order = r.order && typeof r.order === "object" ? (r.order as Record<string, unknown>) : {};
  const orderLabels =
    order.labels && typeof order.labels === "object" ? (order.labels as Record<string, unknown>) : {};
  const cod = r.cod && typeof r.cod === "object" ? (r.cod as Record<string, unknown>) : {};
  const placeOrder =
    r.placeOrder && typeof r.placeOrder === "object" ? (r.placeOrder as Record<string, unknown>) : {};
  const closing = r.closing && typeof r.closing === "object" ? (r.closing as Record<string, unknown>) : {};
  const footer = r.footer && typeof r.footer === "object" ? (r.footer as Record<string, unknown>) : {};
  const whatsapp =
    r.whatsapp && typeof r.whatsapp === "object" ? (r.whatsapp as Record<string, unknown>) : {};

  const hiddenSections = mergeHiddenSections(r.hiddenSections);

  return {
    version: 1,
    brandLabel: str(r.brandLabel, d.brandLabel).trim() || d.brandLabel,
    orderCtaLabel: str(r.orderCtaLabel, d.orderCtaLabel).trim() || d.orderCtaLabel,
    ...(hiddenSections ? { hiddenSections } : {}),
    header: {
      navItems: mergeNavItems(header.navItems, d.header.navItems),
      ...(mergeMedia(header.logoMedia) ? { logoMedia: mergeMedia(header.logoMedia) } : {}),
      ...(mergeMedia(header.media) ? { media: mergeMedia(header.media) } : {}),
    },
    hero: {
      layout: mergeHeroLayout(hero.layout),
      bannerOverlay: mergeBannerOverlay(hero.bannerOverlay),
      bannerHeight: mergeBannerHeight(hero.bannerHeight),
      cardMediaSide: mergeCardMediaSide(hero.cardMediaSide) ?? d.hero.cardMediaSide ?? "left",
      eyebrow: str(hero.eyebrow, d.hero.eyebrow ?? "").trim() || undefined,
      title: str(hero.title, d.hero.title).trim() || d.hero.title,
      tagline: str(hero.tagline, d.hero.tagline).trim() || d.hero.tagline,
      body: str(hero.body, d.hero.body),
      phoneDisplay: str(hero.phoneDisplay, d.hero.phoneDisplay),
      ...(mergeMedia(hero.media) ? { media: mergeMedia(hero.media) } : {}),
    },
    specialty: {
      brandLine: str(specialty.brandLine, d.specialty.brandLine).trim() || d.specialty.brandLine,
      title: str(specialty.title, d.specialty.title).trim() || d.specialty.title,
      footerLine: str(specialty.footerLine, d.specialty.footerLine),
      bullets: mergeBullets(specialty.bullets, d.specialty.bullets),
      ...(mergeMedia(specialty.media) ? { media: mergeMedia(specialty.media) } : {}),
    },
    productIntro: {
      title: str(productIntro.title, d.productIntro.title).trim() || d.productIntro.title,
      body: str(productIntro.body, d.productIntro.body),
      mediaSide: mergeCardMediaSide(productIntro.mediaSide) ?? d.productIntro.mediaSide ?? "right",
      ...(mergeMedia(productIntro.media) ? { media: mergeMedia(productIntro.media) } : {}),
    },
    whyChoose: {
      titleEn: str(whyChoose.titleEn, d.whyChoose.titleEn),
      titleBn: str(whyChoose.titleBn, d.whyChoose.titleBn),
      subtitle: str(whyChoose.subtitle, d.whyChoose.subtitle),
      items: mergeWhyTriple(whyChoose.items, d.whyChoose.items),
      ...(mergeMedia(whyChoose.media) ? { media: mergeMedia(whyChoose.media) } : {}),
    },
    guarantee: {
      titleEn: str(guarantee.titleEn, d.guarantee.titleEn),
      title: str(guarantee.title, d.guarantee.title).trim() || d.guarantee.title,
      body: str(guarantee.body, d.guarantee.body),
      accentLine: str(guarantee.accentLine, d.guarantee.accentLine ?? "").trim() || undefined,
      ...(mergeSlideshowUrls(guarantee.slideshowUrls)
        ? { slideshowUrls: mergeSlideshowUrls(guarantee.slideshowUrls) }
        : {}),
      ...(mergeMedia(guarantee.media) ? { media: mergeMedia(guarantee.media) } : {}),
    },
    testimonials: {
      titleEn: str(testimonials.titleEn, d.testimonials.titleEn),
      title: str(testimonials.title, d.testimonials.title).trim() || d.testimonials.title,
      items: mergeTestimonials(testimonials.items, d.testimonials.items),
      ...(mergeMedia(testimonials.media) ? { media: mergeMedia(testimonials.media) } : {}),
    },
    packages: (() => {
      const items = mergePackages(packages.items, d.packages.items);
      const fi =
        mergeFeaturedIndex(packages.featuredIndex, items.length) ??
        d.packages.featuredIndex ??
        0;
      return {
        sectionTitleEn: str(packages.sectionTitleEn, d.packages.sectionTitleEn),
        sectionTitle: str(packages.sectionTitle, d.packages.sectionTitle).trim() || d.packages.sectionTitle,
        featuredIndex: Math.min(Math.max(0, fi), Math.max(0, items.length - 1)),
        items,
        ...(mergeMedia(packages.media) ? { media: mergeMedia(packages.media) } : {}),
      };
    })(),
    midCta: {
      headline: str(midCta.headline, d.midCta.headline),
      subline: str(midCta.subline, d.midCta.subline),
      callLabel: str(midCta.callLabel, d.midCta.callLabel),
      whatsappLabel: str(midCta.whatsappLabel, d.midCta.whatsappLabel),
      ...(mergeMedia(midCta.media) ? { media: mergeMedia(midCta.media) } : {}),
    },
    order: {
      sectionTitle: str(order.sectionTitle, d.order.sectionTitle).trim() || d.order.sectionTitle,
      productsSubtitle: str(order.productsSubtitle, d.order.productsSubtitle),
      products: mergeProducts(order.products, d.order.products),
      shippingInsideBdt: num(order.shippingInsideBdt, d.order.shippingInsideBdt),
      shippingOutsideBdt: num(order.shippingOutsideBdt, d.order.shippingOutsideBdt),
      shippingInsideLabel: str(order.shippingInsideLabel, d.order.shippingInsideLabel),
      shippingOutsideLabel: str(order.shippingOutsideLabel, d.order.shippingOutsideLabel),
      emptyCartHint: str(order.emptyCartHint, d.order.emptyCartHint),
      labels: {
        yourDetails: str(orderLabels.yourDetails, d.order.labels.yourDetails),
        fullName: str(orderLabels.fullName, d.order.labels.fullName),
        address: str(orderLabels.address, d.order.labels.address),
        phone: str(orderLabels.phone, d.order.labels.phone),
        shipping: str(orderLabels.shipping, d.order.labels.shipping),
        chooseShipping: str(orderLabels.chooseShipping, d.order.labels.chooseShipping),
        orderSummary: str(orderLabels.orderSummary, d.order.labels.orderSummary),
        tableProduct: str(orderLabels.tableProduct, d.order.labels.tableProduct),
        tableSubtotal: str(orderLabels.tableSubtotal, d.order.labels.tableSubtotal),
        rowSubtotal: str(orderLabels.rowSubtotal, d.order.labels.rowSubtotal),
        rowShipment: str(orderLabels.rowShipment, d.order.labels.rowShipment),
        rowTotal: str(orderLabels.rowTotal, d.order.labels.rowTotal),
      },
      ...(mergeMedia(order.media) ? { media: mergeMedia(order.media) } : {}),
    },
    cod: {
      title: str(cod.title, d.cod.title),
      body: str(cod.body, d.cod.body),
      ...(mergeMedia(cod.media) ? { media: mergeMedia(cod.media) } : {}),
    },
    placeOrder: {
      confirmHint: str(placeOrder.confirmHint, d.placeOrder.confirmHint),
      buttonLabelPrefix: str(placeOrder.buttonLabelPrefix, d.placeOrder.buttonLabelPrefix),
      whatsappFootnote: str(placeOrder.whatsappFootnote, d.placeOrder.whatsappFootnote),
      privacyLead: str(placeOrder.privacyLead, d.placeOrder.privacyLead ?? ""),
      privacyLinkLabel: str(placeOrder.privacyLinkLabel, d.placeOrder.privacyLinkLabel ?? ""),
      privacyPolicyUrl: str(placeOrder.privacyPolicyUrl, d.placeOrder.privacyPolicyUrl ?? ""),
      privacyNote: str(placeOrder.privacyNote, d.placeOrder.privacyNote ?? ""),
      ...(mergeMedia(placeOrder.media) ? { media: mergeMedia(placeOrder.media) } : {}),
    },
    trustBullets: trustTriple(r.trustBullets, d.trustBullets),
    closing: {
      line1: str(closing.line1, d.closing.line1),
      line2: str(closing.line2, d.closing.line2),
      line3: str(closing.line3, d.closing.line3),
      liveChatLabel: str(closing.liveChatLabel, d.closing.liveChatLabel),
      ...(mergeMedia(closing.media) ? { media: mergeMedia(closing.media) } : {}),
    },
    footer: {
      copyrightEntity: str(footer.copyrightEntity, d.footer.copyrightEntity).trim() || d.footer.copyrightEntity,
      creditLine: str(footer.creditLine, d.footer.creditLine),
    },
    whatsapp: {
      orderIntroTemplate: str(whatsapp.orderIntroTemplate, d.whatsapp.orderIntroTemplate),
      codClosing: str(whatsapp.codClosing, d.whatsapp.codClosing),
    },
  };
}
