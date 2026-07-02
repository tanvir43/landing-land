import type { LandingTemplate } from "../types";

const id = "generic-aurora";

const IMG = {
  hero: "https://images.unsplash.com/photo-1618005182384-a855a4481b0e?auto=format&fit=crop&w=1600&q=80",
} as const;

const template: LandingTemplate = {
  id,
  name: "Aurora Gradient",
  description: "Bold gradient layout that makes any hero product feel modern.",
  tier: "free",
  category: "classic-gallery",
  previewImage: `/templates/${id}.svg`,
  theme: {
    primary: "#7C3AED",
    accent: "#F472B6",
    bgStyle: "dark",
    defaultLocale: "en",
  },
  defaultLocale: "en",
  blocksByLocale: {
    en: [
      {
        id: `tpl_${id}_en_hero`,
        type: "hero",
        sourceKey: "hero",
        eyebrow: "MEET AURORA",
        heading: "The launch that makes them remember you",
        sub: "Built for product launches, pre-orders, and hero offers that need to land.",
        ctaLabel: "Pre-order now",
        layout: "stacked",
        overlay: "medium",
        bannerUrl: IMG.hero,
        bannerObjectFit: "cover",
      },
      {
        id: `tpl_${id}_en_features`,
        type: "feature-grid",
        sourceKey: "features",
        heading: "Why this page converts",
        items: [
          { title: "Focused layout", body: "One product, one promise — no distractions, no second thoughts." },
          { title: "Social proof built-in", body: "Reviews and ratings placed where buyers actually look for them." },
          { title: "Checkout on-page", body: "No extra clicks between 'I want it' and the confirmation screen." },
        ],
      },
      {
        id: `tpl_${id}_en_bullets`,
        type: "bullet-list",
        sourceKey: "bullets",
        heading: "Perfect for",
        items: [
          "New product launches",
          "Limited-edition drops",
          "Pre-order and waitlist pages",
          "Hero offers driven by paid ads",
        ],
      },
      {
        id: `tpl_${id}_en_testimonials`,
        type: "testimonials",
        sourceKey: "testimonials",
        heading: "Teams who ship with Aurora",
        items: [
          { name: "Head of Growth", body: "We launched in a day and hit our first-month target in two weeks.", rating: 5 },
          { name: "Founder, DTC brand", body: "Cleanest pre-order flow we've ever shipped — conversion doubled.", rating: 5 },
        ],
      },
      {
        id: `tpl_${id}_en_faq`,
        type: "faq",
        sourceKey: "faq",
        heading: "The details",
        items: [
          { q: "When will it ship?", a: "Within 2 weeks of launch day — you'll get tracking the moment it leaves." },
          { q: "Can I cancel a pre-order?", a: "Yes, any time before we pack and ship your unit." },
        ],
      },
      {
        id: `tpl_${id}_en_cta`,
        type: "cta",
        sourceKey: "cta",
        heading: "Be first in line",
        body: "Pre-order today and lock in launch-day pricing.",
        ctaLabel: "Reserve mine",
      },
    ],
    bn: [
      {
        id: `tpl_${id}_bn_hero`,
        type: "hero",
        sourceKey: "hero",
        eyebrow: "পরিচিত হোন অরোরার সাথে",
        heading: "যে লঞ্চ তাদের মনে রাখায়",
        sub: "প্রোডাক্ট লঞ্চ, প্রি-অর্ডার আর হিরো অফারের জন্য — যা সত্যিই প্রভাব ফেলতে চায়।",
        ctaLabel: "প্রি-অর্ডার করুন",
        layout: "stacked",
        overlay: "medium",
        bannerUrl: IMG.hero,
        bannerObjectFit: "cover",
      },
      {
        id: `tpl_${id}_bn_features`,
        type: "feature-grid",
        sourceKey: "features",
        heading: "কেন এই পেজ রূপান্তর করে",
        items: [
          { title: "ফোকাসড লেআউট", body: "একটি পণ্য, একটি প্রতিশ্রুতি — মনোযোগ ভঙ্গের কিছু নেই।" },
          { title: "বিল্ট-ইন সোশ্যাল প্রুফ", body: "ক্রেতারা যেখানে খোঁজেন, ঠিক সেখানেই রিভিউ ও রেটিং।" },
          { title: "অন-পেজ চেকআউট", body: "'চাই' থেকে কনফার্মেশন পর্যন্ত — মাঝখানে কোনো অতিরিক্ত ক্লিক নেই।" },
        ],
      },
      {
        id: `tpl_${id}_bn_bullets`,
        type: "bullet-list",
        sourceKey: "bullets",
        heading: "যার জন্য একদম ঠিক",
        items: [
          "নতুন পণ্যের লঞ্চ",
          "লিমিটেড এডিশন ড্রপ",
          "প্রি-অর্ডার ও ওয়েটলিস্ট পেজ",
          "পেইড অ্যাডের হিরো অফার",
        ],
      },
      {
        id: `tpl_${id}_bn_testimonials`,
        type: "testimonials",
        sourceKey: "testimonials",
        heading: "যাঁরা অরোরায় লঞ্চ করেছেন",
        items: [
          { name: "হেড অফ গ্রোথ", body: "এক দিনে লঞ্চ করেছি, দুই সপ্তাহেই প্রথম মাসের টার্গেট ছুঁয়েছি।", rating: 5 },
          { name: "ফাউন্ডার, DTC ব্র্যান্ড", body: "আমাদের ডেলিভার করা সবচেয়ে পরিচ্ছন্ন প্রি-অর্ডার ফ্লো — কনভার্শন দ্বিগুণ হয়েছে।", rating: 5 },
        ],
      },
      {
        id: `tpl_${id}_bn_faq`,
        type: "faq",
        sourceKey: "faq",
        heading: "বিস্তারিত",
        items: [
          { q: "কখন শিপ হবে?", a: "লঞ্চ ডে-র ২ সপ্তাহের মধ্যে — প্যাকেট বের হওয়ার মুহূর্তেই ট্র্যাকিং পাবেন।" },
          { q: "প্রি-অর্ডার বাতিল করা যাবে?", a: "হ্যাঁ — প্যাক ও শিপ হওয়ার আগে যেকোনো সময়।" },
        ],
      },
      {
        id: `tpl_${id}_bn_cta`,
        type: "cta",
        sourceKey: "cta",
        heading: "প্রথম সারিতে থাকুন",
        body: "আজই প্রি-অর্ডার করে লঞ্চ-ডে মূল্য লক করুন।",
        ctaLabel: "আমারটা রিজার্ভ করুন",
      },
    ],
  },
};

export default template;
