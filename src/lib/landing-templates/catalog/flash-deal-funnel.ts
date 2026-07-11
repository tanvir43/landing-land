import type { LandingTemplate } from "../types";

const id = "flash-deal-funnel";

const IMG = {
  hero: "https://images.unsplash.com/photo-1513885535751-8b9238bd345a?auto=format&fit=crop&w=1600&q=80",
  kitchen: "https://images.unsplash.com/photo-1574623452370-dd94835228e?auto=format&fit=crop&w=800&q=80",
  skincare: "https://images.unsplash.com/photo-1620916566392-75a4ca1b5daa?auto=format&fit=crop&w=800&q=80",
  gadget: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=800&q=80",
  gift: "https://images.unsplash.com/photo-1607082348824-0a96f2a4b9da?auto=format&fit=crop&w=800&q=80",
  problem:
    "https://images.unsplash.com/photo-1556742111-a301076d9d18?auto=format&fit=crop&w=1600&q=80",
} as const;

const template: LandingTemplate = {
  id,
  name: "Flash Deal Funnel",
  description:
    "High-momentum promo funnel: urgency strip, bundle rail, offer ladder, escalating proof, and sticky COD bar — built for F-commerce flash deals.",
  tier: "free",
  productPlan: "regular",
  category: "store-campaign",
  previewImage: `/templates/${id}.svg`,
  theme: {
    primary: "#1d4ed8",
    accent: "#ea580c",
    bgStyle: "light",
    defaultLocale: "bn",
    fontDisplay: "sans",
  },
  defaultLocale: "bn",
  blocksByLocale: {
    bn: [
      {
        id: `tpl_${id}_bn_hero`,
        type: "hero",
        sourceKey: "hero",
        eyebrow: "কম্বো প্যাক · সীমিত স্টক",
        heading: "একসাথে নিলে সাধারণত সস্তা পড়ে",
        sub: "গ্যাজেট · বিউটি · কিচেন — COD যেখানে পাঠাই · অর্ডারের পর হোয়াটসঅ্যাপে কনফার্ম।",
        ctaLabel: "অর্ডার করুন",
        layout: "stacked",
        overlay: "light",
        bannerUrl: IMG.hero,
        bannerObjectFit: "cover",
      },
      {
        id: `tpl_${id}_bn_urgency`,
        type: "metrics",
        sourceKey: "urgency-strip",
        items: [
          { value: "২৪", suffix: "ঘণ্টা", label: "ডিসপ্যাচ টার্গেট" },
          { value: "কম্বো", label: "আলাদা কিনলে বেশি খরচ" },
          { value: "COD", label: "ক্যাশ অন ডেলিভারি" },
        ],
      },
      {
        id: `tpl_${id}_bn_compare`,
        type: "comparison",
        sourceKey: "offer-compare",
        heading: "বান্ডেল নিলে কী বেশি পাবেন",
        columns: [
          { label: "আমাদের কম্বো", isUs: true },
          { label: "আলাদা কিনলে", isUs: false },
        ],
        rows: [
          { feature: "মূল্য স্তর / সাশ্রয়", values: [true, false] },
          { feature: "ফ্রি ডেলিভারি ট্রিগার", values: [true, false] },
          { feature: "হোয়াটসঅ্যাপ অর্ডার ট্র্যাক", values: [true, false] },
          { feature: "রিটার্ন উইন্ডো (যেখানে প্রযোজ্য)", values: [true, false] },
        ],
      },
      {
        id: `tpl_${id}_bn_bundles`,
        type: "package-grid",
        sourceKey: "bundles",
        heading: "ট্রেন্ডিং কম্বো ও হট পিক",
        items: [
          {
            icon: "🔥",
            title: "কিচেন স্টার্টার প্যাক",
            body: "৳১,৮৯০\nমিনি চপার + স্টোরেজ সেট · লিমিটেড",
            imageUrl: IMG.kitchen,
          },
          {
            icon: "✨",
            title: "স্কিনকেয়ার ডুও",
            body: "৳১,২৯০\nসিরাম + ক্লিনজার · সিজনাল ডিল",
            imageUrl: IMG.skincare,
          },
          {
            icon: "⚡",
            title: "গ্যাজেট বান্ডেল",
            body: "৳২,১৯৯\nইয়ারবাড + ওয়াচ স্ট্র্যাপ · কম্বো প্রাইস",
            imageUrl: IMG.gadget,
          },
          {
            icon: "🎁",
            title: "গিফট কম্বো",
            body: "৳৯৯০\n২ ইন ১ · স্টক কম",
            imageUrl: IMG.gift,
          },
        ],
      },
      {
        id: `tpl_${id}_bn_social`,
        type: "testimonials",
        sourceKey: "social-proof",
        heading: "কয়েকটা রিভিউ",
        items: [
          {
            name: "সাদিয়া · ঢাকা",
            body: "কম্বো তুলনায় আলাদা কিনলে বেশি খরচ হতো। COD এ পেয়েছি ২ দিনের মধ্যে।",
            rating: 5,
          },
          {
            name: "রাফি · চট্টগ্রাম",
            body: "হোয়াটসঅ্যাপে কনফার্ম দ্রুত। পণ্য এক্সপেক্টেশন মতোই।",
            rating: 5,
          },
          {
            name: "নুসরাত · সিলেট",
            body: "কম্বোটা ঠিকই লেগেছে। দামও ঠিক মনে হয়েছে।",
            rating: 5,
          },
        ],
      },
      {
        id: `tpl_${id}_bn_problem`,
        type: "image-text",
        sourceKey: "problem-solution",
        side: "left",
        heading: "আলাদা কিনলে বেশি লাগে",
        body:
          "আলাদা আলাদা অর্ডার করলে ডেলিভারি চার্জ ও দাম দুটোই বাড়ে।\nকম্বো প্যাকে একসাথে নিলে সাধারণত কম পড়ে — স্টক থাকলে পাঠাই।",
        imageUrl: IMG.problem,
        imageObjectFit: "cover",
      },
      {
        id: `tpl_${id}_bn_ladder`,
        type: "usecases",
        sourceKey: "offer-ladder",
        heading: "আরও উচ্চ ইউনিট মানে আরও সাশ্রয়",
        items: [
          {
            title: "১ সেট",
            body: "এন্ট্রি ডিল — দ্রুত চেকআউট, সাশ্রয় শুরু।",
          },
          {
            title: "২ সেট",
            body: "হাউসহোল্ড / গিফট — পার ইউনিট দাম কমে।",
          },
          {
            title: "৩+ সেট",
            body: "রিসেলার বা ফ্যামিলি স্টক — সেরা ইউনিট ইকোনমি।",
          },
        ],
      },
      {
        id: `tpl_${id}_bn_trust_close`,
        type: "metrics",
        sourceKey: "trust-close",
        heading: "চেকআউটের আগে শেষ ট্রাস্ট চেক",
        items: [
          { value: "অরিজিনাল", label: "স্টক সোর্স" },
          { value: "হিউম্যান", label: "সাপোর্ট" },
          { value: "৭", suffix: "দিন", label: "রিটার্ন উইন্ডো" },
        ],
      },
      {
        id: `tpl_${id}_bn_checkout`,
        type: "checkout",
        sourceKey: "checkout",
        heading: "অর্ডার ফর্ম",
        layout: "inline",
      },
      {
        id: `tpl_${id}_bn_last`,
        type: "cta",
        sourceKey: "last-push",
        heading: "এখনও দ্বিধা?",
        body: "হোয়াটসঅ্যাপে জিজ্ঞেস করুন — দ্রুত রিপ্লাই পাবেন।",
        ctaLabel: "চেকআউটে যান",
      },
    ],
    en: [
      {
        id: `tpl_${id}_en_hero`,
        type: "hero",
        sourceKey: "hero",
        eyebrow: "Combo packs · limited stock",
        heading: "Buying together usually costs less",
        sub: "Gadgets · beauty · kitchen — COD where we deliver · WhatsApp confirmation after order.",
        ctaLabel: "Place order",
        layout: "stacked",
        overlay: "light",
        bannerUrl: IMG.hero,
        bannerObjectFit: "cover",
      },
      {
        id: `tpl_${id}_en_urgency`,
        type: "metrics",
        sourceKey: "urgency-strip",
        items: [
          { value: "24", suffix: "h", label: "Dispatch target" },
          { value: "Combo", label: "vs buying separate" },
          { value: "COD", label: "Cash on delivery" },
        ],
      },
      {
        id: `tpl_${id}_en_compare`,
        type: "comparison",
        sourceKey: "offer-compare",
        heading: "What you gain with the bundle",
        columns: [
          { label: "Our combo", isUs: true },
          { label: "Buying separately", isUs: false },
        ],
        rows: [
          { feature: "Price tier / savings", values: [true, false] },
          { feature: "Free delivery threshold", values: [true, false] },
          { feature: "WhatsApp order tracking", values: [true, false] },
          { feature: "Returns window (where applicable)", values: [true, false] },
        ],
      },
      {
        id: `tpl_${id}_en_bundles`,
        type: "package-grid",
        sourceKey: "bundles",
        heading: "Trending combos & hot picks",
        items: [
          {
            icon: "🔥",
            title: "Kitchen starter pack",
            body: "৳1,890\nMini chopper + storage · limited",
            imageUrl: IMG.kitchen,
          },
          {
            icon: "✨",
            title: "Skincare duo",
            body: "৳1,290\nSerum + cleanser · seasonal",
            imageUrl: IMG.skincare,
          },
          {
            icon: "⚡",
            title: "Gadget bundle",
            body: "৳2,199\nEarbuds + strap · combo price",
            imageUrl: IMG.gadget,
          },
          {
            icon: "🎁",
            title: "Gift combo",
            body: "৳990\n2-in-1 · low stock",
            imageUrl: IMG.gift,
          },
        ],
      },
      {
        id: `tpl_${id}_en_social`,
        type: "testimonials",
        sourceKey: "social-proof",
        heading: "A few reviews",
        items: [
          {
            name: "Sadia · Dhaka",
            body: "Separate pieces would’ve cost more. COD arrived within two days.",
            rating: 5,
          },
          {
            name: "Rafi · Chattogram",
            body: "WhatsApp confirmation was fast. Product matched expectations.",
            rating: 5,
          },
          {
            name: "Nusrat · Sylhet",
            body: "Combo was fine. Price felt fair.",
            rating: 5,
          },
        ],
      },
      {
        id: `tpl_${id}_en_problem`,
        type: "image-text",
        sourceKey: "problem-solution",
        side: "left",
        heading: "Separate buys cost more",
        body:
          "Ordering items one by one adds delivery and price.\nCombo packs usually work out cheaper — when stock is available.",
        imageUrl: IMG.problem,
        imageObjectFit: "cover",
      },
      {
        id: `tpl_${id}_en_ladder`,
        type: "usecases",
        sourceKey: "offer-ladder",
        heading: "Higher quantity — deeper unit economics",
        items: [
          {
            title: "1 set",
            body: "Entry deal — fastest checkout, savings start here.",
          },
          {
            title: "2 sets",
            body: "Household / gifting — per-unit price drops.",
          },
          {
            title: "3+ sets",
            body: "Family stock / reseller — best unit economy.",
          },
        ],
      },
      {
        id: `tpl_${id}_en_trust_close`,
        type: "metrics",
        sourceKey: "trust-close",
        heading: "Final trust pass before checkout",
        items: [
          { value: "Authentic", label: "Sourced stock" },
          { value: "Human", label: "Support" },
          { value: "7", suffix: "day", label: "Returns window" },
        ],
      },
      {
        id: `tpl_${id}_en_checkout`,
        type: "checkout",
        sourceKey: "checkout",
        heading: "Order form",
        layout: "inline",
      },
      {
        id: `tpl_${id}_en_last`,
        type: "cta",
        sourceKey: "last-push",
        heading: "Still deciding?",
        body: "Ping us on WhatsApp — we reply fast.",
        ctaLabel: "Go to checkout",
      },
    ],
  },
};

export default template;
