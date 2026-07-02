import type { LandingTemplate } from "../types";

const id = "bd-organic-commerce-elite";

const IMG = {
  hero: "https://images.unsplash.com/photo-1610348725531-843dff563e2c?auto=format&fit=crop&w=1600&q=80",
  freshness:
    "https://images.unsplash.com/photo-1464226184884-fa280b87c399?auto=format&fit=crop&w=1600&q=80",
  packSmall:
    "https://images.unsplash.com/photo-1518843875459-f738682238a6?auto=format&fit=crop&w=800&q=80",
  packFamily:
    "https://images.unsplash.com/photo-1457530378978-8bac673b8062?auto=format&fit=crop&w=800&q=80",
  packBulk:
    "https://images.unsplash.com/photo-1490818387583-1baba5e638af?auto=format&fit=crop&w=800&q=80",
} as const;

/**
 * BD Organic Commerce Elite (BOCE) — premium BD organic / food / seasonal
 * F-commerce landing template.
 *
 * NOT a western SaaS landing. NOT an editorial luxury site. This is a
 * polished BD high-conversion FOOD/ORGANIC funnel — bright clean white
 * surfaces, deep organic green chrome, warm mango/orange accent CTAs,
 * appetite-driven imagery, dense mobile conversion rhythm.
 *
 * Reads like the best BD mango/organic Facebook-ad landing pages
 * reimagined by an elite product team: dominant product framing, layered
 * trust system, premium offer rail, scarcity band, and a confidence-led
 * checkout terminal.
 *
 * Sourcekey contract (kept stable so the EN/BN translate endpoint can
 * pair blocks across locales, and the bespoke renderer can route each
 * block to the right section component):
 *   trust-strip · hero · freshness-source · product-rail ·
 *   appetite-benefits · fresh-proof · harvest-urgency · checkout ·
 *   final-assurance
 */
