/**
 * Editable copy for the public Sniporder marketing homepage (`/`).
 * Stored on `SiteSettings.showcaseMarketing` (same JSON blob as featured-section overrides).
 */

export type MarketingHomepageCopy = {
  navSignIn: string;
  heroPill: string;
  heroHeadlineLead: string;
  heroHeadlineAccent: string;
  heroDescription: string;
  heroCtaPrimary: string;
  heroCtaSecondary: string;
  trust1: string;
  trust2: string;
  trust3: string;
  templatesEyebrow: string;
  templatesTitle: string;
  templatesDesc: string;
  featuresTitle: string;
  featuresDesc: string;
  workflow1Title: string;
  workflow1Desc: string;
  workflow2Title: string;
  workflow2Desc: string;
  workflow3Title: string;
  workflow3Desc: string;
  workflow4Title: string;
  workflow4Desc: string;
  /** Pricing packages section (after features). */
  packagesTitle: string;
  packagesSubtitle: string;
  packagesSeeAll: string;
  packagesOfferBadge: string;
  pkgRegularName: string;
  pkgRegularPrice: string;
  pkgRegularPeriod: string;
  pkgRegularBlurb: string;
  pkgRegularCta: string;
  pkgRegularF1: string;
  pkgRegularF2: string;
  pkgRegularF3: string;
  pkgRegularF4: string;
  pkgRegularF5: string;
  pkgRegularF6: string;
  pkgStandardName: string;
  pkgStandardPrice: string;
  pkgStandardPeriod: string;
  pkgStandardBlurb: string;
  pkgStandardCta: string;
  pkgStandardF1: string;
  pkgStandardF2: string;
  pkgStandardF3: string;
  pkgStandardF4: string;
  pkgStandardF5: string;
  pkgStandardF6: string;
  pkgPremiumName: string;
  pkgPremiumPrice: string;
  pkgPremiumPeriod: string;
  pkgPremiumBlurb: string;
  pkgPremiumCta: string;
  pkgPremiumF1: string;
  pkgPremiumF2: string;
  pkgPremiumF3: string;
  pkgPremiumF4: string;
  pkgPremiumF5: string;
  pkgPremiumF6: string;
  pkgCustomName: string;
  pkgCustomPrice: string;
  pkgCustomPeriod: string;
  pkgCustomBlurb: string;
  pkgCustomCta: string;
  pkgCustomF1: string;
  pkgCustomF2: string;
  pkgCustomF3: string;
  pkgCustomF4: string;
  pkgCustomF5: string;
  pkgCustomF6: string;
  /** Live-example / featured storefront (also edited by ShowcaseFeaturedStorefrontForm). */
  sectionEyebrow: string;
  headline: string;
  body: string;
  visitStorefrontCta: string;
  cardEyebrow: string;
  cardTitle: string;
  cardSubtitle: string;
  liveExampleAdminCta: string;
  liveStat1Label: string;
  liveStat1Value: string;
  liveStat2Label: string;
  liveStat2Value: string;
  liveStat3Label: string;
  liveStat3Value: string;
  bottomTitle: string;
  bottomDesc: string;
  bottomCtaPrimary: string;
  bottomCtaSecondary: string;
  footerBrand: string;
  /** Use `{year}` placeholder for the current year. */
  footerCopyright: string;
};

