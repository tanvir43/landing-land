/**
 * Editable copy + pricing for the `bd-taal-patali-funnel` bespoke layout.
 * Stored on `LandingPage.funnelConfig` as JSON; unknown keys are ignored.
 */

import type { LandingImageObjectPosition } from "./landing-image-display";
import { parseLandingImageObjectPosition } from "./landing-image-display";
import type { TaalPataliFunnelSectionId } from "./taal-patali-funnel-sections";
import { TAAL_PATALI_FUNNEL_SECTION_ORDER } from "./taal-patali-funnel-sections";

/** Optional image + video per funnel section (URLs from CDN, Shopify Files, etc.). */
export type TaalPataliFunnelSectionMedia = {
  imageUrl?: string;
  imageAlt?: string;
  /** YouTube (youtube.com / youtu.be / shorts) or direct .mp4 / .webm link */
  videoUrl?: string;
  /** How the image fills its frame */
  imageFit?: "cover" | "contain";
  /** Focal alignment when cropping (`cover`) or letterboxing (`contain`). */
  imagePosition?: LandingImageObjectPosition;
  /** Max width of the media block */
  width?: "sm" | "md" | "full";
  /** Aspect ratio of the media frame */
  aspect?: "video" | "square" | "auto" | "4/3";
};

export type TaalPataliFunnelFaqItem = { q: string; a: string };
export type TaalPataliFunnelTestimonial = {
  quote: string;
  author: string;
  /** Small client photo URL (stamp / profile) shown beside the quote. */
  avatarUrl?: string;
  /**
   * When set, the card shows this image (e.g. WhatsApp / Messenger review screenshot)
   * instead of the quote + avatar layout.
   */
  screenshotUrl?: string;
  screenshotAlt?: string;
  /** Optional line under the screenshot (e.g. source or date). */
  screenshotCaption?: string;
  /**
   * Admin UI: keep "screenshot" row while URL is still empty. Omitted on public parse output when not needed.
   */
  reviewFormat?: "written" | "screenshot";
};

/** True when this item should render as a chat-screenshot card (public funnel). */
export function testimonialIsScreenshot(t: TaalPataliFunnelTestimonial): boolean {
  return Boolean(t.screenshotUrl?.trim());
}
export type TaalPataliFunnelProductLine = {
  /** Stable id for qty state (e.g. patali, jhoola). */
  key: string;
  name: string;
  unitPrice: number;
  /** Shown under the title in the card; defaults to `name` when empty. */
  subtitle?: string;
  /** Optional thumbnail in order grid (Maslamas loitta shop funnel). */
  imageUrl?: string;
};

export type TaalPataliFunnelConfig = {
  version: 1;
  brandLabel: string;
  /** Sticky header + in-section CTAs. */
  orderCtaLabel: string;
  /**
   * When non-empty, those funnel layout sections are omitted on the live page
   * (saved with the landing; same IDs as settings / preview).
   */
  hiddenSections?: TaalPataliFunnelSectionId[];
  hero: {
    title: string;
    bodyLine1: string;
    bodyBold: string;
    bodyLine2: string;
    media?: TaalPataliFunnelSectionMedia;
  };
  why: { title: string; body: string; media?: TaalPataliFunnelSectionMedia };
  nutrition: { title: string; body: string; media?: TaalPataliFunnelSectionMedia };
  testimonials: {
    title: string;
    items: TaalPataliFunnelTestimonial[];
    media?: TaalPataliFunnelSectionMedia;
  };
  faq: {
    title: string;
    subtitle: string;
    items: TaalPataliFunnelFaqItem[];
    media?: TaalPataliFunnelSectionMedia;
  };
  pricing: {
    strikethroughLine: string;
    offerHeadline: string;
    offerCaption: string;
    media?: TaalPataliFunnelSectionMedia;
  };
  order: {
    sectionTitle: string;
    productsSubtitle: string;
    media?: TaalPataliFunnelSectionMedia;
    products: TaalPataliFunnelProductLine[];
    /** Nationwide delivery in ৳ (number). */
    shippingBdt: number;
    emptyCartHint: string;
    labels: {
      yourDetails: string;
      fullName: string;
      address: string;
      phone: string;
      shipping: string;
      shippingLinePrefix: string;
      orderSummary: string;
      tableProduct: string;
      tableSubtotal: string;
      rowSubtotal: string;
      rowShipment: string;
      rowTotal: string;
    };
  };
  cod: { title: string; body: string; media?: TaalPataliFunnelSectionMedia };
  placeOrder: {
    confirmHint: string;
    buttonLabelPrefix: string;
    whatsappFootnote: string;
    media?: TaalPataliFunnelSectionMedia;
  };
  trustBullets: [string, string];
  closing: {
    line1: string;
    line2: string;
    line3: string;
    liveChatLabel: string;
    media?: TaalPataliFunnelSectionMedia;
  };
  footer: {
    copyrightEntity: string;
    creditLine: string;
  };
  whatsapp: {
    /** First line of the prefilled order message. Use {brand} for brandLabel. */
    orderIntroTemplate: string;
    codClosing: string;
  };
};

