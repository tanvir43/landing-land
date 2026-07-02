import type { LandingTemplate } from "../types";

const id = "educational-book-commerce";

const IMG = {
  cover:
    "https://images.unsplash.com/photo-1544947950-fa07a98d237f?auto=format&fit=crop&w=1600&q=80",
  spread:
    "https://images.unsplash.com/photo-1512820790809-4a0f4a0e0c0e?auto=format&fit=crop&w=800&q=80",
  page:
    "https://images.unsplash.com/photo-1481627834876-b7833e8f5570?auto=format&fit=crop&w=800&q=80",
  quiz:
    "https://images.unsplash.com/photo-1596464712207-15c4a5aeefa0?auto=format&fit=crop&w=800&q=80",
} as const;

const template: LandingTemplate = {
  id,
  name: "Educational Book Commerce",
  description:
    "Kids-book themed landing with Bengali-first copy: benefits, preview highlights, FAQs, and a simple checkout section.",
  tier: "free",
  productPlan: "regular",
  category: "store-campaign",
  previewImage: `/templates/${id}.svg`,
  theme: {
    primary: "#E85555",
    accent: "#FF6B6B",
    bgStyle: "light",
    fontDisplay: "sans",
    defaultLocale: "bn",
    educationalSkin: "kids-book",
  },
  defaultLocale: "bn",
  blocksByLocale: {
    bn: [
      {
        id: `tpl_${id}_bn_hero`,
        type: "hero",
        sourceKey: "hero",
        eyebrow: "শিশুদের বই · ঘরে বসে অর্ডার",
        heading: "বই পড়া হবে মজা আর শেখা হবে সহজ",
        sub: "বয়সভিত্তিক কনটেন্ট · সুন্দর ইলাস্ট্রেশন · COD যেখানে পাঠাই",
        ctaLabel: "অর্ডার করুন",
        layout: "stacked",
        overlay: "light",
        bannerUrl: IMG.cover,
        bannerObjectFit: "cover",
      },
      {
        id: `tpl_${id}_bn_benefits`,
        type: "feature-grid",
        sourceKey: "benefits",
        heading: "এই বইতে যা পাবেন",
        items: [
          { title: "ছোট ছোট লেসন", body: "প্রতিদিন ১০–১৫ মিনিটেই এগিয়ে যাওয়া যায়।" },
          { title: "মজার অনুশীলন", body: "ছবি দেখে শেখা — শিশুরা সহজে মনে রাখে।" },
          { title: "অভিভাবক গাইড", body: "কীভাবে পড়াবেন — ছোট নির্দেশনা সাথে আছে।" },
          { title: "প্র্যাকটিস পেজ", body: "শেষে রিভিশন ও অনুশীলনের জন্য আলাদা অংশ।" },
        ],
      },
      {
        id: `tpl_${id}_bn_preview`,
        type: "package-grid",
        sourceKey: "preview",
        heading: "ভিতরে কী আছে (ঝলক)",
        subheading: "কয়েকটি অধ্যায়ের নাম — পুরো তালিকা বইতে",
        items: [
          { title: "অধ্যায় ১", body: "অক্ষর চেনা · শব্দ বানানো", imageUrl: IMG.spread },
          { title: "অধ্যায় ২", body: "ছবি দেখে বাক্য", imageUrl: IMG.page },
          { title: "অধ্যায় ৩", body: "ছড়া · গল্প · পড়ার অভ্যাস", imageUrl: IMG.quiz },
          { title: "অধ্যায় ৪", body: "রিভিশন ও কুইজ", imageUrl: IMG.cover },
        ],
      },
      {
        id: `tpl_${id}_bn_trust`,
        type: "metrics",
        sourceKey: "trust",
        items: [
          { value: "COD", label: "যেখানে ডেলিভারি" },
          { value: "২৪", suffix: "ঘণ্টা", label: "ডিসপ্যাচ টার্গেট" },
          { value: "৭", suffix: "দিন", label: "সাপোর্ট উইন্ডো" },
        ],
      },
      {
        id: `tpl_${id}_bn_faq`,
        type: "faq",
        sourceKey: "faq",
        heading: "প্রশ্নোত্তর",
        items: [
          { q: "কোন বয়সের জন্য উপযোগী?", a: "সাধারণত ৪–৮ বছরের জন্য। আপনার শিশুর লেভেল অনুযায়ী শুরু করতে পারবেন।" },
          { q: "ডেলিভারি কত দিনে?", a: "লোকেশন অনুযায়ী সাধারণত ১–৩ দিনের মধ্যে।" },
          { q: "COD আছে?", a: "হ্যাঁ — COD যেখানে ডেলিভারি করি সেখানে প্রযোজ্য।" },
          { q: "প্রশ্ন থাকলে কীভাবে যোগাযোগ করব?", a: "অর্ডার করার আগে/পরে হোয়াটসঅ্যাপে মেসেজ করুন।" },
        ],
      },
      {
        id: `tpl_${id}_bn_checkout`,
        type: "checkout",
        sourceKey: "checkout",
        heading: "অর্ডার কনফার্ম করুন",
        layout: "inline",
      },
      {
        id: `tpl_${id}_bn_cta`,
        type: "cta",
        sourceKey: "cta",
        heading: "আপনার শিশুর পড়া শুরু হোক আজই",
        body: "স্টক সীমিত থাকলে আগে অর্ডার করুন।",
        ctaLabel: "এখনই অর্ডার",
      },
    ],
    en: [
      {
        id: `tpl_${id}_en_hero`,
        type: "hero",
        sourceKey: "hero",
        eyebrow: "Kids book · order from home",
        heading: "Make reading fun and learning easy",
        sub: "Age-appropriate content · lovely illustrations · COD where we deliver",
        ctaLabel: "Place order",
        layout: "stacked",
        overlay: "light",
        bannerUrl: IMG.cover,
        bannerObjectFit: "cover",
      },
      {
        id: `tpl_${id}_en_benefits`,
        type: "feature-grid",
        sourceKey: "benefits",
        heading: "What you’ll get inside",
        items: [
          { title: "Short lessons", body: "Progress in 10–15 minutes a day." },
          { title: "Fun practice", body: "Learn with pictures — easier to remember." },
          { title: "Parent guide", body: "Simple instructions to teach with confidence." },
          { title: "Practice pages", body: "Review and exercises at the end." },
        ],
      },
      {
        id: `tpl_${id}_en_preview`,
        type: "package-grid",
        sourceKey: "preview",
        heading: "A quick peek inside",
        subheading: "Sample chapter titles — full list in the book",
        items: [
          { title: "Chapter 1", body: "Letters · building words", imageUrl: IMG.spread },
          { title: "Chapter 2", body: "Picture-to-sentence", imageUrl: IMG.page },
          { title: "Chapter 3", body: "Rhymes · stories · reading habit", imageUrl: IMG.quiz },
          { title: "Chapter 4", body: "Review & quiz", imageUrl: IMG.cover },
        ],
      },
      {
        id: `tpl_${id}_en_trust`,
        type: "metrics",
        sourceKey: "trust",
        items: [
          { value: "COD", label: "where we deliver" },
          { value: "24", suffix: "h", label: "dispatch target" },
          { value: "7", suffix: "day", label: "support window" },
        ],
      },
      {
        id: `tpl_${id}_en_faq`,
        type: "faq",
        sourceKey: "faq",
        heading: "FAQs",
        items: [
          { q: "What age is it for?", a: "Typically ages 4–8. You can start based on your child’s level." },
          { q: "How long does delivery take?", a: "Usually 1–3 days depending on location." },
          { q: "Do you offer COD?", a: "Yes — available where we deliver." },
          { q: "How can I contact you?", a: "Message us on WhatsApp before or after ordering." },
        ],
      },
      {
        id: `tpl_${id}_en_checkout`,
        type: "checkout",
        sourceKey: "checkout",
        heading: "Confirm your order",
        layout: "inline",
      },
      {
        id: `tpl_${id}_en_cta`,
        type: "cta",
        sourceKey: "cta",
        heading: "Start your child’s reading journey today",
        body: "If stock is limited, order early.",
        ctaLabel: "Order now",
      },
    ],
  },
};

export default template;