export const MARKETING_HOMEPAGE_COPY_KEYS = [
  "navSignIn",
  "heroPill",
  "heroHeadlineLead",
  "heroHeadlineAccent",
  "heroDescription",
  "heroCtaPrimary",
  "heroCtaSecondary",
  "trust1",
  "trust2",
  "trust3",
  "templatesEyebrow",
  "templatesTitle",
  "templatesDesc",
  "featuresTitle",
  "featuresDesc",
  "workflow1Title",
  "workflow1Desc",
  "workflow2Title",
  "workflow2Desc",
  "workflow3Title",
  "workflow3Desc",
  "workflow4Title",
  "workflow4Desc",
  "packagesTitle",
  "packagesSubtitle",
  "packagesSeeAll",
  "packagesOfferBadge",
  "pkgRegularName",
  "pkgRegularPrice",
  "pkgRegularPeriod",
  "pkgRegularBlurb",
  "pkgRegularCta",
  "pkgRegularF1",
  "pkgRegularF2",
  "pkgRegularF3",
  "pkgRegularF4",
  "pkgRegularF5",
  "pkgRegularF6",
  "pkgStandardName",
  "pkgStandardPrice",
  "pkgStandardPeriod",
  "pkgStandardBlurb",
  "pkgStandardCta",
  "pkgStandardF1",
  "pkgStandardF2",
  "pkgStandardF3",
  "pkgStandardF4",
  "pkgStandardF5",
  "pkgStandardF6",
  "pkgPremiumName",
  "pkgPremiumPrice",
  "pkgPremiumPeriod",
  "pkgPremiumBlurb",
  "pkgPremiumCta",
  "pkgPremiumF1",
  "pkgPremiumF2",
  "pkgPremiumF3",
  "pkgPremiumF4",
  "pkgPremiumF5",
  "pkgPremiumF6",
  "pkgCustomName",
  "pkgCustomPrice",
  "pkgCustomPeriod",
  "pkgCustomBlurb",
  "pkgCustomCta",
  "pkgCustomF1",
  "pkgCustomF2",
  "pkgCustomF3",
  "pkgCustomF4",
  "pkgCustomF5",
  "pkgCustomF6",
  "sectionEyebrow",
  "headline",
  "body",
  "visitStorefrontCta",
  "cardEyebrow",
  "cardTitle",
  "cardSubtitle",
  "liveExampleAdminCta",
  "liveStat1Label",
  "liveStat1Value",
  "liveStat2Label",
  "liveStat2Value",
  "liveStat3Label",
  "liveStat3Value",
  "bottomTitle",
  "bottomDesc",
  "bottomCtaPrimary",
  "bottomCtaSecondary",
  "footerBrand",
  "footerCopyright",
] as const satisfies ReadonlyArray<keyof MarketingHomepageCopy>;

export type MarketingHomepageCopyKey = (typeof MARKETING_HOMEPAGE_COPY_KEYS)[number];

const MAX_FIELD_LEN = 2_000;

