import type { LandingTemplate } from "../types";

const id = "conversion-story-funnel";

const IMG = {
  hero: "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?auto=format&fit=crop&w=1600&q=80",
  problem:
    "https://images.unsplash.com/photo-1556742111-a301076d9d18?auto=format&fit=crop&w=1200&q=80",
  solution:
    "https://images.unsplash.com/photo-1606787366850-de6330128bfc?auto=format&fit=crop&w=1500&q=80",
  packStarter:
    "https://images.unsplash.com/photo-1607082348824-0a96f2a4b9da?auto=format&fit=crop&w=1080&q=80",
  packFamily:
    "https://images.unsplash.com/photo-1586201375761-838a006a7118?auto=format&fit=crop&w=1080&q=80",
  packTrial:
    "https://images.unsplash.com/photo-1606787366850-de6330128bfc?auto=format&fit=crop&w=1080&q=80",
} as const;

const template: LandingTemplate = {
  id,
  name: "Conversion Story Funnel",
  description:
    "Standard-tier story commerce for Facebook traffic — problem to product to order, with calm checkout and mobile-friendly pacing.",
  tier: "free",
  productPlan: "standard",
  category: "store-campaign",
  previewImage: `/templates/${id}.svg`,
  theme: {
    primary: "#1a1a2e",
    accent: "#c45c26",
    bgStyle: "light",
    defaultLocale: "bn",
    fontDisplay: "serif",
  },
  defaultLocale: "bn",
  blocksByLocale: {
    bn: [
      {
        id: `tpl_${id}_bn_hero`,
        type: "hero",
        sourceKey: "hero",
        eyebrow: "অনলাইনে কেনাকাটায় বিশ্বাস হারিয়েছেন?",
        heading: "পণ্য মিলবে কিনা — আগে সেটাই পরিষ্কার করি",
        sub:
          "ছবি, লেবেল, ব্যবহারের নিয়ম আগে দেখানো হয়। মন হলে অর্ডার — না হলে হোয়াটসঅ্যাপে জিজ্ঞেস করুন, চাপ নেই।",
        ctaLabel: "অর্ডার করুন",
        secondaryCtaLabel: "সমস্যাটা পড়ুন",
        layout: "stacked",
        overlay: "medium",
        bannerUrl: IMG.hero,
        bannerObjectFit: "cover",
      },
      {
        id: `tpl_${id}_bn_problem`,
        type: "image-text",
        sourceKey: "problem-amplify",
        side: "left",
        heading: "এই জিনিসগুলো পরিচিত লাগে?",
        body:
          "অনলাইনে অর্ডার দিয়ে পণ্য আলাদা পাওয়া, ডেলিভারি দেরি, বা হোয়াটসঅ্যাপে কেউ জবাব না দেওয়া — এগুলো সাধারণ অভিযোগ।\n\nআমরা সেটাই ঠিক করার চেষ্টা করি: আগে পরিষ্কার তথ্য, তারপর প্যাক, তারপর ডেলিভারি।",
        imageUrl: IMG.problem,
        imageObjectFit: "cover",
      },
      {
        id: `tpl_${id}_bn_solution`,
        type: "image-text",
        sourceKey: "solution-reveal",
        side: "right",
        heading: "যে পণ্যটা আমরা পাঠাই",
        body:
          "ছোট ব্যাচে আনা, হাতে প্যাক, লেবেলে তারিখ ও ব্যবহারের নিয়ম বাংলায়।\n\nকোনো রহস্য নেই — যা বলি, প্যাকেটে সেটাই থাকে। সন্দেহ থাকলে আগে মেসেজ করুন।",
        imageUrl: IMG.solution,
        imageObjectFit: "cover",
      },
      {
        id: `tpl_${id}_bn_transformation`,
        type: "comparison",
        sourceKey: "transformation",
        heading: "আগে যা হতো · এখন যা চেষ্টা করি",
        subheading: "গ্যারান্টি নয় — আমাদের নিয়ম ও সেবা।",
        columns: [
          { label: "আগে (অনেক দোকান)", isUs: false },
          { label: "আমাদের কাছে", isUs: true },
        ],
        rows: [
          { feature: "ছবি আর পণ্য মিলে না", values: [true, false] },
          { feature: "ডেলিভারি বা রিপ্লাই দেরি", values: [true, false] },
          { feature: "লেবেল ও প্যাকিং পরিষ্কার", values: [false, true] },
          { feature: "COD যেখানে দিই · হোয়াটসঅ্যাপে জবাব", values: [false, true] },
        ],
      },
      {
        id: `tpl_${id}_bn_mechanism`,
        type: "bullet-list",
        sourceKey: "trust-mechanism",
        heading: "কীভাবে কাজ করে — সংক্ষেপে",
        items: [
          "উৎস আমরা চিনি — বড় ড্রাম বা অজানা বাল্ক নয়",
          "প্যাক করার সময় তারিখ ও ব্যাচ লেবেলে লেখা",
          "ব্যবহারের নিয়ম বাংলায় — প্রশ্ন থাকলে হোয়াটসঅ্যাপ",
        ],
      },
      {
        id: `tpl_${id}_bn_social`,
        type: "testimonials",
        sourceKey: "social-proof",
        heading: "কয়েকজন গ্রাহক যা লিখেছেন",
        asideCaption: "সংক্ষিপ্ত মেসেজ",
        items: [
          {
            name: "নাজমা · ঢাকা",
            body: "প্যাকেট ঠিকমতো এসেছে। COD দিয়েছিলাম, সমস্যা হয়নি।",
            rating: 5,
          },
          {
            name: "ইমরান · চট্টগ্রাম",
            body: "আগে অন্য জায়গা থেকে নিয়েছিলাম, এবার পণ্য মিলেছে। রিপ্লাইও পেয়েছি।",
            rating: 5,
          },
          {
            name: "রুমা · সিলেট",
            body: "দুই দিনে পেয়েছি। লেবেল দেখে ব্যবহার করা সহজ ছিল।",
            rating: 5,
          },
        ],
      },
      {
        id: `tpl_${id}_bn_offer`,
        type: "package-grid",
        sourceKey: "offer-stack",
        heading: "প্যাকেজ ও দাম",
        subheading: "একটা দিয়ে শুরু করুন — বাকিগুলো পরে বেছে নিতে পারেন।",
        items: [
          {
            title: "স্টার্টার প্যাক",
            body: "জনপ্রিয়\nআগে ৳১,৮৯০\nএখন ৳১,২৯০\nCOD · সিলড প্যাক",
            imageUrl: IMG.packStarter,
            imageObjectFit: "cover",
          },
          {
            title: "ফ্যামিলি প্যাক",
            body: "আগে ৳২,৯৯০\nএখন ৳২,১৯০\nবেশি পরিমাণ · ডেলিভারি চার্জ কমে (যেখানে প্রযোজ্য)",
            imageUrl: IMG.packFamily,
            imageObjectFit: "cover",
          },
          {
            title: "ছোট সাইজ (ট্রায়াল)",
            body: "৳৬৯০\nপ্রথমবার দেখতে চাইলে · স্টক সীমিত হতে পারে",
            imageUrl: IMG.packTrial,
            imageObjectFit: "cover",
          },
        ],
      },
      {
        id: `tpl_${id}_bn_urgency`,
        type: "metrics",
        sourceKey: "urgency-layer",
        items: [
          { value: "২–৪", suffix: "দিন", label: "সিটির ভিতরে ডেলিভারি (সাধারণত)" },
          { value: "COD", label: "যেখানে সেবা দিই" },
          { value: "সিল", label: "প্যাক · তারিখ লেবেলে" },
        ],
      },
      {
        id: `tpl_${id}_bn_checkout`,
        type: "checkout",
        sourceKey: "checkout",
        heading: "অর্ডার ফর্ম",
        layout: "inline",
        ribbonHeading: "নিরাপদ ফর্ম · কার্ড সংরক্ষণ করি না",
      },
    ],
    en: [
      {
        id: `tpl_${id}_en_hero`,
        type: "hero",
        sourceKey: "hero",
        eyebrow: "Tired of online orders that disappoint?",
        heading: "We show the product clearly — then you decide",
        sub:
          "Photos, labels, and how to use it — upfront. Order when it feels right, or message us first. No pressure.",
        ctaLabel: "Place order",
        secondaryCtaLabel: "Read the problem section",
        layout: "stacked",
        overlay: "medium",
        bannerUrl: IMG.hero,
        bannerObjectFit: "cover",
      },
      {
        id: `tpl_${id}_en_problem`,
        type: "image-text",
        sourceKey: "problem-amplify",
        side: "left",
        heading: "Sound familiar?",
        body:
          "Getting a different item than the photo, slow delivery, or no reply on WhatsApp — common complaints.\n\nWe try to fix that: clear info first, then pack, then handover.",
        imageUrl: IMG.problem,
        imageObjectFit: "cover",
      },
      {
        id: `tpl_${id}_en_solution`,
        type: "image-text",
        sourceKey: "solution-reveal",
        side: "right",
        heading: "What we actually send",
        body:
          "Small batches, hand-packed, dates and instructions in plain language.\n\nWhat we describe is what is in the pack. Message us if anything is unclear before you buy.",
        imageUrl: IMG.solution,
        imageObjectFit: "cover",
      },
      {
        id: `tpl_${id}_en_transformation`,
        type: "comparison",
        sourceKey: "transformation",
        heading: "What buyers often face · what we aim for",
        subheading: "Not a miracle claim — our process and service.",
        columns: [
          { label: "Often elsewhere", isUs: false },
          { label: "With us", isUs: true },
        ],
        rows: [
          { feature: "Product does not match photos", values: [true, false] },
          { feature: "Slow delivery or slow replies", values: [true, false] },
          { feature: "Clear labels and packing", values: [false, true] },
          { feature: "COD where we serve · WhatsApp replies", values: [false, true] },
        ],
      },
      {
        id: `tpl_${id}_en_mechanism`,
        type: "bullet-list",
        sourceKey: "trust-mechanism",
        heading: "How it works — briefly",
        items: [
          "Sources we know — not anonymous bulk drums",
          "Batch date on the label when we pack",
          "Plain instructions — WhatsApp if you have questions",
        ],
      },
      {
        id: `tpl_${id}_en_social`,
        type: "testimonials",
        sourceKey: "social-proof",
        heading: "A few notes from buyers",
        asideCaption: "Short messages",
        items: [
          {
            name: "Nazma · Dhaka",
            body: "Pack arrived fine. Paid COD, no issue.",
            rating: 5,
          },
          {
            name: "Imran · Chattogram",
            body: "Last time elsewhere was off — this matched. Got a reply on WhatsApp too.",
            rating: 5,
          },
          {
            name: "Ruma · Sylhet",
            body: "Two days to deliver. Label made it easy to use.",
            rating: 5,
          },
        ],
      },
      {
        id: `tpl_${id}_en_offer`,
        type: "package-grid",
        sourceKey: "offer-stack",
        heading: "Packs and prices",
        subheading: "Start with one — add more later if you want.",
        items: [
          {
            title: "Starter pack",
            body: "Popular\nWas ৳1,890\nNow ৳1,290\nCOD · sealed pack",
            imageUrl: IMG.packStarter,
            imageObjectFit: "cover",
          },
          {
            title: "Family pack",
            body: "Was ৳2,990\nNow ৳2,190\nLarger qty · lower delivery per unit (where applicable)",
            imageUrl: IMG.packFamily,
            imageObjectFit: "cover",
          },
          {
            title: "Trial size",
            body: "৳690\nTry first · stock may be limited",
            imageUrl: IMG.packTrial,
            imageObjectFit: "cover",
          },
        ],
      },
      {
        id: `tpl_${id}_en_urgency`,
        type: "metrics",
        sourceKey: "urgency-layer",
        items: [
          { value: "2–4", suffix: "days", label: "city delivery (typical)" },
          { value: "COD", label: "where we deliver" },
          { value: "Sealed", label: "pack · dated label" },
        ],
      },
      {
        id: `tpl_${id}_en_checkout`,
        type: "checkout",
        sourceKey: "checkout",
        heading: "Order form",
        layout: "inline",
        ribbonHeading: "Secure form · we do not store card numbers",
      },
    ],
  },
};

export default template;
