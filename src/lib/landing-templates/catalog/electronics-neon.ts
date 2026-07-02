import type { LandingTemplate } from "../types";

const id = "electronics-neon";

const IMG = {
  hero: "https://images.unsplash.com/photo-1498049794561-7780e7231661?auto=format&fit=crop&w=1600&q=80",
} as const;

const template: LandingTemplate = {
  id,
  name: "Neon Circuit",
  description: "Dark neon layout built for gadgets, audio, and tech accessories.",
  tier: "free",
  category: "classic-gallery",
  previewImage: `/templates/${id}.svg`,
  theme: {
    primary: "#0EA5E9",
    accent: "#F0ABFC",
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
        eyebrow: "NEW RELEASE",
        heading: "Tech that gets out of the way",
        sub: "Thoughtful engineering, honest specs, and a warranty that actually answers the phone.",
        ctaLabel: "Buy now",
        layout: "overlay",
        overlay: "strong",
        bannerUrl: IMG.hero,
        bannerObjectFit: "cover",
      },
      {
        id: `tpl_${id}_en_features`,
        type: "feature-grid",
        sourceKey: "features",
        heading: "Built to last",
        items: [
          { title: "Original parts", body: "Every unit ships with genuine, traceable components." },
          { title: "1-year warranty", body: "Full replacement within 12 months — no fine print." },
          { title: "Local service", body: "Repairs handled in-country so you're never without your device long." },
        ],
      },
      {
        id: `tpl_${id}_en_image_text`,
        type: "image-text",
        sourceKey: "image-text",
        heading: "Specs you can trust",
        body: "We publish the real numbers — battery life, signal strength, build materials — so you don't have to reverse-engineer the truth from reviews.",
        side: "right",
      },
      {
        id: `tpl_${id}_en_testimonials`,
        type: "testimonials",
        sourceKey: "testimonials",
        heading: "What buyers say",
        items: [
          { name: "Arif R.", body: "Pairing was instant and the battery genuinely lasts a full workday.", rating: 5 },
          { name: "Nusrat K.", body: "Build quality feels twice the price. Would buy again.", rating: 5 },
        ],
      },
      {
        id: `tpl_${id}_en_faq`,
        type: "faq",
        sourceKey: "faq",
        heading: "Support",
        items: [
          { q: "Is there a warranty?", a: "Yes — 12 months of full replacement coverage." },
          { q: "Do you ship nationwide?", a: "Delivery available across Bangladesh within 2–4 days." },
        ],
      },
      {
        id: `tpl_${id}_en_cta`,
        type: "cta",
        sourceKey: "cta",
        heading: "Upgrade your setup",
        body: "In stock today, shipped tomorrow.",
        ctaLabel: "Order now",
      },
    ],
    bn: [
      {
        id: `tpl_${id}_bn_hero`,
        type: "hero",
        sourceKey: "hero",
        eyebrow: "নতুন রিলিজ",
        heading: "যে টেক আপনার পথে বাধা হয় না",
        sub: "সুচিন্তিত ইঞ্জিনিয়ারিং, সৎ স্পেসিফিকেশন, আর এমন ওয়ারেন্টি যা সত্যিই ফোন ধরে।",
        ctaLabel: "এখনই কিনুন",
        layout: "overlay",
        overlay: "strong",
        bannerUrl: IMG.hero,
        bannerObjectFit: "cover",
      },
      {
        id: `tpl_${id}_bn_features`,
        type: "feature-grid",
        sourceKey: "features",
        heading: "টেকসই, নির্ভরযোগ্য",
        items: [
          { title: "আসল পার্টস", body: "প্রতিটি ইউনিটে জেনুইন, ট্রেসেবল কম্পোনেন্ট।" },
          { title: "১ বছরের ওয়ারেন্টি", body: "১২ মাস পর্যন্ত সম্পূর্ণ রিপ্লেসমেন্ট — কোনো লুকানো শর্ত নেই।" },
          { title: "লোকাল সার্ভিস", body: "দেশেই মেরামত — দীর্ঘ সময় ডিভাইস ছাড়া থাকতে হয় না।" },
        ],
      },
      {
        id: `tpl_${id}_bn_image_text`,
        type: "image-text",
        sourceKey: "image-text",
        heading: "যেসব স্পেসিফিকেশনে আস্থা রাখতে পারেন",
        body: "ব্যাটারি, সিগন্যাল, বিল্ড মেটেরিয়াল — প্রকৃত সংখ্যাগুলো আমরা প্রকাশ করি, যাতে রিভিউ ঘেঁটে সত্য খুঁজতে না হয়।",
        side: "right",
      },
      {
        id: `tpl_${id}_bn_testimonials`,
        type: "testimonials",
        sourceKey: "testimonials",
        heading: "ক্রেতারা যা বলছেন",
        items: [
          { name: "আরিফ আর.", body: "পেয়ারিং এক সেকেন্ডেই, আর ব্যাটারি সত্যিই পুরো কর্মদিবস চলে।", rating: 5 },
          { name: "নুসরাত কে.", body: "বিল্ড কোয়ালিটি দামের দ্বিগুণ মনে হয়। আবারও কিনব।", rating: 5 },
        ],
      },
      {
        id: `tpl_${id}_bn_faq`,
        type: "faq",
        sourceKey: "faq",
        heading: "সাপোর্ট",
        items: [
          { q: "ওয়ারেন্টি আছে কি?", a: "হ্যাঁ — ১২ মাসের ফুল রিপ্লেসমেন্ট কভারেজ।" },
          { q: "সারা দেশে শিপিং হয়?", a: "বাংলাদেশজুড়ে ২–৪ দিনে ডেলিভারি।" },
        ],
      },
      {
        id: `tpl_${id}_bn_cta`,
        type: "cta",
        sourceKey: "cta",
        heading: "নিজের সেটআপ আপগ্রেড করুন",
        body: "আজই স্টকে, আগামীকাল শিপমেন্ট।",
        ctaLabel: "অর্ডার করুন",
      },
    ],
  },
};

export default template;
