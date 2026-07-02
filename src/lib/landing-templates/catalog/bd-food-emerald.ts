import type { LandingTemplate } from "../types";

const id = "bd-food-emerald";

const IMG = {
  hero: "https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?auto=format&fit=crop&w=1600&q=80",
} as const;

const template: LandingTemplate = {
  id,
  name: "Emerald Kitchen (BD Food)",
  description: "Bangla-first emerald layout tuned for homemade food brands.",
  tier: "free",
  category: "classic-gallery",
  previewImage: `/templates/${id}.svg`,
  theme: {
    primary: "#047857",
    accent: "#F59E0B",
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
        eyebrow: "ঘরোয়া স্বাদ",
        heading: "নিজের রান্নাঘর থেকে আপনার টেবিলে",
        sub: "তাজা উপকরণ, খাঁটি মসলা — প্রতিদিন নতুন রান্না।",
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
        heading: "কেন আমাদের বেছে নিবেন",
        items: [
          { title: "১০০% হালাল", body: "সমস্ত উপকরণ যাচাই করা হালাল উৎস থেকে।" },
          { title: "প্রিজারভেটিভ ছাড়া", body: "কোনো কৃত্রিম রঙ বা সংরক্ষণকারী নেই।" },
          { title: "ঢাকায় ২৪ ঘণ্টায়", body: "অর্ডার কনফার্মের পরদিনই হাতে পৌঁছে যাবে।" },
        ],
      },
      {
        id: `tpl_${id}_bn_testimonials`,
        type: "testimonials",
        sourceKey: "testimonials",
        heading: "গ্রাহকের মতামত",
        items: [
          { name: "ফাতেমা আক্তার", body: "একদম মায়ের হাতের রান্নার স্বাদ — বারবার অর্ডার করি।", rating: 5 },
          { name: "Rashed H.", body: "Taste and packaging both on point. Highly recommended.", rating: 5 },
        ],
      },
      {
        id: `tpl_${id}_bn_faq`,
        type: "faq",
        sourceKey: "faq",
        heading: "সাধারণ প্রশ্ন",
        items: [
          { q: "ডেলিভারি কতদিন লাগে?", a: "ঢাকায় ১ দিন, ঢাকার বাইরে ২–৩ দিন।" },
          { q: "পেমেন্ট কীভাবে দিব?", a: "ক্যাশ অন ডেলিভারি, bKash এবং Nagad সাপোর্ট করি।" },
        ],
      },
      {
        id: `tpl_${id}_bn_cta`,
        type: "cta",
        sourceKey: "cta",
        heading: "আজই অর্ডার করুন",
        body: "তাজা রান্না, সরাসরি আপনার দরজায়।",
        ctaLabel: "এখন অর্ডার করুন",
      },
    ],
    en: [
      {
        id: `tpl_${id}_en_hero`,
        type: "hero",
        sourceKey: "hero",
        eyebrow: "HOMEMADE TASTE",
        heading: "From our kitchen to your table",
        sub: "Fresh ingredients, authentic spices — new dishes every day.",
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
        heading: "Why choose us",
        items: [
          { title: "100% halal", body: "Every ingredient is sourced from certified halal suppliers." },
          { title: "No preservatives", body: "No artificial colours or preservatives — ever." },
          { title: "Dhaka in 24 hours", body: "Confirmed orders arrive the very next day across Dhaka." },
        ],
      },
      {
        id: `tpl_${id}_en_testimonials`,
        type: "testimonials",
        sourceKey: "testimonials",
        heading: "What customers say",
        items: [
          { name: "Fatema Akter", body: "It tastes exactly like my mother's home cooking — I reorder every week.", rating: 5 },
          { name: "Rashed H.", body: "Taste and packaging both on point. Highly recommended.", rating: 5 },
        ],
      },
      {
        id: `tpl_${id}_en_faq`,
        type: "faq",
        sourceKey: "faq",
        heading: "Frequently asked",
        items: [
          { q: "How long does delivery take?", a: "One day within Dhaka, 2–3 days outside the city." },
          { q: "How can I pay?", a: "Cash on delivery, bKash, and Nagad are all supported." },
        ],
      },
      {
        id: `tpl_${id}_en_cta`,
        type: "cta",
        sourceKey: "cta",
        heading: "Order today",
        body: "Fresh cooking, straight to your door.",
        ctaLabel: "Order now",
      },
    ],
  },
};

export default template;