export const DEFAULT_TAAL_PATALI_FUNNEL_CONFIG: TaalPataliFunnelConfig = {
  version: 1,
  brandLabel: "Maslama",
  orderCtaLabel: "অর্ডার করুন",
  hero: {
    title: "তাল পাটালি ও ঝোলা গুড় — Maslama",
    bodyLine1:
      "কোনো কৃত্তিমতা, ক্যামিকেল ছাড়া প্রকৃতির এই দান আমরা শুধু প্রক্রিয়াকরণ শেষে প্যাকেজিং করে আপনার ঠিকানায় পাঠিয়ে দিবো।",
    bodyBold: "এটি আমাদের ওয়াদা 💛",
    bodyLine2: "",
  },
  why: {
    title: "কেনো আমাদের গুড় সেরা?",
    body:
      "নওগা জেলার নিয়ামতপুর, বাংলাদেশের একটি ঐতিহ্যবাহী অঞ্চল, যেখানে প্রাকৃতিকভাবে জন্ম নেয় অসংখ্য তাল গাছ। এখানকার মাটি, আবহাওয়া এবং পরিবেশ তাল রসকে করে তোলে স্বাদে ও গুণে অনন্য। প্রজন্মের পর প্রজন্ম ধরে এখানকার অভিজ্ঞ কারিগররা ভোরের সতেজ তাল রস সংগ্রহ করে তৈরি করেন প্রিমিয়াম তাল পাটালি গুড় এবং খাঁটি তালের ঝোলা গুড়।",
  },
  nutrition: {
    title: "পুষ্টিবিদের দৃষ্টিতে",
    body:
      "প্রাকৃতিক খাবারের মধ্যে লুকিয়ে থাকে আসল পুষ্টি। নিয়ামতপুরের তাল গুড় সেই পুষ্টির একটি উৎকৃষ্ট উৎস, যা স্বাদ ও স্বাস্থ্যের সুন্দর সমন্বয়।",
  },
  testimonials: {
    title: "গ্রাহকদের অভিজ্ঞতা",
    items: [
      {
        quote:
          "প্যাকেট খুলতেই তালের গন্ধ — খেয়ে মনে হয়েছে একদম গ্রামের বাড়ির গুড়। Maslama-কে ধন্যবাদ।",
        author: "রুবাইয়া, ঢাকা",
      },
      {
        quote: "ঝোলা গুড় দিয়ে ভাত খাইয়েছি বাচ্চাকে, খুব পছন্দ করেছে। COD-তে নিরাপদ ডেলিভারি।",
        author: "কামরুল, চট্টগ্রাম",
      },
    ],
  },
  faq: {
    title: "সাধারণ জিজ্ঞাসা",
    subtitle: "আপনার প্রশ্নের উত্তর",
    items: [
      {
        q: "গুড়ে কি চিনি বা রং মেশানো থাকে?",
        a: "একদমই না। আমাদের গুড় ১০০% তাল গাছের রস থেকে তৈরি, এতে কোনো চিনি বা কৃত্রিম রং নেই।",
      },
      {
        q: "তালের ঝোলা গুড় কি বাচ্চাদের খাওয়ানো যাবে?",
        a: "জি, অবশ্যই। আমাদের গুড় সম্পূর্ণ অর্গানিক ও কেমিক্যালমুক্ত হওয়ায় এটি বাচ্চাদের জন্য নিরাপদ ও পুষ্টিকর।",
      },
      {
        q: "তালের পাটালি কি দীর্ঘদিন ভালো থাকে?",
        a: "জি, শুকনো স্থানে বা ফ্রিজে রাখলে পাটালির স্বাদ ও ঘ্রাণ অনেকদিন পর্যন্ত একদম ঠিক থাকে।",
      },
      {
        q: "আপনাদের গুড়ের বিশেষত্ব কী?",
        a: "আমাদের গুড় পুষ্টিবিদের সরাসরি তত্ত্বাবধানে একদম ঐতিহ্যবাহী উপায়ে প্রস্তুত করা হয়, যা শতভাগ বিশুদ্ধ।",
      },
    ],
  },
  pricing: {
    strikethroughLine: "রেগুলার মূল্য ৫৮০ টাকা",
    offerHeadline: "অফার মূল্য ৪৮০ টাকা",
    offerCaption: "প্রতি ১ কেজি প্যাক",
  },
  order: {
    sectionTitle: "প্যাকেজ বেছে অর্ডার করুন",
    productsSubtitle: "Your Products",
    products: [
      { key: "patali", name: "তাল পাটালি - 1 KG", unitPrice: 480 },
      { key: "jhoola", name: "তালের ঝোলা গুড় - 1 KG", unitPrice: 480 },
    ],
    shippingBdt: 100,
    emptyCartHint: "কমপক্ষে একটি পণ্যের পরিমাণ ১ বা তার বেশি রাখুন",
    labels: {
      yourDetails: "আপনার তথ্য",
      fullName: "Full Name *",
      address: "Address *",
      phone: "Phone Number (Whatsapp) *",
      shipping: "Shipping",
      shippingLinePrefix: "সারাদেশে ডেলিভারি চার্জ:",
      orderSummary: "আপনার অর্ডারের তথ্য",
      tableProduct: "Product",
      tableSubtotal: "Subtotal",
      rowSubtotal: "Subtotal",
      rowShipment: "Shipment",
      rowTotal: "Total",
    },
  },
  cod: {
    title: "ক্যাশ অন ডেলিভারি (COD)",
    body: "প্রডাক্ট হাতে পেয়ে মূল্য পরিশোধ করবো, ইন-শা-আল্লাহ।",
  },
  placeOrder: {
    confirmHint: "অর্ডারটি কনফার্ম করতে নিচের বাটনটিতে ক্লিক করুন 👇",
    buttonLabelPrefix: "অর্ডারটি প্লেস করুন",
    whatsappFootnote: "WhatsApp-এ মেসেজ খুলবে — সেখানে পাঠিয়ে অর্ডার নিশ্চিত করুন।",
  },
  trustBullets: ["১০০% প্রাকৃতিক", "ক্যাশ অন ডেলিভারি"],
  closing: {
    line1: "বিশুদ্ধতায় ভরা আমাদের প্রতিটি প্রডাক্ট",
    line2: "নির্দিধায় অর্ডার করুন, পন্য বুঝে নিয়ে মূল্য পরিশোধ করুন",
    line3: "প্রয়োজনে হোয়াটস-এপে লাইভ চ্যাট করুন",
    liveChatLabel: "লাইভ চ্যাট",
  },
  footer: {
    copyrightEntity: "SnipOrder",
    creditLine: "Developed by 🧡 Team SnipOrder",
  },
  whatsapp: {
    orderIntroTemplate: "আসসালামু আলাইকুম, {brand} — তাল পাটালি / ঝোলা গুড় অর্ডার:",
    codClosing: "COD — ইন-শা-আল্লাহ।",
  },
};