export function defaultMarketingHomepageCopy(displayName = "Sniporder"): MarketingHomepageCopy {
  return {
    navSignIn: "সাইন ইন",
    heroPill: "Meta Pixel • CAPI • Custom Domain • COD",
    heroHeadlineLead: "হাই-কনভার্টিং ল্যান্ডিং পেজ",
    heroHeadlineAccent: "বিল্ডার",
    heroDescription: "ক্লিক করেই কাস্টমাইজ করুন আর লঞ্চ করে ফেলুন মিনিটেই",
    heroCtaPrimary: "টেমপ্লেট ব্রাউজ করুন",
    heroCtaSecondary: "শুরু করুন",
    trust1: "No Coding",
    trust2: "Ready Templates",
    trust3: "Bangladesh Friendly",
    templatesEyebrow: "সব টেমপ্লেট",
    templatesTitle: "আপনার পণ্যের জন্য টেমপ্লেট বেছে নিন",
    templatesDesc:
      "প্রতিটার লাইভ প্রিভিউ আর দাম দেখে নিন। যেটা ভালো লাগে, সেটা দিয়েই ল্যান্ডিং পেজ বানানো শুরু করতে পারবেন।",
    featuresTitle: "ল্যান্ডিং পেজ থেকে অর্ডার — সবকিছু এক প্ল্যাটফর্মে",
    featuresDesc:
      "কনভার্শন-ফোকাসড ল্যান্ডিং বানান, Meta Pixel ও GA4 দিয়ে ট্র্যাক করুন, COD অর্ডার ও WhatsApp চেকআউট — Sniporder-এ কোডিং ছাড়াই শুরু করুন।",
    workflow1Title: "Landing Page",
    workflow1Desc: "Professional landing page\n৫ মিনিটে তৈরি করুন।",
    workflow2Title: "Meta Pixel + CAPI",
    workflow2Desc: "Pixel এবং Conversion API\nসহজে যুক্ত করুন।",
    workflow3Title: "Collect Orders",
    workflow3Desc: "Landing Page ও Facebook\nথেকে অর্ডার সংগ্রহ করুন।",
    workflow4Title: "CRM + WhatsApp",
    workflow4Desc: "Customer follow-up\nএক জায়গা থেকে পরিচালনা করুন।",
    packagesTitle: "Choose your plan",
    packagesSubtitle:
      "আপনার ব্যবসার জন্য সঠিক প্ল্যান বেছে নিন — ল্যান্ডিং পেজ, অর্ডার ও WhatsApp সব একসাথে।",
    packagesSeeAll: "No credit card required.",
    packagesOfferBadge: "Popular",
    pkgRegularName: "Regular",
    pkgRegularPrice: "৳2,990",
    pkgRegularPeriod: "/ month",
    pkgRegularBlurb: "স্টার্টারদের জন্য সেরা শুরু — দ্রুত ল্যান্ডিং লঞ্চ করুন।",
    pkgRegularCta: "Get started",
    pkgRegularF1: "১টি রেডি টেমপ্লেট",
    pkgRegularF2: "COD অর্ডার ফর্ম",
    pkgRegularF3: "WhatsApp চেকআউট",
    pkgRegularF4: "Meta Pixel স্ট্যান্ডার্ড",
    pkgRegularF5: "বেসিক অর্ডার ম্যানেজমেন্ট",
    pkgRegularF6: "ইমেইল সাপোর্ট",
    pkgStandardName: "Standard",
    pkgStandardPrice: "৳4,990",
    pkgStandardPeriod: "/ month",
    pkgStandardBlurb: "সবচেয়ে জনপ্রিয় প্ল্যান — গ্রোথ টিমের জন্য।",
    pkgStandardCta: "Get started",
    pkgStandardF1: "সব স্ট্যান্ডার্ড টেমপ্লেট",
    pkgStandardF2: "Custom domain সাপোর্ট",
    pkgStandardF3: "Meta Pixel + CAPI",
    pkgStandardF4: "GA4 ট্র্যাকিং",
    pkgStandardF5: "CRM + লিড ম্যানেজমেন্ট",
    pkgStandardF6: "প্রায়োরিটি সাপোর্ট",
    pkgPremiumName: "Premium",
    pkgPremiumPrice: "৳7,990",
    pkgPremiumPeriod: "/ month",
    pkgPremiumBlurb: "স্কেল-আপ টিম ও এজেন্সির জন্য সম্পূর্ণ এক্সেস।",
    pkgPremiumCta: "Get started",
    pkgPremiumF1: "সব প্রিমিয়াম টেমপ্লেট",
    pkgPremiumF2: "আনলিমিটেড ল্যান্ডিং পেজ",
    pkgPremiumF3: "Advanced CAPI + Pixel",
    pkgPremiumF4: "মাল্টি-পণ্য / আপসেল",
    pkgPremiumF5: "হোয়াইট-লেবেল ব্র্যান্ডিং",
    pkgPremiumF6: "ডেডিকেটেড সাপোর্ট",
    pkgCustomName: "Custom Development",
    pkgCustomPrice: "Custom",
    pkgCustomPeriod: "quote",
    pkgCustomBlurb: "বিজনেস-স্পেসিফিক সলিউশন — প্রয়োজন অনুযায়ী বিল্ট।",
    pkgCustomCta: "Get started",
    pkgCustomF1: "কাস্টম ডিজাইন ও ডেভেলপমেন্ট",
    pkgCustomF2: "বিজনেস ওয়ার্কফ্লো ইন্টিগ্রেশন",
    pkgCustomF3: "কাস্টম চেকআউট / পেমেন্ট",
    pkgCustomF4: "API ও থার্ড-পার্টি কানেক্ট",
    pkgCustomF5: "অন-বোর্ডিং ও ট্রেনিং",
    pkgCustomF6: "স্ল্যাক / ভয়েস সাপোর্ট",
    sectionEyebrow: "Sniporder-এ ইতিমধ্যে চলমান একটি আসল টেন্যান্ট",
    headline: `${displayName} — এই প্ল্যাটফর্মেই লাইভ একটি স্টোরফ্রন্ট`,
    body: `${displayName} শুধু ডেমো নয়—Sniporder-এ চলা একটি আসল ব্যবসা। একই ল্যান্ডিং পেজ, COD চেকআউট ও WhatsApp হ্যান্ডঅফ আপনিও ব্যবহার করতে পারেন।`,
    visitStorefrontCta: `${displayName} স্টোরফ্রন্ট দেখুন`,
    cardEyebrow: "লাইভ টেন্যান্ট · Sniporder",
    cardTitle: displayName,
    cardSubtitle: "আসল প্রোডাক্ট ল্যান্ডিং · COD · WhatsApp",
    liveExampleAdminCta: "টেন্যান্ট অ্যাডমিন সাইন ইন",
    liveStat1Label: "Storefront",
    liveStat1Value: "Live",
    liveStat2Label: "Checkout",
    liveStat2Value: "COD",
    liveStat3Label: "Channel",
    liveStat3Value: "WhatsApp",
    bottomTitle: "টেমপ্লেট দিয়ে আজই শুরু করুন",
    bottomDesc:
      "নতুন করে ডিজাইন ভাবার দরকার নেই। একটা টেমপ্লেট বেছে নিলেই ল্যান্ডিং পেজ, COD আর WhatsApp রেডি—আপনি শুধু আপনার পণ্য আর অফার বসিয়ে দিন।",
    bottomCtaPrimary: "টেমপ্লেট দিয়ে শুরু করুন",
    bottomCtaSecondary: "যোগাযোগ করুন",
    footerBrand: "Sniporder",
    footerCopyright: "© {year} Sniporder",
  };
}

