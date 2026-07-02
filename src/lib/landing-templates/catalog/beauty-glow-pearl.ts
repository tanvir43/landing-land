import type { LandingTemplate } from "../types";

const id = "beauty-glow-pearl";

const IMG = {
  hero: "https://images.unsplash.com/photo-1620916566392-75a4ca1b5daa?auto=format&fit=crop&w=1600&q=80",
} as const;

const template: LandingTemplate = {
  id,
  name: "Glow Pearl",
  description: "Luxe pearl-and-rose layout for premium skincare and cosmetics.",
  tier: "free",
  category: "classic-gallery",
  previewImage: `/templates/${id}.svg`,
  theme: {
    primary: "#9D174D",
    accent: "#FBCFE8",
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
        eyebrow: "THE GLOW EDIT",
        heading: "Skincare that earns its place",
        sub: "Clinically-backed actives, wrapped in a routine that feels like a ritual.",
        ctaLabel: "Start your ritual",
        layout: "stacked",
        overlay: "light",
        bannerUrl: IMG.hero,
        bannerObjectFit: "cover",
      },
      {
        id: `tpl_${id}_en_features`,
        type: "feature-grid",
        sourceKey: "features",
        heading: "What makes it work",
        items: [
          { title: "Clinical actives", body: "Niacinamide, peptides, and hyaluronic acid at effective concentrations." },
          { title: "Dermatologist formulated", body: "Developed with board-certified dermatologists, patch-tested on real skin." },
          { title: "Clean & conscious", body: "Vegan, cruelty-free, and free from the 1,300 ingredients banned in the EU." },
        ],
      },
      {
        id: `tpl_${id}_en_usecases`,
        type: "usecases",
        sourceKey: "usecases",
        heading: "A routine for your day",
        items: [
          { title: "Morning", body: "Gentle cleanse, vitamin C serum, and SPF — ready before coffee." },
          { title: "Evening", body: "Double cleanse, retinol, and a ceramide cream to repair overnight." },
          { title: "Weekly", body: "A resurfacing mask and hydrating treatment for that reset feeling." },
        ],
      },
      {
        id: `tpl_${id}_en_testimonials`,
        type: "testimonials",
        sourceKey: "testimonials",
        heading: "Results people talk about",
        items: [
          { name: "Tania H.", body: "Three weeks in, my skin looks lit-from-within — not filtered.", rating: 5 },
          { name: "Mehrin S.", body: "Finally a routine that actually works for combination skin.", rating: 5 },
        ],
      },
      {
        id: `tpl_${id}_en_faq`,
        type: "faq",
        sourceKey: "faq",
        heading: "Before you order",
        items: [
          { q: "How soon will I see results?", a: "Most customers see a visible change in 2–3 weeks of consistent use." },
          { q: "Is it safe during pregnancy?", a: "The retinol isn't — but the rest of the line is pregnancy-safe." },
        ],
      },
      {
        id: `tpl_${id}_en_cta`,
        type: "cta",
        sourceKey: "cta",
        heading: "Gift yourself the glow",
        body: "Complete the set and save on your first routine.",
        ctaLabel: "Shop the set",
      },
    ],
    bn: [
      {
        id: `tpl_${id}_bn_hero`,
        type: "hero",
        sourceKey: "hero",
        eyebrow: "দ্য গ্লো এডিট",
        heading: "যে স্কিনকেয়ার নিজের জায়গা অর্জন করে",
        sub: "ক্লিনিক্যালি প্রমাণিত উপাদান, এমন রুটিনে — যা এক আচারের মতোই অনুভূত হয়।",
        ctaLabel: "রিচুয়াল শুরু করুন",
        layout: "stacked",
        overlay: "light",
        bannerUrl: IMG.hero,
        bannerObjectFit: "cover",
      },
      {
        id: `tpl_${id}_bn_features`,
        type: "feature-grid",
        sourceKey: "features",
        heading: "কেন এটি কাজ করে",
        items: [
          { title: "ক্লিনিক্যাল উপাদান", body: "নায়াসিনামাইড, পেপটাইড ও হায়ালুরনিক অ্যাসিড — কার্যকর মাত্রায়।" },
          { title: "ডার্মাটোলজিস্ট-ফর্মুলেটেড", body: "বোর্ড-সার্টিফায়েড ডার্মাটোলজিস্টদের সাথে তৈরি, প্রকৃত ত্বকে পরীক্ষিত।" },
          { title: "ক্লিন ও সচেতন", body: "ভেগান, ক্রুয়েলটি-ফ্রি এবং EU-তে নিষিদ্ধ ১,৩০০ উপাদান থেকে মুক্ত।" },
        ],
      },
      {
        id: `tpl_${id}_bn_usecases`,
        type: "usecases",
        sourceKey: "usecases",
        heading: "আপনার দিনের জন্য একটি রুটিন",
        items: [
          { title: "সকাল", body: "কোমল ক্লিনজ, ভিটামিন C সিরাম আর SPF — কফির আগেই প্রস্তুত।" },
          { title: "সন্ধ্যা", body: "ডাবল ক্লিনজ, রেটিনল আর সেরামাইড ক্রিম — রাতে মেরামতের জন্য।" },
          { title: "সাপ্তাহিক", body: "রিসার্ফেসিং মাস্ক ও হাইড্রেটিং ট্রিটমেন্ট — রিসেট অনুভূতির জন্য।" },
        ],
      },
      {
        id: `tpl_${id}_bn_testimonials`,
        type: "testimonials",
        sourceKey: "testimonials",
        heading: "যে ফলাফল নিয়ে সবাই কথা বলে",
        items: [
          { name: "তানিয়া এইচ.", body: "তিন সপ্তাহেই ত্বক ভেতর থেকে উজ্জ্বল — ফিল্টার নয়, সত্যিই।", rating: 5 },
          { name: "মেহরিন এস.", body: "অবশেষে একটি রুটিন যা কম্বিনেশন ত্বকে সত্যিই কাজ করে।", rating: 5 },
        ],
      },
      {
        id: `tpl_${id}_bn_faq`,
        type: "faq",
        sourceKey: "faq",
        heading: "অর্ডারের আগে",
        items: [
          { q: "ফলাফল কত দ্রুত দেখব?", a: "নিয়মিত ব্যবহারে বেশিরভাগ গ্রাহক ২–৩ সপ্তাহেই দৃশ্যমান পরিবর্তন দেখেন।" },
          { q: "গর্ভাবস্থায় নিরাপদ?", a: "রেটিনল নয় — তবে বাকি লাইনের সব পণ্য প্রেগন্যান্সি-সেফ।" },
        ],
      },
      {
        id: `tpl_${id}_bn_cta`,
        type: "cta",
        sourceKey: "cta",
        heading: "নিজেকে উপহার দিন জেল্লা",
        body: "পুরো সেট নিন আর প্রথম রুটিনে সাশ্রয় করুন।",
        ctaLabel: "সেট কিনুন",
      },
    ],
  },
};

export default template;