/** YouTube / YouTube Shorts → nocookie embed URL, or null. */
export function youtubeEmbedUrlFromInput(input: string): string | null {
  const raw = input.trim();
  if (!raw) return null;
  try {
    const u = new URL(raw);
    const host = u.hostname.replace(/^www\./, "");
    if (host === "youtu.be") {
      const id = u.pathname.replace(/^\//, "").split("/")[0];
      return id ? `https://www.youtube-nocookie.com/embed/${id}` : null;
    }
    if (host.includes("youtube.com")) {
      const v = u.searchParams.get("v");
      if (v) return `https://www.youtube-nocookie.com/embed/${v}`;
      const embed = u.pathname.match(/\/embed\/([^/?]+)/);
      if (embed?.[1]) return `https://www.youtube-nocookie.com/embed/${embed[1]}`;
      const shorts = u.pathname.match(/\/shorts\/([^/?]+)/);
      if (shorts?.[1]) return `https://www.youtube-nocookie.com/embed/${shorts[1]}`;
    }
  } catch {
    return null;
  }
  return null;
}

export function isLikelyDirectVideoUrl(url: string): boolean {
  return /\.(mp4|webm|ogg)(\?|#|$)/i.test(url.trim());
}

function str(v: unknown, fallback: string): string {
  return typeof v === "string" ? v : fallback;
}

function mergeMedia(raw: unknown): TaalPataliFunnelSectionMedia | undefined {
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

function num(v: unknown, fallback: number): number {
  const n = typeof v === "number" ? v : typeof v === "string" ? Number(v) : NaN;
  return Number.isFinite(n) && n >= 0 && n <= 1_000_000 ? n : fallback;
}

function sanitizeProductKey(k: string): string | null {
  const t = k.trim().toLowerCase().replace(/[^a-z0-9_-]/g, "");
  if (!t || t.length > 48) return null;
  return t;
}

function mergeProducts(raw: unknown): TaalPataliFunnelProductLine[] {
  const def = DEFAULT_TAAL_PATALI_FUNNEL_CONFIG.order.products;
  if (!Array.isArray(raw)) return def.map((p) => ({ ...p }));
  const out: TaalPataliFunnelProductLine[] = [];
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

function mergeFaq(raw: unknown): TaalPataliFunnelFaqItem[] {
  const def = DEFAULT_TAAL_PATALI_FUNNEL_CONFIG.faq.items;
  if (!Array.isArray(raw)) return def.map((x) => ({ ...x }));
  const out: TaalPataliFunnelFaqItem[] = [];
  for (const row of raw) {
    if (!row || typeof row !== "object") continue;
    const o = row as Record<string, unknown>;
    const q = str(o.q, "").trim();
    const a = str(o.a, "").trim();
    if (!q || !a) continue;
    out.push({ q, a });
  }
  return out.length > 0 ? out : def.map((x) => ({ ...x }));
}

function mergeTestimonials(raw: unknown): TaalPataliFunnelTestimonial[] {
  const def = DEFAULT_TAAL_PATALI_FUNNEL_CONFIG.testimonials.items;
  if (!Array.isArray(raw)) return def.map((x) => ({ ...x }));
  const out: TaalPataliFunnelTestimonial[] = [];
  for (const row of raw) {
    if (!row || typeof row !== "object") continue;
    const o = row as Record<string, unknown>;
    const screenshotUrl = str(o.screenshotUrl ?? o.reviewImageUrl, "").trim();
    const reviewFormatRaw = str(o.reviewFormat, "").trim();
    const reviewFormat =
      reviewFormatRaw === "screenshot" || reviewFormatRaw === "written"
        ? reviewFormatRaw
        : undefined;
    if (screenshotUrl) {
      const screenshotAlt = str(o.screenshotAlt, "").trim();
      const screenshotCaption = str(o.screenshotCaption, "").trim();
      const item: TaalPataliFunnelTestimonial = {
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
    const item: TaalPataliFunnelTestimonial = { quote, author: author || "—" };
    if (avatarUrl) item.avatarUrl = avatarUrl;
    out.push(item);
  }
  return out.length > 0 ? out : def.map((x) => ({ ...x }));
}

const FUNNEL_SECTION_ID_ALLOWED = new Set<string>(TAAL_PATALI_FUNNEL_SECTION_ORDER);

function mergeHiddenSections(raw: unknown): TaalPataliFunnelSectionId[] | undefined {
  if (!Array.isArray(raw)) return undefined;
  const seen = new Set<string>();
  const out: TaalPataliFunnelSectionId[] = [];
  for (const x of raw) {
    if (typeof x !== "string") continue;
    const id = x.trim();
    if (!FUNNEL_SECTION_ID_ALLOWED.has(id) || seen.has(id)) continue;
    seen.add(id);
    out.push(id as TaalPataliFunnelSectionId);
  }
  return out.length > 0 ? out : undefined;
}

/** Deep-merge `raw` JSON from DB onto catalog defaults. */
export function parseTaalPataliFunnelConfig(raw: unknown): TaalPataliFunnelConfig {
  const d = DEFAULT_TAAL_PATALI_FUNNEL_CONFIG;
  if (!raw || typeof raw !== "object") return structuredClone(d);
  const r = raw as Record<string, unknown>;

  const hero = r.hero && typeof r.hero === "object" ? (r.hero as Record<string, unknown>) : {};
  const why = r.why && typeof r.why === "object" ? (r.why as Record<string, unknown>) : {};
  const nutrition =
    r.nutrition && typeof r.nutrition === "object" ? (r.nutrition as Record<string, unknown>) : {};
  const testimonials =
    r.testimonials && typeof r.testimonials === "object"
      ? (r.testimonials as Record<string, unknown>)
      : {};
  const faq = r.faq && typeof r.faq === "object" ? (r.faq as Record<string, unknown>) : {};
  const pricing =
    r.pricing && typeof r.pricing === "object" ? (r.pricing as Record<string, unknown>) : {};
  const order = r.order && typeof r.order === "object" ? (r.order as Record<string, unknown>) : {};
  const labels =
    order.labels && typeof order.labels === "object"
      ? (order.labels as Record<string, unknown>)
      : {};
  const cod = r.cod && typeof r.cod === "object" ? (r.cod as Record<string, unknown>) : {};
  const placeOrder =
    r.placeOrder && typeof r.placeOrder === "object" ? (r.placeOrder as Record<string, unknown>) : {};
  const closing =
    r.closing && typeof r.closing === "object" ? (r.closing as Record<string, unknown>) : {};
  const footer = r.footer && typeof r.footer === "object" ? (r.footer as Record<string, unknown>) : {};
  const whatsapp =
    r.whatsapp && typeof r.whatsapp === "object" ? (r.whatsapp as Record<string, unknown>) : {};

  const tb = Array.isArray(r.trustBullets)
    ? (r.trustBullets.filter((x) => typeof x === "string") as string[])
    : [];
  const trustBullets: [string, string] =
    tb.length >= 2
      ? [tb[0]!, tb[1]!]
      : tb.length === 1
        ? [tb[0]!, d.trustBullets[1]]
        : [d.trustBullets[0], d.trustBullets[1]];

  const hiddenSections = mergeHiddenSections(r.hiddenSections);

  return {
    version: 1,
    brandLabel: str(r.brandLabel, d.brandLabel).trim() || d.brandLabel,
    orderCtaLabel: str(r.orderCtaLabel, d.orderCtaLabel).trim() || d.orderCtaLabel,
    ...(hiddenSections ? { hiddenSections } : {}),
    hero: {
      title: str(hero.title, d.hero.title).trim() || d.hero.title,
      bodyLine1: str(hero.bodyLine1, d.hero.bodyLine1),
      bodyBold: str(hero.bodyBold, d.hero.bodyBold),
      bodyLine2: str(hero.bodyLine2, d.hero.bodyLine2),
      ...(mergeMedia(hero.media) ? { media: mergeMedia(hero.media) } : {}),
    },
    why: {
      title: str(why.title, d.why.title).trim() || d.why.title,
      body: str(why.body, d.why.body),
      ...(mergeMedia(why.media) ? { media: mergeMedia(why.media) } : {}),
    },
    nutrition: {
      title: str(nutrition.title, d.nutrition.title).trim() || d.nutrition.title,
      body: str(nutrition.body, d.nutrition.body),
      ...(mergeMedia(nutrition.media) ? { media: mergeMedia(nutrition.media) } : {}),
    },
    testimonials: {
      title: str(testimonials.title, d.testimonials.title).trim() || d.testimonials.title,
      items: mergeTestimonials(testimonials.items),
      ...(mergeMedia(testimonials.media) ? { media: mergeMedia(testimonials.media) } : {}),
    },
    faq: {
      title: str(faq.title, d.faq.title).trim() || d.faq.title,
      subtitle: str(faq.subtitle, d.faq.subtitle),
      items: mergeFaq(faq.items),
      ...(mergeMedia(faq.media) ? { media: mergeMedia(faq.media) } : {}),
    },
    pricing: {
      strikethroughLine: str(pricing.strikethroughLine, d.pricing.strikethroughLine),
      offerHeadline: str(pricing.offerHeadline, d.pricing.offerHeadline),
      offerCaption: str(pricing.offerCaption, d.pricing.offerCaption),
      ...(mergeMedia(pricing.media) ? { media: mergeMedia(pricing.media) } : {}),
    },
    order: {
      sectionTitle: str(order.sectionTitle, d.order.sectionTitle).trim() || d.order.sectionTitle,
      productsSubtitle: str(order.productsSubtitle, d.order.productsSubtitle),
      ...(mergeMedia(order.media) ? { media: mergeMedia(order.media) } : {}),
      products: mergeProducts(order.products),
      shippingBdt: num(order.shippingBdt, d.order.shippingBdt),
      emptyCartHint: str(order.emptyCartHint, d.order.emptyCartHint),
      labels: {
        yourDetails: str(labels.yourDetails, d.order.labels.yourDetails),
        fullName: str(labels.fullName, d.order.labels.fullName),
        address: str(labels.address, d.order.labels.address),
        phone: str(labels.phone, d.order.labels.phone),
        shipping: str(labels.shipping, d.order.labels.shipping),
        shippingLinePrefix: str(labels.shippingLinePrefix, d.order.labels.shippingLinePrefix),
        orderSummary: str(labels.orderSummary, d.order.labels.orderSummary),
        tableProduct: str(labels.tableProduct, d.order.labels.tableProduct),
        tableSubtotal: str(labels.tableSubtotal, d.order.labels.tableSubtotal),
        rowSubtotal: str(labels.rowSubtotal, d.order.labels.rowSubtotal),
        rowShipment: str(labels.rowShipment, d.order.labels.rowShipment),
        rowTotal: str(labels.rowTotal, d.order.labels.rowTotal),
      },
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
      ...(mergeMedia(placeOrder.media) ? { media: mergeMedia(placeOrder.media) } : {}),
    },
    trustBullets,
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
