import type { LandingTemplate } from "../types";

const id = "beauty-blush";

const IMG = {
  hero: "https://images.unsplash.com/photo-1612817288484-6f916006741a?auto=format&fit=crop&w=1600&q=80",
} as const;

const template: LandingTemplate = {
  id,
  name: "Blush & Bloom",
  description: "Soft rose layout for skincare, cosmetics, and beauty brands.",
  tier: "free",
  category: "classic-gallery",
  previewImage: `/templates/${id}.svg`,
  theme: {
    primary: "#E11D74",
    accent: "#F9A8D4",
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
        eyebrow: "SKIN FIRST",
        heading: "Glow that looks like you",
        sub: "Clean formulas, dermatologist-tested, and gentle on sensitive skin.",
        ctaLabel: "Shop now",
        layout: "stacked",
        overlay: "light",
        bannerUrl: IMG.hero,
        bannerObjectFit: "cover",
      },
      {
        id: `tpl_${id}_en_features`,
        type: "feature-grid",
        sourceKey: "features",
        heading: "What's inside (and what isn't)",
        items: [
          { title: "Dermatologist tested", body: "Patch-tested formulas for everyday sensitive skin." },
          { title: "No parabens", body: "Free from parabens, sulfates, and artificial fragrance." },
          { title: "Cruelty free", body: "Never tested on animals — not by us, not by anyone we work with." },
        ],
      },
      {
        id: `tpl_${id}_en_bullets`,
        type: "bullet-list",
        sourceKey: "bullets",
        heading: "Who it's for",
        items: [
          "Combination and sensitive skin types",
          "Daily wear under makeup or on its own",
          "Anyone who prefers fragrance-free formulas",
        ],
      },
      {
        id: `tpl_${id}_en_faq`,
        type: "faq",
        sourceKey: "faq",
        heading: "Your questions, answered",
        items: [
          { q: "Is it safe for sensitive skin?", a: "Yes — it's fragrance-free and dermatologist tested." },
          { q: "How long does one bottle last?", a: "With daily use, roughly 6–8 weeks." },
        ],
      },
      {
        id: `tpl_${id}_en_cta`,
        type: "cta",
        sourceKey: "cta",
        heading: "Start your routine today",
        body: "Your best skin is a small habit away.",
        ctaLabel: "Order now",
      },
    ],
    bn: [
      {
        id: `tpl_${id}_bn_hero`,
        type: "hero",
        sourceKey: "hero",
        eyebrow: "ত্বক প্রথমে",
        heading: "আপনার মতোই প্রাকৃতিক জেল্লা",
        sub: "পরিষ্কার ফর্মুলা, ডার্মাটোলজিস্ট-পরীক্ষিত এবং সংবেদনশীল ত্বকেও কোমল।",
        ctaLabel: "এখনই কিনুন",
        layout: "stacked",
        overlay: "light",
        bannerUrl: IMG.hero,
        bannerObjectFit: "cover",
      },
      {
        id: `tpl_${id}_bn_features`,
        type: "feature-grid",
        sourceKey: "features",
        heading: "কী আছে (আর কী নেই)",
        items: [
          { title: "ডার্মাটোলজিস্ট পরীক্ষিত", body: "সংবেদনশীল ত্বকের জন্য প্যাচ-টেস্ট করা দৈনন্দিন ফর্মুলা।" },
          { title: "প্যারাবেন-মুক্ত", body: "প্যারাবেন, সালফেট ও কৃত্রিম সুগন্ধি নেই।" },
          { title: "ক্রুয়েলটি-ফ্রি", body: "পশুর উপর কখনো পরীক্ষা করা হয়নি — আমাদের বা আমাদের অংশীদারদের কাছে।" },
        ],
      },
      {
        id: `tpl_${id}_bn_bullets`,
        type: "bullet-list",
        sourceKey: "bullets",
        heading: "কাদের জন্য",
        items: [
          "কম্বিনেশন ও সংবেদনশীল ত্বক",
          "মেকআপের নিচে বা খালি ত্বকে দৈনিক ব্যবহারে",
          "যারা সুগন্ধি-মুক্ত ফর্মুলা পছন্দ করেন",
        ],
      },
      {
        id: `tpl_${id}_bn_faq`,
        type: "faq",
        sourceKey: "faq",
        heading: "আপনার প্রশ্নের উত্তর",
        items: [
          { q: "সংবেদনশীল ত্বকের জন্য কি নিরাপদ?", a: "হ্যাঁ — এটি সুগন্ধি-মুক্ত ও ডার্মাটোলজিস্ট পরীক্ষিত।" },
          { q: "একটি বোতল কতদিন চলে?", a: "প্রতিদিন ব্যবহারে প্রায় ৬–৮ সপ্তাহ।" },
        ],
      },
      {
        id: `tpl_${id}_bn_cta`,
        type: "cta",
        sourceKey: "cta",
        heading: "আজই রুটিন শুরু করুন",
        body: "ছোট একটি অভ্যাসেই পাবেন সেরা ত্বক।",
        ctaLabel: "অর্ডার করুন",
      },
    ],
  },
};

export default template;
