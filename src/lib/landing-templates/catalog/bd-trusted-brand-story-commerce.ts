import type { LandingTemplate } from "../types";

const id = "bd-trusted-brand-story-commerce";

const IMG = {
  hero: "https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=1600&q=80",
  story:
    "https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?auto=format&fit=crop&w=1600&q=80",
  packStarter:
    "https://images.unsplash.com/photo-1498837167922-ddd27525d352?auto=format&fit=crop&w=800&q=80",
  packFamily:
    "https://images.unsplash.com/photo-1606787366850-de6330128bfc?auto=format&fit=crop&w=800&q=80",
  packGift:
    "https://images.unsplash.com/photo-1607013251379-e6eecfffe234?auto=format&fit=crop&w=800&q=80",
} as const;

/**
 * BD Trusted Brand Story Commerce (TBS) — premium BD trust + brand story
 * F-commerce landing template.
 *
 * NOT western SaaS storytelling. NOT luxury editorial. NOT flash-sale
 * pressure. Built for established BD brands that need:
 *   WARM · PREMIUM · HUMAN · TRUSTED · POLISHED
 *
 * Perfect for: premium food, homemade, organic, family brands, skincare,
 * handmade products, repeat-purchase businesses.
 *
 * sourceKey contract (stable for EN/BN translate + bespoke routing):
 *   trust-topbar · hero · brand-story · product-showcase · why-trust ·
 *   customer-reviews · quality-guarantee · checkout
 */
