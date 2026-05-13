import type { LandingTemplate } from "../types";

const id = "flash-deal-funnel";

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
        eyebrow: "ফ্ল্যাশ ডিল · সীমিত সময়",
        heading: "কম্বো অফারে সাশ্রয় — আজই লক করুন, COD তে নিন",
        sub: "ট্রেন্ডিং গ্যাজেট · বিউটি · কিচেন — দ্রুত কনফার্মেশন · সারা বাংলাদেশ ডেলিভারি যেখানে সাপোর্ট করি।",
        ctaLabel: "এখনই অর্ডার করুন",
        layout: "stacked",
        overlay: "light",
      },
      {
        id: `tpl_${id}_bn_urgency`,
        type: "metrics",
        sourceKey: "urgency-strip",
        items: [
          { value: "২৪", suffix: "ঘণ্টা", label: "ডিসপ্যাচ টার্গেট" },
          { value: "১২০০+", label: "গত ৭ দিনে বিক্রি" },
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
          },
          {
            icon: "✨",
            title: "স্কিনকেয়ার ডুও",
            body: "৳১,২৯০\nসিরাম + ক্লিনজার · সিজনাল ডিল",
          },
          {
            icon: "⚡",
            title: "গ্যাজেট বান্ডেল",
            body: "৳২,১৯৯\nইয়ারবাড + ওয়াচ স্ট্র্যাপ · কম্বো প্রাইস",
          },
          {
            icon: "🎁",
            title: "গিফট কম্বো",
            body: "৳৯৯০\n২ ইন ১ · স্টক কম",
          },
        ],
      },
      {
        id: `tpl_${id}_bn_social`,
        type: "testimonials",
        sourceKey: "social-proof",
        heading: "গ্রাহকদের রিভিউ — চাপ বাড়ছে, কারণ অফার রিয়েল",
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
            body: "স্টক কম দেখে দ্রুত অর্ডার দিয়েছিলাম। ভালো ভ্যালু।",
            rating: 5,
          },
        ],
      },
      {
        id: `tpl_${id}_bn_problem`,
        type: "image-text",
        sourceKey: "problem-solution",
        side: "left",
        heading: "দাম বাড়ছে · একসাথে নিলে পকেট বাঁচে",
        body:
          "সমস্যা: আলাদা আলাদা নিলে শিপিং ও প্রাইচ দুটোই লাগে।\nসমাধান: আমাদের ফ্ল্যাশ বান্ডেলে একসাথে নিন — সাশ্রয় + দ্রুত হ্যান্ডওভার।",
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
        heading: "COD দিয়ে অর্ডার সিল করুন",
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
        eyebrow: "Flash deal · limited window",
        heading: "Combo savings — lock today, pay COD on delivery",
        sub: "Trending gadgets · beauty · kitchen — fast confirmation · nationwide where supported.",
        ctaLabel: "Order now",
        layout: "stacked",
        overlay: "light",
      },
      {
        id: `tpl_${id}_en_urgency`,
        type: "metrics",
        sourceKey: "urgency-strip",
        items: [
          { value: "24", suffix: "h", label: "Dispatch target" },
          { value: "1200+", label: "Sold last 7 days" },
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
          },
          {
            icon: "✨",
            title: "Skincare duo",
            body: "৳1,290\nSerum + cleanser · seasonal",
          },
          {
            icon: "⚡",
            title: "Gadget bundle",
            body: "৳2,199\nEarbuds + strap · combo price",
          },
          {
            icon: "🎁",
            title: "Gift combo",
            body: "৳990\n2-in-1 · low stock",
          },
        ],
      },
      {
        id: `tpl_${id}_en_social`,
        type: "testimonials",
        sourceKey: "social-proof",
        heading: "Buyer noise is rising — because the offer is real",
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
            body: "Saw low stock and moved quickly. Solid value.",
            rating: 5,
          },
        ],
      },
      {
        id: `tpl_${id}_en_problem`,
        type: "image-text",
        sourceKey: "problem-solution",
        side: "left",
        heading: "Prices creep · bundles compress cost",
        body:
          "Problem: buying one-by-one stacks shipping + retail creep.\nSolution: flash bundle pricing — savings + faster handoff.",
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
        heading: "Seal it with COD",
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