export function parseMarketingHomepageCopy(raw: unknown): Partial<MarketingHomepageCopy> {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return {};
  const src = raw as Record<string, unknown>;
  const out: Partial<MarketingHomepageCopy> = {};
  for (const key of MARKETING_HOMEPAGE_COPY_KEYS) {
    const v = src[key];
    if (typeof v === "string" && v.trim() !== "") {
      out[key] = v.trim().slice(0, MAX_FIELD_LEN);
    }
  }
  return out;
}

export function resolveMarketingHomepageCopy(
  raw: unknown,
  displayName = "Sniporder",
): MarketingHomepageCopy {
  const defaults = defaultMarketingHomepageCopy(displayName);
  const overrides = parseMarketingHomepageCopy(raw);
  return { ...defaults, ...overrides };
}

/** Persistable JSON: only keys that differ from the defaults for this display name. */
export function serializeMarketingHomepageCopy(
  copy: MarketingHomepageCopy,
  displayName = "Sniporder",
): Record<string, string> {
  const defaults = defaultMarketingHomepageCopy(displayName);
  const out: Record<string, string> = {};
  for (const key of MARKETING_HOMEPAGE_COPY_KEYS) {
    const value = String(copy[key] ?? "").trim().slice(0, MAX_FIELD_LEN);
    if (!value) continue;
    if (value !== defaults[key]) out[key] = value;
  }
  return out;
}

export function formatMarketingCopyright(template: string, year = new Date().getFullYear()): string {
  return template.replace(/\{year\}/g, String(year));
}

export function normalizeMarketingHomepageCopyInput(
  raw: unknown,
): { value: Record<string, string> } | { error: string } {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
    return { error: "marketingHomepageCopy must be an object." };
  }
  const src = raw as Record<string, unknown>;
  const out: Record<string, string> = {};
  for (const key of MARKETING_HOMEPAGE_COPY_KEYS) {
    if (!(key in src)) continue;
    const v = src[key];
    if (v == null) continue;
    if (typeof v !== "string") {
      return { error: `${key} must be a string.` };
    }
    const trimmed = v.trim().slice(0, MAX_FIELD_LEN);
    if (trimmed) out[key] = trimmed;
  }
  return { value: out };
}
