import type { LandingTemplate } from "../types";

const id = "kids-brain-development";

const IMG = {
  hero: "https://images.unsplash.com/photo-1472162072942-cd5147eb3902?auto=format&fit=crop&w=1600&q=80",
  puzzle: "https://images.unsplash.com/photo-1606092195730-5d7b9af1efc5?auto=format&fit=crop&w=800&q=80",
  memory: "https://images.unsplash.com/photo-1566576912321-d58ddd7a6088?auto=format&fit=crop&w=800&q=80",
  creative: "https://images.unsplash.com/photo-1513475382585-d06e58bcb0e0?auto=format&fit=crop&w=800&q=80",
  guide: "https://images.unsplash.com/photo-1544776193-352d25ca82cd?auto=format&fit=crop&w=800&q=80",
} as const;

const template: LandingTemplate = {
  id,
  name: "Kids Brain Development",
  description:
    "Playful, Bengali-first landing for kids' brain-development products: benefits, activity packs, parent reviews, FAQs and a simple checkout.",
  tier: "free",
  productPlan: "regular",
  category: "store-campaign",
  previewImage: `/templates/${id}.svg`,
  theme: {
    primary: "#7C3AED",
    accent: "#22C55E",
    bgStyle: "light",
    fontDisplay: "sans",
    defaultLocale: "bn",
  },
  defaultLocale: "bn",
  blocksByLocale: {
    bn: [
      {
        id: `tpl_${id}_bn_hero`,
        type: "hero",
        sourceKey: "hero",
        eyebrow: "শিশুর ব্রেইন ডেভেলপমেন্ট · ঘরে বসে অর্ডার",
        heading: "খেলার ছলে শিশুর বুদ্ধি বিকাশ",
        sub: "বয়সভিত্তিক অ্যাক্টিভিটি · মনোযোগ ও স্মৃতিশক্তি বাড়ায় · COD যেখানে পাঠাই",
        ctaLabel: "অর্ডার করুন",
        layout: "stacked",
        bannerHeight: "lg",
        overlay: "light",
        bannerUrl: IMG.hero,
        bannerObjectFit: "cover",
      },
      {
        id: `tpl_${id}_bn_benefits`,
        type: "feature-grid",
        sourceKey: "benefits",
        heading: "কেন শিশুর জন্য উপকারী",
        items: [
          { title: "মনোযোগ বাড়ায়", body: "ধাপে ধাপে অ্যাক্টিভিটিতে শিশুর ফোকাস তৈরি হয়।" },
          { title: "স্মৃতিশক্তি ও যুক্তি", body: "মেমরি গেম ও পাজলে চিন্তা করার অভ্যাস গড়ে।" },
          { title: "হাতের দক্ষতা", body: "রঙ, আকৃতি ও ফাইন-মোটর স্কিল চর্চা হয়।" },
          { title: "স্ক্রিন ছাড়া শেখা", body: "মোবাইল ছাড়াই মজার শেখা — চোখের জন্য নিরাপদ।" },
        ],
      },
      {
        id: `tpl_${id}_bn_milestones`,
        type: "metrics",
        sourceKey: "milestones",
        heading: "এক নজরে",
        items: [
          { value: "৩-৮", suffix: "বছর", label: "উপযোগী বয়স" },
          { value: "৫০", suffix: "+", label: "অ্যাক্টিভিটি" },
          { value: "১৫", suffix: "মিনিট", label: "প্রতিদিন যথেষ্ট" },
        ],
      },
      {
        id: `tpl_${id}_bn_kit`,
        type: "package-grid",
        sourceKey: "kit",
        heading: "কিটে যা থাকছে",
        subheading: "বয়স অনুযায়ী সাজানো — ধাপে ধাপে এগিয়ে যাওয়া যায়",
        items: [
          {
            title: "লজিক ও পাজল",
            body: "ম্যাচিং, সিকোয়েন্স ও সমস্যা সমাধানের কার্ড।",
            imageUrl: IMG.puzzle,
          },
          {
            title: "মেমরি গেম",
            body: "জোড়া মেলানো — স্মৃতিশক্তি বাড়ানোর খেলা।",
            imageUrl: IMG.memory,
          },
          {
            title: "ক্রিয়েটিভ অ্যাক্টিভিটি",
            body: "রঙ করা, আঁকা ও হাতে তৈরির কাজ।",
            imageUrl: IMG.creative,
          },
          {
            title: "প্যারেন্ট গাইড",
            body: "কীভাবে খেলাবেন — সহজ নির্দেশনা সাথে।",
            imageUrl: IMG.guide,
          },
        ],
      },
      {
        id: `tpl_${id}_bn_routine`,
        type: "usecases",
        sourceKey: "routine",
        heading: "প্রতিদিন কীভাবে ব্যবহার করবেন",
        items: [
          { title: "১. একটি অ্যাক্টিভিটি বাছুন", body: "শিশুর মুড অনুযায়ী একটি কার্ড বা গেম নিন।" },
          { title: "২. ১৫ মিনিট একসাথে", body: "পাশে বসে উৎসাহ দিন — চাপ নয়, মজা।" },
          { title: "৩. প্রগ্রেস দেখুন", body: "ধীরে ধীরে কঠিন লেভেলে এগিয়ে যান।" },
        ],
      },
      {
        id: `tpl_${id}_bn_reviews`,
        type: "testimonials",
        sourceKey: "reviews",
        heading: "অভিভাবকদের মতামত",
        items: [
          { name: "রিমা, ঢাকা", body: "আমার মেয়ে এখন মোবাইল কম চায়, খেলতে খেলতে অনেক কিছু শিখছে।", rating: 5 },
          { name: "সাকিব, চট্টগ্রাম", body: "মনোযোগ আগের চেয়ে অনেক ভালো হয়েছে। দামের তুলনায় দারুণ।", rating: 5 },
          { name: "নুসরাত, সিলেট", body: "প্যাকেজিং সুন্দর, অ্যাক্টিভিটিগুলো বয়স অনুযায়ী সাজানো।", rating: 5 },
        ],
      },
      {
        id: `tpl_${id}_bn_faq`,
        type: "faq",
        sourceKey: "faq",
        heading: "প্রশ্নোত্তর",
        items: [
          { q: "কোন বয়সের জন্য?", a: "সাধারণত ৩–৮ বছরের জন্য। শিশুর লেভেল অনুযায়ী শুরু করতে পারবেন।" },
          { q: "এতে শিশুর কী উপকার হয়?", a: "মনোযোগ, স্মৃতিশক্তি, যুক্তি ও হাতের দক্ষতা বিকাশে সাহায্য করে।" },
          { q: "ডেলিভারি কত দিনে?", a: "লোকেশন অনুযায়ী সাধারণত ১–৩ দিনের মধ্যে।" },
          { q: "COD আছে?", a: "হ্যাঁ — যেখানে ডেলিভারি করি সেখানে COD প্রযোজ্য।" },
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
        heading: "আজই শুরু হোক শিশুর বুদ্ধি বিকাশের যাত্রা",
        body: "স্টক সীমিত — আগে অর্ডার করলে আগে পাবেন।",
        ctaLabel: "এখনই অর্ডার",
      },
    ],
    en: [
      {
        id: `tpl_${id}_en_hero`,
        type: "hero",
        sourceKey: "hero",
        eyebrow: "Kids brain development · order from home",
        heading: "Grow your child's mind through play",
        sub: "Age-based activities · builds focus & memory · COD where we deliver",
        ctaLabel: "Place order",
        layout: "stacked",
        bannerHeight: "lg",
        overlay: "light",
        bannerUrl: IMG.hero,
        bannerObjectFit: "cover",
      },
      {
        id: `tpl_${id}_en_benefits`,
        type: "feature-grid",
        sourceKey: "benefits",
        heading: "Why it helps your child",
        items: [
          { title: "Builds focus", body: "Step-by-step activities grow attention span." },
          { title: "Memory & logic", body: "Memory games and puzzles build thinking habits." },
          { title: "Hand skills", body: "Practice colors, shapes and fine-motor skills." },
          { title: "Screen-free learning", body: "Fun learning without a phone — easy on the eyes." },
        ],
      },
      {
        id: `tpl_${id}_en_milestones`,
        type: "metrics",
        sourceKey: "milestones",
        heading: "At a glance",
        items: [
          { value: "3-8", suffix: "yrs", label: "Best age range" },
          { value: "50", suffix: "+", label: "Activities" },
          { value: "15", suffix: "min", label: "A day is enough" },
        ],
      },
      {
        id: `tpl_${id}_en_kit`,
        type: "package-grid",
        sourceKey: "kit",
        heading: "What's in the kit",
        subheading: "Organised by age — progress step by step",
        items: [
          {
            title: "Logic & puzzles",
            body: "Matching, sequencing and problem-solving cards.",
            imageUrl: IMG.puzzle,
          },
          {
            title: "Memory games",
            body: "Pair-matching games that boost memory.",
            imageUrl: IMG.memory,
          },
          {
            title: "Creative activities",
            body: "Coloring, drawing and hands-on craft.",
            imageUrl: IMG.creative,
          },
          {
            title: "Parent guide",
            body: "Simple instructions on how to play together.",
            imageUrl: IMG.guide,
          },
        ],
      },
      {
        id: `tpl_${id}_en_routine`,
        type: "usecases",
        sourceKey: "routine",
        heading: "How to use it daily",
        items: [
          { title: "1. Pick an activity", body: "Choose a card or game based on your child's mood." },
          { title: "2. 15 minutes together", body: "Sit beside them and encourage — fun, not pressure." },
          { title: "3. Track progress", body: "Move on to harder levels gradually." },
        ],
      },
      {
        id: `tpl_${id}_en_reviews`,
        type: "testimonials",
        sourceKey: "reviews",
        heading: "What parents say",
        items: [
          { name: "Rima, Dhaka", body: "My daughter asks for the phone less now and learns while playing.", rating: 5 },
          { name: "Sakib, Chattogram", body: "Her focus is much better. Great value for the price.", rating: 5 },
          { name: "Nusrat, Sylhet", body: "Lovely packaging and activities are nicely age-graded.", rating: 5 },
        ],
      },
      {
        id: `tpl_${id}_en_faq`,
        type: "faq",
        sourceKey: "faq",
        heading: "FAQs",
        items: [
          { q: "What age is it for?", a: "Typically ages 3–8. Start based on your child's level." },
          { q: "How does it help my child?", a: "Supports focus, memory, logic and hand skills." },
          { q: "How long does delivery take?", a: "Usually 1–3 days depending on location." },
          { q: "Do you offer COD?", a: "Yes — available where we deliver." },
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
        heading: "Start your child's brain-development journey today",
        body: "Limited stock — order early to get yours first.",
        ctaLabel: "Order now",
      },
    ],
  },
};

export default template;
