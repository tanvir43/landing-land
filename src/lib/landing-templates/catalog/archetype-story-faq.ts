import type { LandingTemplate } from "../types";

const id = "archetype-story-faq";

const template: LandingTemplate = {
  id,
  name: "Story + FAQ (starter)",
  description:
    "Premium starter for long-form story, nutrition or origin copy with a strong FAQ band before checkout.",
  tier: "premium",
  category: "story-faq",
  previewImage: `/templates/bd-food-emerald.svg`,
  theme: {
    primary: "#047857",
    accent: "#f59e0b",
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
        eyebrow: "গল্প",
        heading: "উৎস থেকে টেবিল পর্যন্ত",
        sub: "অঞ্চল, প্রক্রিয়া, বিশ্বাস — তারপর প্রশ্নোত্তর।",
        ctaLabel: "জানুন",
        layout: "stacked",
        overlay: "medium",
      },
      {
        id: `tpl_${id}_bn_story`,
        type: "bullet-list",
        sourceKey: "highlights",
        heading: "কেন আলাদা",
        items: [
          "প্রাকৃতিক প্রক্রিয়া",
          "কেমিক্যালমুক্ত প্রতিশ্রুতি",
          "পরিবারের জন্য নিরাপদ",
        ],
      },
      {
        id: `tpl_${id}_bn_faq`,
        type: "faq",
        sourceKey: "faq",
        heading: "সাধারণ জিজ্ঞাসা",
        items: [
          { q: "কতদিন ভালো থাকে?", a: "শুকনো, ঠান্ডা জায়গায় সংরক্ষণ করুন।" },
          { q: "ডেলিভারি?", a: "ঢাকা / বাইরে সময়সূচি লিখুন।" },
        ],
      },
      {
        id: `tpl_${id}_bn_cta`,
        type: "cta",
        sourceKey: "cta",
        heading: "নিশ্চিত করতে",
        body: "নিচে অর্ডার সম্পূর্ণ করুন।",
        ctaLabel: "অর্ডার করুন",
      },
    ],
    en: [
      {
        id: `tpl_${id}_en_hero`,
        type: "hero",
        sourceKey: "hero",
        eyebrow: "Story",
        heading: "From source to table",
        sub: "Region, process, trust — then objections in FAQ.",
        ctaLabel: "Learn more",
        layout: "stacked",
        overlay: "medium",
      },
      {
        id: `tpl_${id}_en_story`,
        type: "bullet-list",
        sourceKey: "highlights",
        heading: "Why it stands out",
        items: ["Natural process", "Chemical-free promise", "Family safe"],
      },
      {
        id: `tpl_${id}_en_faq`,
        type: "faq",
        sourceKey: "faq",
        heading: "Common questions",
        items: [
          { q: "How long does it keep?", a: "Store cool and dry." },
          { q: "Delivery?", a: "State your city timelines here." },
        ],
      },
      {
        id: `tpl_${id}_en_cta`,
        type: "cta",
        sourceKey: "cta",
        heading: "When you are ready",
        body: "Complete your order below.",
        ctaLabel: "Order now",
      },
    ],
  },
};

export default template;