const template: LandingTemplate = {
  id,
  name: "BD Trusted Brand Story Commerce",
  description:
    "Premium BD trust + brand-story F-commerce template — warm parchment surfaces, deep green chrome, emotional product storytelling, messenger-style reviews, and a calm premium checkout. Built for established brands that convert through authenticity, not flash-sale pressure.",
  tier: "premium",
  productPlan: "premium",
  category: "store-campaign",
  previewImage: `/templates/${id}.svg`,
  theme: {
    primary: "#166534",
    accent: "#B45309",
    bgStyle: "light",
    defaultLocale: "bn",
    fontDisplay: "serif",
  },
  defaultLocale: "bn",
  blocksByLocale: {
    bn: [
      {
        id: `tpl_${id}_bn_topbar`,
        type: "logo-strip",
        sourceKey: "trust-topbar",
        heading: "বিশ্বস্ত ব্র্যান্ড গ্যারান্টি",
        items: [
          { name: "নির্ভরযোগ্য ডেলিভারি" },
          { name: "ক্যাশ অন ডেলিভারি" },
          { name: "৯৮% ক্রেতা সন্তুষ্টি" },
          { name: "হটলাইন সাপোর্ট" },
        ],
      },
      {
        id: `tpl_${id}_bn_hero`,
        type: "hero",
        sourceKey: "hero",
        eyebrow: "পরিবারের বিশ্বস্ত ব্র্যান্ড · ৮,৪২০+ পুনরায় অর্ডার",
        heading: "একটি ব্র্যান্ড যাকে আপনি বিশ্বাস করতে পারেন — প্রতিটি প্যাকেজে আমাদের মান",
        sub:
          "ঘরোয়া রেসিপি, হাতে তৈরি প্রসেস, প্রিমিয়াম উপকরণ — আমরা যা বিক্রি করি তা নিজের পরিবারের জন্যই তৈরি করি। ক্যাশ অন ডেলিভারি, স্বচ্ছ প্যাকেজিং, পছন্দ না হলে সহজ রিটার্ন।",
        ctaLabel: "নিরাপদে অর্ডার করুন",
        secondaryCtaLabel: "ব্র্যান্ড গল্প দেখুন",
        layout: "stacked",
        overlay: "medium",
        bannerUrl: IMG.hero,
        bannerObjectFit: "cover",
      },
      {
        id: `tpl_${id}_bn_story`,
        type: "image-text",
        sourceKey: "brand-story",
        heading: "কিভাবে শুরু হয়েছিল — এবং কেন আজও একই মান বজায় রাখি",
        body:
          "ছোট একটি রান্নাঘর থেকে শুরু — পরিবারের রেসিপি, হাতে মেশানো উপকরণ, প্রতিদিন সীমিত ব্যাচ।\n\nআমরা বড় হয়েছি, কিন্তু প্রসেস বদলাইনি: প্রতিটি ব্যাচ আলাদাভাবে তৈরি, আলাদাভাবে চেক, তারপরই প্যাকেজ। এজন্যই ক্রেতারা বলেন — \"এটা আসল ব্র্যান্ডের মতো লাগে।\"",
        side: "right",
        imageUrl: IMG.story,
        imageObjectFit: "cover",
      },
      {
        id: `tpl_${id}_bn_showcase`,
        type: "package-grid",
        sourceKey: "product-showcase",
        heading: "প্রিমিয়াম কালেকশন — আপনার জন্য সেরা পিক",
        subheading: "স্টার্টার থেকে সিগনেচার প্যাক — প্রতিটিতে একই মানের গ্যারান্টি।",
        items: [
          {
            title: "স্টার্টার প্যাক",
            body:
              "১টি প্রিমিয়াম ইউনিট · নতুন ক্রেতার জন্য\n৳ ৮৯০ /-\nMRP ৳ ১,১৯০ · সেভ ২৫%",
            imageUrl: IMG.packStarter,
            imageObjectFit: "cover",
          },
          {
            title: "⭐ সিগনেচার ফ্যামিলি প্যাক",
            body:
              "২টি ইউনিট + গিফট বক্স · পরিবারের জন্য\n৳ ১,৬৯০ /-\nMRP ৳ ২,৪৯০ · সেভ ৩২% + ফ্রি ডেলিভারি",
            imageUrl: IMG.packFamily,
            imageObjectFit: "cover",
          },
          {
            title: "প্রিমিয়াম গিফট সেট",
            body:
              "৩টি ইউনিট + প্রিমিয়াম গিফট বক্স\n৳ ২,৩৯০ /-\nMRP ৳ ৩,৬৫০ · সেভ ৩৫% + ফ্রি ডেলিভারি",
            imageUrl: IMG.packGift,
            imageObjectFit: "cover",
          },
        ],
      },
      {
        id: `tpl_${id}_bn_trust`,
        type: "feature-grid",
        sourceKey: "why-trust",
        heading: "কেন হাজারো ক্রেতা বারবার আমাদেরই বেছে নেন",
        items: [
          {
            title: "হাতে তৈরি · সীমিত ব্যাচ",
            body: "প্রতিদিন সীমিত পরিমাণে তৈরি — ভর্তি স্টক নয়, তাজা ও যত্নশীল প্রসেস। প্রতিটি প্যাকেজে ব্যাচ নম্বর ও তারিখ লেখা থাকে।",
          },
          {
            title: "প্রিমিয়াম উপকরণ · স্বচ্ছ সোর্স",
            body: "কোনো মধ্যস্বত্বভোগী নয় — সরাসরি বিশ্বস্ত সাপ্লায়ার থেকে। উপকরণের তালিকা ও সোর্স তথ্য প্যাকেজে ও ওয়েবসাইটে উন্মুক্ত।",
          },
          {
            title: "পরিবারের মতো সার্ভিস",
            body: "WhatsApp ও হটলাইনে বাংলায় সাপোর্ট — অর্ডার, ডেলিভারি, রিটার্ন সব প্রশ্নের দ্রুত উত্তর।",
          },
          {
            title: "মানের গ্যারান্টি · সহজ রিটার্ন",
            body: "পছন্দ না হলে ৭ দিনের মধ্যে রিটার্ন — কোনো জটিল শর্ত নয়। আমাদের বিশ্বাস আপনার সন্তুষ্টিতেই।",
          },
        ],
      },
      {
        id: `tpl_${id}_bn_reviews`,
        type: "testimonials",
        sourceKey: "customer-reviews",
        heading: "যা বলছেন আমাদের বিশ্বস্ত ক্রেতারা",
        asideCaption: "ভেরিফায়েড ক্রেতা · ৮,৪২০+ পুনরায় অর্ডার",
        items: [
          {
            name: "নাজমা বেগম · ঢাকা",
            body: "আগে অনলাইনে ঠকেছি অনেক — এদের প্যাকেজিং আর মান দেখে বুঝলাম এটা আলাদা ব্র্যান্ড। বাচ্চাদের খাওয়াতেও এখন আত্মবিশ্বাসী।",
            rating: 5,
          },
          {
            name: "রফিকুল ইসলাম · চট্টগ্রাম",
            body: "WhatsApp এ সব প্রশ্নের উত্তর পেয়েছি। ডেলিভারি সময়মতো, পণ্য ঠিক বিবরণের মতো। তৃতীয়বার অর্ডার করছি।",
            rating: 5,
          },
          {
            name: "সুমাইয়া আক্তার · সিলেট",
            body: "হাতে তৈরি বলতে গেলে এটাই আসল উদাহরণ — গন্ধ, টেক্সচার, প্যাকেজিং সব প্রিমিয়াম। উপহার হিসেবে দিয়েছি, সবাই প্রশংসা করেছে।",
            rating: 5,
          },
        ],
      },
      {
        id: `tpl_${id}_bn_guarantee`,
        type: "metrics",
        sourceKey: "quality-guarantee",
        heading: "আমাদের মানের প্রতিশ্রুতি — আপনার শান্তির জন্য",
        items: [
          { value: "১০০%", label: "নিরাপদ উপকরণ চেক", suffix: "" },
          { value: "৭", label: "দিন সহজ রিটার্ন", suffix: " দিন" },
          { value: "৯৮%", label: "ক্রেতা সন্তুষ্টি", suffix: "%" },
          { value: "২৪", label: "ঘণ্টা সাপোর্ট", suffix: " ঘণ্টা" },
        ],
      },
      {
        id: `tpl_${id}_bn_checkout`,
        type: "checkout",
        sourceKey: "checkout",
        heading: "নিরাপদে অর্ডার সম্পন্ন করুন",
        layout: "inline",
        ribbonHeading: "Secure Checkout · Cash on Delivery · Quality Guarantee",
      },
    ],
    en: [
      {
        id: `tpl_${id}_en_topbar`,
        type: "logo-strip",
        sourceKey: "trust-topbar",
        heading: "Trusted brand guarantee",
        items: [
          { name: "Reliable delivery" },
          { name: "Cash on Delivery" },
          { name: "98% buyer satisfaction" },
          { name: "Hotline support" },
        ],
      },
      {
        id: `tpl_${id}_en_hero`,
        type: "hero",
        sourceKey: "hero",
        eyebrow: "Family-trusted brand · 8,420+ repeat orders",
        heading: "A brand you can trust — our standard in every pack",
        sub:
          "Home recipes, handcrafted process, premium ingredients — we make what we sell for our own family. Cash on delivery, transparent packaging, easy returns if it's not right.",
        ctaLabel: "Order with confidence",
        secondaryCtaLabel: "Read our brand story",
        layout: "stacked",
        overlay: "medium",
        bannerUrl: IMG.hero,
        bannerObjectFit: "cover",
      },
      {
        id: `tpl_${id}_en_story`,
        type: "image-text",
        sourceKey: "brand-story",
        heading: "How we started — and why we still keep the same standard",
        body:
          "It began in a small kitchen — family recipes, hand-mixed ingredients, limited batches every day.\n\nWe've grown, but the process hasn't changed: each batch is made separately, checked separately, then packed. That's why buyers say — \"This feels like a real brand.\"",
        side: "right",
        imageUrl: IMG.story,
        imageObjectFit: "cover",
      },
      {
        id: `tpl_${id}_en_showcase`,
        type: "package-grid",
        sourceKey: "product-showcase",
        heading: "Premium collection — our best picks for you",
        subheading: "From starter to signature pack — the same quality guarantee on every option.",
        items: [
          {
            title: "Starter Pack",
            body:
              "1 premium unit · perfect for first-time buyers\n৳ 890 /-\nMRP ৳ 1,190 · Save 25%",
            imageUrl: IMG.packStarter,
            imageObjectFit: "cover",
          },
          {
            title: "⭐ Signature Family Pack",
            body:
              "2 units + gift box · for the whole family\n৳ 1,690 /-\nMRP ৳ 2,490 · Save 32% + Free delivery",
            imageUrl: IMG.packFamily,
            imageObjectFit: "cover",
          },
          {
            title: "Premium Gift Set",
            body:
              "3 units + premium gift box\n৳ 2,390 /-\nMRP ৳ 3,650 · Save 35% + Free delivery",
            imageUrl: IMG.packGift,
            imageObjectFit: "cover",
          },
        ],
      },
      {
        id: `tpl_${id}_en_trust`,
        type: "feature-grid",
        sourceKey: "why-trust",
        heading: "Why thousands of customers keep choosing us",
        items: [
          {
            title: "Handcrafted · limited batches",
            body: "Made in small daily batches — not bulk stock. Every pack shows batch number and date.",
          },
          {
            title: "Premium ingredients · transparent sourcing",
            body: "No middlemen — direct from trusted suppliers. Ingredient lists and source info on every pack.",
          },
          {
            title: "Family-level service",
            body: "WhatsApp and hotline support in Bangla — fast answers on orders, delivery, and returns.",
          },
          {
            title: "Quality guarantee · easy returns",
            body: "Not satisfied? Return within 7 days — no complicated terms. Our trust is in your satisfaction.",
          },
        ],
      },
      {
        id: `tpl_${id}_en_reviews`,
        type: "testimonials",
        sourceKey: "customer-reviews",
        heading: "What our trusted customers say",
        asideCaption: "Verified buyers · 8,420+ repeat orders",
        items: [
          {
            name: "Najma B. · Dhaka",
            body: "I'd been burned online before — the packaging and quality showed me this is a different kind of brand. I feel confident feeding my kids now.",
            rating: 5,
          },
          {
            name: "Rafiqul I. · Chattogram",
            body: "Got answers on WhatsApp for every question. On-time delivery, product exactly as described. Ordering for the third time.",
            rating: 5,
          },
          {
            name: "Sumaiya A. · Sylhet",
            body: "This is what handcrafted really means — aroma, texture, packaging all premium. Gave as a gift; everyone loved it.",
            rating: 5,
          },
        ],
      },
      {
        id: `tpl_${id}_en_guarantee`,
        type: "metrics",
        sourceKey: "quality-guarantee",
        heading: "Our quality promise — for your peace of mind",
        items: [
          { value: "100%", label: "Safe ingredient checks", suffix: "" },
          { value: "7", label: "Day easy returns", suffix: "d" },
          { value: "98%", label: "Buyer satisfaction", suffix: "" },
          { value: "24", label: "Hour support", suffix: "h" },
        ],
      },
      {
        id: `tpl_${id}_en_checkout`,
        type: "checkout",
        sourceKey: "checkout",
        heading: "Complete your order securely",
        layout: "inline",
        ribbonHeading: "Secure Checkout · Cash on Delivery · Quality Guarantee",
      },
    ],
  },
};

export default template;
