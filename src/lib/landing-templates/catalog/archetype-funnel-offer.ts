import type { LandingTemplate } from "../types";

const id = "archetype-funnel-offer";

const IMG = {
  hero: "https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?auto=format&fit=crop&w=1600&q=80",
} as const;

const template: LandingTemplate = {
  id,
  name: "Funnel / step offer (starter)",
  description:
    "Premium starter for minimal step-style offer pages — tighten copy and blocks to match your funnel.",
  tier: "premium",
  category: "funnel-offer",
  previewImage: `/templates/minimal-mono.svg`,
  theme: {
    primary: "#0f172a",
    accent: "#ea580c",
    bgStyle: "light",
    defaultLocale: "bn",
  },
  defaultLocale: "bn",
  blocksByLocale: {
    bn: [
      {
        id: `tpl_${id}_bn_hero`,
        type: "hero",
        sourceKey: "hero",
        eyebrow: "অফার",
        heading: "স্পষ্ট প্রতিশ্রুতি, তারপর অর্ডার",
        sub: "স্পষ্ট হেডলাইন, সংক্ষিপ্ত প্রমাণ — শেষে চেকআউট ফর্মে নামান।",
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
        heading: "কেন এখনই",
        items: [
          { title: "সৎ দাম", body: "লুকানো ফি নেই।" },
          { title: "দ্রুত ডেলিভারি", body: "নিশ্চিত সময়সূচি।" },
        ],
      },
      {
        id: `tpl_${id}_bn_cta`,
        type: "cta",
        sourceKey: "cta",
        heading: "প্রস্তুত?",
        body: "নিচের চেকআউটে সম্পূর্ণ করুন।",
        ctaLabel: "অর্ডার করুন",
      },
    ],
    en: [
      {
        id: `tpl_${id}_en_hero`,
        type: "hero",
        sourceKey: "hero",
        eyebrow: "Offer",
        heading: "Clear promise, then the order",
        sub: "Clear headlines and light proof — then drop into checkout.",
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
        heading: "Why now",
        items: [
          { title: "Honest price", body: "No hidden fees." },
          { title: "Fast dispatch", body: "Reliable timelines." },
        ],
      },
      {
        id: `tpl_${id}_en_cta`,
        type: "cta",
        sourceKey: "cta",
        heading: "Ready?",
        body: "Complete checkout below.",
        ctaLabel: "Order now",
      },
    ],
  },
};

export default template;
