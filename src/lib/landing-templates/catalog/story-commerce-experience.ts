import type { LandingTemplate } from "../types";

const id = "story-commerce-experience";

const IMG = {
  hero: "https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=1600&q=80",
  story:
    "https://images.unsplash.com/photo-1416879595882-3373b1a32a2e?auto=format&fit=crop&w=1600&q=80",
  process:
    "https://images.unsplash.com/photo-1464226184884-fa280b87c399?auto=format&fit=crop&w=1600&q=80",
  honey:
    "https://images.unsplash.com/photo-1587049352846-4a222e784022?auto=format&fit=crop&w=1080&q=80",
  mango:
    "https://images.unsplash.com/photo-1605027990259-557d7c585efd?auto=format&fit=crop&w=1080&q=80",
  skincare:
    "https://images.unsplash.com/photo-1620916566392-75a4ca1b5daa?auto=format&fit=crop&w=1080&q=80",
  bundleStarter:
    "https://images.unsplash.com/photo-1540420773420-3366772f4999?auto=format&fit=crop&w=1080&q=80",
  bundleCombo:
    "https://images.unsplash.com/photo-1606787366850-de6330128bfc?auto=format&fit=crop&w=1080&q=80",
} as const;

const template: LandingTemplate = {
  id,
  name: "Story Commerce Experience",
  description:
    "Standard-tier cinematic storytelling for premium food, handmade goods, and trust-heavy brands — immersive visuals, editorial pacing, reassuring mobile checkout.",
  tier: "free",
  productPlan: "standard",
  category: "store-campaign",
  previewImage: `/templates/${id}.svg`,
  theme: {
    primary: "#3d2c24",
    accent: "#c17f59",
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
        eyebrow: "ছোট ব্যাচ · নাম করা উৎস · হাতে প্যাক",
        heading: "পণ্যের গল্প — তারপর অর্ডার",
        sub:
          "উৎস, প্যাকিং, ব্যবহারের নিয়ম আগে দেখানো হয়। মন চাইলে অর্ডার, না চাইলে মেসেজ করুন।",
        ctaLabel: "অর্ডার করুন",
        secondaryCtaLabel: "পণ্যের অভিজ্ঞতা দেখুন",
        layout: "stacked",
        overlay: "medium",
        bannerUrl: IMG.hero,
        bannerObjectFit: "cover",
      },
      {
        id: `tpl_${id}_bn_trust_promise`,
        type: "logo-strip",
        sourceKey: "trust-promise",
        heading: "প্রতিটি প্যাকে যা রাখি",
        items: [
          { name: "সিলড · তারিখযুক্ত লেবেল" },
          { name: "COD যেখানে ডেলিভারি" },
          { name: "হোয়াটসঅ্যাপে মানুষের উত্তর" },
          { name: "৭ দিনের সাপোর্ট (যেখানে প্রযোজ্য)" },
        ],
      },
      {
        id: `tpl_${id}_bn_brand_story`,
        type: "image-text",
        sourceKey: "brand-story",
        heading: "আমাদের শুরু — ধীর, সচেতন, মানুষকেন্দ্রিক",
        body:
          "শুরুটা ছিল নিজের বাড়ির জন্য ভালো খাবার খুঁজে পাওয়া — বড় ডিপো থেকে নয়।\n\nআজও ছোট উৎস থেকে নিই। ব্যাচের পেছনে মানুষের নাম থাকে — সেটা লুকাই না।",
        side: "left",
        imageUrl: IMG.story,
        imageObjectFit: "cover",
      },
      {
        id: `tpl_${id}_bn_product_experience`,
        type: "package-grid",
        sourceKey: "product-experience",
        heading: "পণ্যের অভিজ্ঞতা — জীবনযাপনের ছবিতে",
        subheading: "স্পেসিফিকেশন নয় প্রথমে — অনুভূতি, উৎস, ও যত্ন।",
        items: [
          {
            title: "সিগনেচার মধু জার",
            body: "গাঢ় রং · স্বল্প ফিল্টার · ধীরে খাওয়ার জন্য ছোট ব্যাচ",
            imageUrl: IMG.honey,
            imageObjectFit: "cover",
          },
          {
            title: "গাছপাকা আম বক্স",
            body: "মৌসুমি মিষ্টি · সীমিত সংখ্যা · ঠান্ডা চেইন যখন দরকার",
            imageUrl: IMG.mango,
            imageObjectFit: "cover",
          },
          {
            title: "হ্যান্ডমেড স্কিনকেয়ার",
            body: "সম্পূর্ণ ইনগ্রিডিয়েন্ট · প্যাচ টেস্ট নোট · ধাপে ধাপে ব্যবহার",
            imageUrl: IMG.skincare,
            imageObjectFit: "cover",
          },
        ],
      },
      {
        id: `tpl_${id}_bn_craft_process`,
        type: "image-text",
        sourceKey: "craft-process",
        heading: "উৎস থেকে প্যাক — যা আমরা লুকাই না",
        body:
          "আমরা বিশ্বাস করি ভালো পণ্য গোপন রেসিপি দিয়ে নয়, স্বচ্ছ প্রক্রিয়া দিয়ে তৈরি হয়।\n\n• পরিচিত চাষি ও খামার — বাল্ক ড্রাম নয়\n• হাতে বাছাই ও প্যাক — ব্যাচ নম্বর লেবেলে\n• সংরক্ষণ নির্দেশ বাংলায় — গুছিয়ে রাখা সহজ",
        side: "right",
        imageUrl: IMG.process,
        imageObjectFit: "cover",
      },
      {
        id: `tpl_${id}_bn_social_proof`,
        type: "testimonials",
        sourceKey: "social-proof",
        heading: "কয়েকজন গ্রাহক যা বলেছেন",
        asideCaption: "বাস্তব অভিজ্ঞতা",
        items: [
          {
            name: "সাদিয়া · ঢাকা",
            body: "প্যাকেট ভালো লেগেছে। COD ঠিক ছিল।",
            rating: 5,
          },
          {
            name: "কামাল · সিলেট",
            body: "প্রথমে হোয়াটসঅ্যাপে জিজ্ঞেস করেছিলাম — দ্রুত, মানুষের মতো উত্তর। পণ্য বিবরণ মিলেছে।",
            rating: 5,
          },
        ],
      },
      {
        id: `tpl_${id}_bn_offer_stack`,
        type: "package-grid",
        sourceKey: "offer-stack",
        heading: "এই মৌসুমের অফার",
        subheading: "একটি সিগনেচার বান্ডিল — বাকিগুলো আপনার প্রয়োজন অনুযায়ী।",
        items: [
          {
            title: "সিগনেচার স্টার্টার বক্স",
            body: "তিনটি বেস্টসেলার এক বক্সে\nFrom ৳890\nCOD · সিলড প্যাক",
            imageUrl: IMG.bundleStarter,
            imageObjectFit: "cover",
          },
          {
            title: "মধু + আম কম্বো",
            body: "পরিবারের জন্য · সীমিত স্লট\nFrom ৳1,450",
            imageUrl: IMG.bundleCombo,
            imageObjectFit: "cover",
          },
        ],
      },
      {
        id: `tpl_${id}_bn_checkout`,
        type: "checkout",
        sourceKey: "checkout",
        heading: "আপনার অর্ডার — আত্মবিশ্বাসে সম্পন্ন করুন",
        layout: "inline",
        ribbonHeading: "নিরাপদ চেকআউট · কার্ড সংরক্ষণ করি না",
      },
      {
        id: `tpl_${id}_bn_story_close`,
        type: "cta",
        sourceKey: "story-close",
        heading: "এখনও ভাবছেন?",
        body: "হোয়াটসঅ্যাপে লিখুন — আমরা মানুষের মতো জবাব দিই। যেকোনো সময় অর্ডার ফর্মে ফিরতে পারেন।",
        ctaLabel: "হোয়াটসঅ্যাপে জিজ্ঞেস করুন",
      },
    ],
    en: [
      {
        id: `tpl_${id}_en_hero`,
        type: "hero",
        sourceKey: "hero",
        eyebrow: "Small batch · named sources · hand-packed",
        heading: "Craft you can feel — story before the cart",
        sub:
          "We show the hands, the place, and the pack before we ask for an order. No rush — trust first.",
        ctaLabel: "Place your order",
        secondaryCtaLabel: "Explore the collection",
        layout: "stacked",
        overlay: "medium",
        bannerUrl: IMG.hero,
        bannerObjectFit: "cover",
      },
      {
        id: `tpl_${id}_en_trust_promise`,
        type: "logo-strip",
        sourceKey: "trust-promise",
        heading: "Our promise on every pack",
        items: [
          { name: "Sealed · dated labels" },
          { name: "COD where we deliver" },
          { name: "Human replies on WhatsApp" },
          { name: "7-day support window (where applicable)" },
        ],
      },
      {
        id: `tpl_${id}_en_brand_story`,
        type: "image-text",
        sourceKey: "brand-story",
        heading: "How we began — slow, intentional, human-centred",
        body:
          "This shop started while sourcing better food for our own table — not chasing volume, but trust.\n\nWe still buy from producers we can name, not anonymous bulk drums. Every batch has a person behind it — that is our truth, not ad copy.",
        side: "left",
        imageUrl: IMG.story,
        imageObjectFit: "cover",
      },
      {
        id: `tpl_${id}_en_product_experience`,
        type: "package-grid",
        sourceKey: "product-experience",
        heading: "The product experience — in lifestyle light",
        subheading: "Feeling, source, and care before spec sheets.",
        items: [
          {
            title: "Signature honey jar",
            body: "Deep colour · lightly strained · small batches meant to finish slowly",
            imageUrl: IMG.honey,
            imageObjectFit: "cover",
          },
          {
            title: "Tree-ripe mango box",
            body: "Seasonal sweetness · limited count · cold chain only when needed",
            imageUrl: IMG.mango,
            imageObjectFit: "cover",
          },
          {
            title: "Handmade skincare",
            body: "Full INCI · patch-test notes · step-by-step ritual",
            imageUrl: IMG.skincare,
            imageObjectFit: "cover",
          },
        ],
      },
      {
        id: `tpl_${id}_en_craft_process`,
        type: "image-text",
        sourceKey: "craft-process",
        heading: "From source to pack — nothing hidden",
        body:
          "We believe great products are built through transparent process, not mystery formulas.\n\n• Apiaries and farms we know — no anonymous bulk drums\n• Hand-sort and pack — batch numbers on every label\n• Storage guidance in plain language — easy to keep right",
        side: "right",
        imageUrl: IMG.process,
        imageObjectFit: "cover",
      },
      {
        id: `tpl_${id}_en_social_proof`,
        type: "testimonials",
        sourceKey: "social-proof",
        heading: "Customer voices — our most honest advertising",
        asideCaption: "Real experiences",
        items: [
          {
            name: "Sadia · Dhaka",
            body: "Opening the pack, the aroma and texture made the care obvious. COD worked exactly as promised.",
            rating: 5,
          },
          {
            name: "Kamal · Sylhet",
            body: "I asked on WhatsApp first — quick, human replies. The product matched what was described.",
            rating: 5,
          },
        ],
      },
      {
        id: `tpl_${id}_en_offer_stack`,
        type: "package-grid",
        sourceKey: "offer-stack",
        heading: "This season's offer",
        subheading: "One signature bundle — add-ons for how you shop.",
        items: [
          {
            title: "Signature starter box",
            body: "Three bestsellers in one pack\nFrom ৳890\nCOD · sealed pack",
            imageUrl: IMG.bundleStarter,
            imageObjectFit: "cover",
          },
          {
            title: "Honey + mango combo",
            body: "For the table · limited slots\nFrom ৳1,450",
            imageUrl: IMG.bundleCombo,
            imageObjectFit: "cover",
          },
        ],
      },
      {
        id: `tpl_${id}_en_checkout`,
        type: "checkout",
        sourceKey: "checkout",
        heading: "Complete your order with confidence",
        layout: "inline",
        ribbonHeading: "Secure checkout · we never store card numbers",
      },
      {
        id: `tpl_${id}_en_story_close`,
        type: "cta",
        sourceKey: "story-close",
        heading: "Still deciding?",
        body: "Message us on WhatsApp — humans reply. Return to the order form whenever you are ready.",
        ctaLabel: "Ask on WhatsApp",
      },
    ],
  },
};

export default template;
