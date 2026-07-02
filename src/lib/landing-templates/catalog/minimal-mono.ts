import type { LandingTemplate } from "../types";

const id = "minimal-mono";

const IMG = {
  hero: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=1600&q=80",
} as const;

const template: LandingTemplate = {
  id,
  name: "Minimal Mono",
  description: "Clean black-and-white layout that works for any product.",
  tier: "free",
  category: "classic-gallery",
  previewImage: `/templates/${id}.svg`,
  theme: {
    primary: "#111111",
    accent: "#4B5563",
    bgStyle: "light",
    defaultLocale: "en",
  },
  defaultLocale: "en",
  blocksByLocale: {
    en: [
      {
        id: `tpl_${id}_en_hero`,
        type: "hero",
        sourceKey: "hero",
        eyebrow: "NEW",
        heading: "A simple page that sells",
        sub: "Lead with a clear promise, back it with proof, and ask for the order.",
        ctaLabel: "Order now",
        layout: "stacked",
        overlay: "medium",
        bannerUrl: IMG.hero,
        bannerObjectFit: "cover",
      },
      {
        id: `tpl_${id}_en_features`,
        type: "feature-grid",
        sourceKey: "features",
        heading: "Why people choose us",
        items: [
          { title: "Honest pricing", body: "No surprise fees — what you see is what you pay." },
          { title: "Fast delivery", body: "Dispatched within 24 hours across the country." },
          { title: "Easy returns", body: "Not happy? Send it back within 7 days, hassle-free." },
        ],
      },
      {
        id: `tpl_${id}_en_faq`,
        type: "faq",
        sourceKey: "faq",
        heading: "Frequently asked",
        items: [
          { q: "How long does delivery take?", a: "Usually 2–4 days depending on your location." },
          { q: "Can I pay on delivery?", a: "Yes — cash on delivery is available nationwide." },
          { q: "Do you have a return policy?", a: "Absolutely. Returns are accepted within 7 days of delivery." },
        ],
      },
      {
        id: `tpl_${id}_en_cta`,
        type: "cta",
        sourceKey: "cta",
        heading: "Ready when you are",
        body: "Place your order in under a minute.",
        ctaLabel: "Order now",
      },
    ],
    bn: [
      {
        id: `tpl_${id}_bn_hero`,
        type: "hero",
        sourceKey: "hero",
        eyebrow: "নতুন",
        heading: "একটি সরল পেজ, যা সত্যিই বিক্রি করে",
        sub: "স্পষ্ট প্রতিশ্রুতি দিন, প্রমাণ দিয়ে সমর্থন করুন, তারপর অর্ডার চেয়ে নিন।",
        ctaLabel: "অর্ডার করুন",
        layout: "stacked",
        overlay: "medium",
        bannerUrl: IMG.hero,
        bannerObjectFit: "cover",
      },
      {
        id: `tpl_${id}_bn_features`,
        type: "feature-grid",
        sourceKey: "features",
        heading: "কেন মানুষ আমাদের বেছে নেয়",
        items: [
          { title: "সৎ দাম", body: "কোনো লুকানো ফি নেই — যা দেখছেন, ঠিক তা-ই দেবেন।" },
          { title: "দ্রুত ডেলিভারি", body: "২৪ ঘণ্টার মধ্যে সারা দেশে পাঠানো হয়।" },
          { title: "সহজ ফেরত", body: "পছন্দ না হলে ৭ দিনের মধ্যে ঝামেলা ছাড়াই ফেরত নিন।" },
        ],
      },
      {
        id: `tpl_${id}_bn_faq`,
        type: "faq",
        sourceKey: "faq",
        heading: "সাধারণ প্রশ্ন",
        items: [
          { q: "ডেলিভারি হতে কত সময় লাগে?", a: "লোকেশন অনুযায়ী সাধারণত ২–৪ দিন।" },
          { q: "ক্যাশ অন ডেলিভারি কি সম্ভব?", a: "হ্যাঁ — সারা দেশেই ক্যাশ অন ডেলিভারি রয়েছে।" },
          { q: "ফেরত নীতি আছে কি?", a: "অবশ্যই। ডেলিভারির ৭ দিনের মধ্যে ফেরত নেওয়া হয়।" },
        ],
      },
      {
        id: `tpl_${id}_bn_cta`,
        type: "cta",
        sourceKey: "cta",
        heading: "আপনি প্রস্তুত হলেই আমরা প্রস্তুত",
        body: "এক মিনিটেই অর্ডার করে ফেলুন।",
        ctaLabel: "অর্ডার করুন",
      },
    ],
  },
};

export default template;
