import type { LandingTemplate } from "../types";

const id = "fashion-noir";

const IMG = {
  hero: "https://images.unsplash.com/photo-1539109136881-3be0616acf4b?auto=format&fit=crop&w=1600&q=80",
} as const;

const template: LandingTemplate = {
  id,
  name: "Noir Boutique",
  description: "Dark, editorial-feel layout for fashion and apparel drops.",
  tier: "free",
  category: "classic-gallery",
  previewImage: `/templates/${id}.svg`,
  theme: {
    primary: "#0F0F10",
    accent: "#D4AF37",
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
        eyebrow: "NEW DROP",
        heading: "Wear the season you feel",
        sub: "Considered cuts, honest fabrics, and a palette that respects your closet.",
        ctaLabel: "Shop the drop",
        layout: "overlay",
        overlay: "strong",
        bannerUrl: IMG.hero,
        bannerObjectFit: "cover",
      },
      {
        id: `tpl_${id}_en_features`,
        type: "feature-grid",
        sourceKey: "features",
        heading: "Crafted details",
        items: [
          { title: "Premium fabric", body: "Hand-picked cotton and linen, pre-shrunk for a perfect fit." },
          { title: "Tailored fit", body: "Sized on real bodies — no guesswork, no surprises." },
          { title: "Limited runs", body: "Small batches so every piece feels yours, not someone else's." },
        ],
      },
      {
        id: `tpl_${id}_en_image_text`,
        type: "image-text",
        sourceKey: "image-text",
        heading: "Designed in Dhaka",
        body: "Every silhouette starts as a sketch in our studio and ends in a small-batch run with trusted local makers. You get newness without the fast-fashion hangover.",
        side: "left",
      },
      {
        id: `tpl_${id}_en_faq`,
        type: "faq",
        sourceKey: "faq",
        heading: "Good to know",
        items: [
          { q: "How does sizing run?", a: "True to size. When in doubt, size up for a relaxed fit." },
          { q: "Shipping & returns?", a: "Free returns within 7 days. Exchanges are on us." },
        ],
      },
      {
        id: `tpl_${id}_en_cta`,
        type: "cta",
        sourceKey: "cta",
        heading: "Secure your size",
        body: "Drops sell through quickly — don't wait on this one.",
        ctaLabel: "Add to bag",
      },
    ],
    bn: [
      {
        id: `tpl_${id}_bn_hero`,
        type: "hero",
        sourceKey: "hero",
        eyebrow: "নতুন কালেকশন",
        heading: "যে ঋতু আপনাকে ডাকে, সেটাই পরুন",
        sub: "সুচিন্তিত কাট, আসল কাপড়, এবং ওয়ার্ড্রোবকে সম্মান জানানো রঙের প্যালেট।",
        ctaLabel: "কালেকশন দেখুন",
        layout: "overlay",
        overlay: "strong",
        bannerUrl: IMG.hero,
        bannerObjectFit: "cover",
      },
      {
        id: `tpl_${id}_bn_features`,
        type: "feature-grid",
        sourceKey: "features",
        heading: "যত্নের স্পর্শ",
        items: [
          { title: "প্রিমিয়াম কাপড়", body: "হাতে বাছাই করা সুতি ও লিনেন, প্রি-শ্রাংক করা — ফিটিং নিখুঁত রাখতে।" },
          { title: "টেইলর ফিট", body: "প্রকৃত শরীরের মাপে সাইজিং — অনুমান নয়, বাস্তব।" },
          { title: "সীমিত সংস্করণ", body: "ছোট ব্যাচে তৈরি — প্রতিটি পোশাককেই নিজের মতো মনে হবে।" },
        ],
      },
      {
        id: `tpl_${id}_bn_image_text`,
        type: "image-text",
        sourceKey: "image-text",
        heading: "ঢাকায় ডিজাইন করা",
        body: "প্রতিটি সিলুয়েট আমাদের স্টুডিওতে স্কেচ হিসেবে শুরু হয়, আর বিশ্বস্ত স্থানীয় কারিগরদের সাথে ছোট ব্যাচে শেষ হয়। ফাস্ট-ফ্যাশনের বোঝা ছাড়াই আপনি পাবেন নতুনত্ব।",
        side: "left",
      },
      {
        id: `tpl_${id}_bn_faq`,
        type: "faq",
        sourceKey: "faq",
        heading: "জানা ভালো",
        items: [
          { q: "সাইজিং কেমন?", a: "সঠিক মাপে। দ্বিধায় থাকলে রিল্যাক্সড ফিটের জন্য এক সাইজ বড় নিন।" },
          { q: "শিপিং ও রিটার্ন?", a: "৭ দিনের মধ্যে ফ্রি রিটার্ন। এক্সচেঞ্জের খরচ আমাদের।" },
        ],
      },
      {
        id: `tpl_${id}_bn_cta`,
        type: "cta",
        sourceKey: "cta",
        heading: "নিজের সাইজটি বুক করে রাখুন",
        body: "কালেকশন দ্রুত শেষ হয়ে যায় — অপেক্ষা না করাই ভালো।",
        ctaLabel: "ব্যাগে যোগ করুন",
      },
    ],
  },
};

export default template;