const template: LandingTemplate = {
  id,
  name: "BD Organic Commerce Elite",
  description:
    "Premium BD organic / food / seasonal F-commerce template — deep organic green chrome, warm mango CTAs, dense mobile-first conversion rhythm. Built to outperform standard BD food landing pages.",
  tier: "premium",
  productPlan: "premium",
  category: "store-campaign",
  previewImage: `/templates/${id}.svg`,
  theme: {
    primary: "#14532D",
    accent: "#F97316",
    bgStyle: "light",
    defaultLocale: "bn",
    fontDisplay: "sans",
  },
  defaultLocale: "bn",
  blocksByLocale: {
    bn: [
      {
        id: `tpl_${id}_bn_trust`,
        type: "logo-strip",
        sourceKey: "trust-strip",
        heading: "প্রিমিয়াম অর্গানিক কমার্স গ্যারান্টি",
        items: [
          { name: "৭২ ঘণ্টায় ডেলিভারি" },
          { name: "ক্যাশ অন ডেলিভারি" },
          { name: "১০০% অর্গানিক গ্যারান্টি" },
          { name: "ফ্রেশ হারভেস্ট" },
          { name: "হটলাইন ১৬৪৪০" },
          { name: "WhatsApp সাপোর্ট" },
        ],
      },
      {
        id: `tpl_${id}_bn_hero`,
        type: "hero",
        sourceKey: "hero",
        eyebrow: "এ মৌসুমের সবচেয়ে ফ্রেশ হারভেস্ট · ১২,৪৮০+ অর্ডার",
        heading: "গাছ থেকে সরাসরি আপনার ঘরে — প্রিমিয়াম অর্গানিক স্বাদ",
        sub:
          "কেমিক্যাল ছাড়া, কার্বাইড ছাড়া, ফরমালিন ছাড়া — শুধু খাঁটি অর্গানিক ফ্রেশনেস। ৭২ ঘণ্টায় সারা দেশে ডেলিভারি, পছন্দ না হলে পুরো টাকা ফেরত।",
        ctaLabel: "এখনই অর্ডার করুন",
        secondaryCtaLabel: "এই সিজনের প্যাকেজ দেখুন",
        layout: "stacked",
        overlay: "medium",
        bannerUrl: IMG.hero,
        bannerObjectFit: "cover",
      },
      {
        id: `tpl_${id}_bn_freshness`,
        type: "image-text",
        sourceKey: "freshness-source",
        heading: "নিজেদের বাগান থেকে — আপনার রান্নাঘর পর্যন্ত",
        body:
          "সরাসরি কৃষকের সাথে চুক্তি — মাঝখানে কেউ নেই, তাই সবচেয়ে কম দামে সবচেয়ে ফ্রেশ পণ্য।\n\nপ্রতিটি ফল-সবজি গাছ থেকে পাড়ার পর সর্বোচ্চ ২৪ ঘণ্টার মধ্যেই আমাদের কোল্ড স্টোরেজে পৌঁছে যায়। এরপর কিউসি টিম প্রতিটি ব্যাচ আলাদাভাবে পরীক্ষা করে — সাইজ, মান, সতেজতা সব দেখে তারপর প্যাকেজিং। এজন্যই আপনি যা পান, তা গাছের তাজা স্বাদেরই।",
        side: "right",
        imageUrl: IMG.freshness,
        imageObjectFit: "cover",
      },
      {
        id: `tpl_${id}_bn_rail`,
        type: "package-grid",
        sourceKey: "product-rail",
        heading: "আজকের ফ্রেশ প্যাকেজ",
        subheading: "যত বড় প্যাকেজ — কেজি প্রতি দাম তত কম। ফ্রি ডেলিভারির অফার এই সিজনে।",
        items: [
          {
            title: "ছোট পরিবার প্যাক",
            body:
              "৫ কেজি ফ্রেশ অর্গানিক · ১-২ জনের জন্য পারফেক্ট\n৳ ১,১৯০ /-\nMRP ৳ ১,৫০০ · সেভ ২১%",
            imageUrl: IMG.packSmall,
            imageObjectFit: "cover",
          },
          {
            title: "🔥 ফ্যামিলি প্যাক · MOST POPULAR",
            body:
              "১২ কেজি ফ্রেশ অর্গানিক · পুরো পরিবারের জন্য\n৳ ২,৩৯০ /-\nMRP ৳ ৩,৬০০ · সেভ ৩৪% + ফ্রি ডেলিভারি",
            imageUrl: IMG.packFamily,
            imageObjectFit: "cover",
          },
          {
            title: "বাল্ক হারভেস্ট প্যাক",
            body:
              "২৫ কেজি ফ্রেশ অর্গানিক + ফ্রি গিফট\n৳ ৪,৪৯০ /-\nMRP ৳ ৭,৫০০ · সেভ ৪০% + ফ্রি ডেলিভারি + প্রিমিয়াম গিফট",
            imageUrl: IMG.packBulk,
            imageObjectFit: "cover",
          },
        ],
      },
      {
        id: `tpl_${id}_bn_benefits`,
        type: "feature-grid",
        sourceKey: "appetite-benefits",
        heading: "কেন হাজারো পরিবার বারবার আমাদেরই বেছে নেন",
        items: [
          {
            title: "১০০% অর্গানিক · কোনো কেমিক্যাল নয়",
            body: "গাছ থেকে সরাসরি — কার্বাইড, ফরমালিন, কীটনাশক কিচ্ছু নেই। প্রতিটি ব্যাচ ল্যাব-টেস্টেড, সার্টিফিকেট সহ পাঠানো হয়।",
          },
          {
            title: "আসল স্বাদ · গাছের তাজা ঘ্রাণ",
            body: "প্রতিটি ফল-সবজি গাছ থেকে পাড়ার ২৪ ঘণ্টার মধ্যেই ঠাণ্ডা চেইনে। তাই পাকা মিষ্টি স্বাদ আর ঘ্রাণ একদম শৈশবের মতো।",
          },
          {
            title: "প্রিমিয়াম প্যাকেজিং · নিরাপদ ডেলিভারি",
            body: "ফুড-গ্রেড বক্স, সিল্ড লাইনার, এয়ার-কুশন প্রোটেকশন। আনবক্সিং থেকেই বুঝবেন এইটা সাধারণ মৌসুমী বিক্রেতা না।",
          },
          {
            title: "ফ্রেশনেস গ্যারান্টি · পছন্দ না হলে ফেরত",
            body: "ডেলিভারির সময় যদি একটাও আইটেম নষ্ট/পচা পান, পুরো প্যাকেজের টাকা ফেরত — কোনো প্রশ্ন নয়, কোনো শর্ত নয়।",
          },
        ],
      },
      {
        id: `tpl_${id}_bn_proof`,
        type: "testimonials",
        sourceKey: "fresh-proof",
        heading: "যা বলছেন আমাদের গ্রাহকরা",
        asideCaption: "ভেরিফায়েড ক্রেতা · ১২,৪৮০+ অর্ডার এই সিজনে",
        items: [
          {
            name: "সাবরিনা আক্তার · ঢাকা",
            body: "এ সিজনে অনেক জায়গা থেকে নিয়েছি — কোথাও এতটা ফ্রেশ পাইনি। বাচ্চারা একদম গাছের তাজা স্বাদ পাচ্ছে। প্যাকেজিং দেখেই বোঝা যায় এটা আলাদা।",
            rating: 5,
          },
          {
            name: "রাকিবুল হাসান · চট্টগ্রাম",
            body: "৪৮ ঘণ্টায় চট্টগ্রামে ডেলিভারি, একদম সিল্ড আর ঠাণ্ডা। কেমিক্যাল ছাড়া যে এই স্বাদ পাওয়া যায় ভুলেই গিয়েছিলাম। ৩ বার অর্ডার করেছি — প্রতিবারই পারফেক্ট।",
            rating: 5,
          },
          {
            name: "তানিয়া রহমান · সিলেট",
            body: "আগে বাজার থেকে নিয়ে অনেকবার ঠকেছি — এদের কাছে অর্ডার দিয়ে আত্মবিশ্বাস ফিরে এসেছে। WhatsApp সাপোর্ট খুব দ্রুত, সব প্রশ্নের উত্তর দেয়।",
            rating: 5,
          },
          {
            name: "ইমরান হোসেন · রাজশাহী",
            body: "অর্গানিক সার্টিফিকেট পাঠিয়েছে, ব্যাচ নাম্বার লেখা — পুরো প্রসেসে transparency দেখে মুগ্ধ। দাম একটু বেশি হলেও মান-এর তুলনায় কিছুই না।",
            rating: 5,
          },
        ],
      },
      {
        id: `tpl_${id}_bn_urgency`,
        type: "metrics",
        sourceKey: "harvest-urgency",
        heading: "সিজনাল হারভেস্ট — সীমিত স্টক",
        items: [
          { value: "৭২", label: "ঘণ্টায় সারা দেশে ডেলিভারি", suffix: "" },
          { value: "১৮৪", label: "প্যাক আজকের জন্য বাকি", suffix: " টি" },
          { value: "১৪", label: "দিন এই সিজন বাকি", suffix: "" },
          { value: "৪.৯", label: "গড় রেটিং (৫/৫)", suffix: "/৫" },
        ],
      },
      {
        id: `tpl_${id}_bn_checkout`,
        type: "checkout",
        sourceKey: "checkout",
        heading: "অর্ডার সম্পন্ন করুন — ১ মিনিটে",
        layout: "inline",
        ribbonHeading: "Secure Checkout · Cash on Delivery · ১০০% ফ্রেশনেস গ্যারান্টি",
      },
      {
        id: `tpl_${id}_bn_final`,
        type: "cta",
        sourceKey: "final-assurance",
        heading: "এই সিজনের ফ্রেশনেস মিস করবেন না",
        body:
          "প্রতি সিজনে আমরা শুধু সীমিত পরিমাণে হারভেস্ট করি — কারণ মান আগে, পরিমাণ পরে। আপনি যদি দ্বিধায় থাকেন — WhatsApp এ মেসেজ দিন, আমাদের টিম সব প্রশ্নের উত্তর দেবে। নিশ্চিন্তে অর্ডার করুন।",
        ctaLabel: "এখনই অর্ডার করুন",
      },
    ],
    en: [
      {
        id: `tpl_${id}_en_trust`,
        type: "logo-strip",
        sourceKey: "trust-strip",
        heading: "Premium organic commerce guarantee",
        items: [
          { name: "72-hour delivery" },
          { name: "Cash on Delivery" },
          { name: "100% Organic Guarantee" },
          { name: "Fresh Harvest" },
          { name: "Hotline 16440" },
          { name: "WhatsApp Support" },
        ],
      },
      {
        id: `tpl_${id}_en_hero`,
        type: "hero",
        sourceKey: "hero",
        eyebrow: "This season's freshest harvest · 12,480+ orders",
        heading: "From the orchard, straight to your kitchen — premium organic taste",
        sub:
          "No chemicals. No carbide. No formalin. Pure organic freshness, delivered nationwide in 72 hours — with a full refund if you don't love it.",
        ctaLabel: "Order now",
        secondaryCtaLabel: "See this season's packs",
        layout: "stacked",
        overlay: "medium",
        bannerUrl: IMG.hero,
        bannerObjectFit: "cover",
      },
      {
        id: `tpl_${id}_en_freshness`,
        type: "image-text",
        sourceKey: "freshness-source",
        heading: "From our own farms — to your kitchen",
        body:
          "We contract directly with farmers — no middlemen, so you get the freshest harvest at the fairest price.\n\nEvery fruit and vegetable reaches our cold storage within 24 hours of picking. Our QC team inspects each batch — size, quality, freshness — before sealed packaging. That's why what arrives at your door still tastes like it just came off the tree.",
        side: "right",
        imageUrl: IMG.freshness,
        imageObjectFit: "cover",
      },
      {
        id: `tpl_${id}_en_rail`,
        type: "package-grid",
        sourceKey: "product-rail",
        heading: "Today's fresh packs",
        subheading: "Bigger packs lower the per-kilo price — free delivery on family + bulk packs this season.",
        items: [
          {
            title: "Small Family Pack",
            body:
              "5 kg fresh organic · perfect for 1–2 people\n৳ 1,190 /-\nMRP ৳ 1,500 · Save 21%",
            imageUrl: IMG.packSmall,
            imageObjectFit: "cover",
          },
          {
            title: "🔥 Family Pack · MOST POPULAR",
            body:
              "12 kg fresh organic · for the whole household\n৳ 2,390 /-\nMRP ৳ 3,600 · Save 34% + Free delivery",
            imageUrl: IMG.packFamily,
            imageObjectFit: "cover",
          },
          {
            title: "Bulk Harvest Pack",
            body:
              "25 kg fresh organic + free gift\n৳ 4,490 /-\nMRP ৳ 7,500 · Save 40% + Free delivery + Premium gift",
            imageUrl: IMG.packBulk,
            imageObjectFit: "cover",
          },
        ],
      },
      {
        id: `tpl_${id}_en_benefits`,
        type: "feature-grid",
        sourceKey: "appetite-benefits",
        heading: "Why thousands of families keep coming back",
        items: [
          {
            title: "100% organic · zero chemicals",
            body: "Straight from the tree — no carbide, no formalin, no pesticides. Every batch is lab-tested and ships with its certificate.",
          },
          {
            title: "Real taste · just-picked aroma",
            body: "Every piece travels through a cold chain within 24 hours of harvest. So the natural sweetness and aroma reach you exactly the way you remember from childhood.",
          },
          {
            title: "Premium packaging · safe delivery",
            body: "Food-grade boxes, sealed liners, air-cushion protection. The moment you unbox it, you know this isn't your average seasonal seller.",
          },
          {
            title: "Freshness guarantee · full refund",
            body: "If a single item arrives damaged or spoiled, you get a full refund of the pack — no questions asked, no conditions, no fine print.",
          },
        ],
      },
      {
        id: `tpl_${id}_en_proof`,
        type: "testimonials",
        sourceKey: "fresh-proof",
        heading: "What our customers are saying",
        asideCaption: "Verified buyers · 12,480+ orders this season",
        items: [
          {
            name: "Sabrina A. · Dhaka",
            body: "I tried a lot of sellers this season — nothing was this fresh. My kids are finally tasting real fruit again. The packaging alone tells you this is different.",
            rating: 5,
          },
          {
            name: "Rakibul H. · Chattogram",
            body: "Delivered to Chattogram in 48 hours, perfectly sealed and chilled. I'd forgotten food could taste this good without chemicals. Ordered three times — perfect every time.",
            rating: 5,
          },
          {
            name: "Tania R. · Sylhet",
            body: "I'd been cheated by markets so many times — this brought my confidence back completely. WhatsApp support is fast and answers every question.",
            rating: 5,
          },
          {
            name: "Imran H. · Rajshahi",
            body: "They sent an organic certificate with the batch number printed — the transparency in the whole process is amazing. Slightly higher price, but worth every taka.",
            rating: 5,
          },
        ],
      },
      {
        id: `tpl_${id}_en_urgency`,
        type: "metrics",
        sourceKey: "harvest-urgency",
        heading: "Seasonal harvest — limited stock",
        items: [
          { value: "72", label: "Hours nationwide delivery", suffix: "h" },
          { value: "184", label: "Packs left for today", suffix: "" },
          { value: "14", label: "Days left in this season", suffix: "d" },
          { value: "4.9", label: "Average rating", suffix: "/5" },
        ],
      },
      {
        id: `tpl_${id}_en_checkout`,
        type: "checkout",
        sourceKey: "checkout",
        heading: "Complete your order — in 1 minute",
        layout: "inline",
        ribbonHeading: "Secure Checkout · Cash on Delivery · 100% Freshness Guarantee",
      },
      {
        id: `tpl_${id}_en_final`,
        type: "cta",
        sourceKey: "final-assurance",
        heading: "Don't miss this season's freshness",
        body:
          "We harvest only in limited quantities each season — because quality comes first, volume second. If you're on the fence, WhatsApp us — our team answers fast. Order with full confidence.",
        ctaLabel: "Order now",
      },
    ],
  },
};

export default template;
