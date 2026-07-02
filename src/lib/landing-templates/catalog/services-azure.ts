import type { LandingTemplate } from "../types";

const id = "services-azure";

const IMG = {
  hero: "https://images.unsplash.com/photo-1521737716862-974489f05ea4?auto=format&fit=crop&w=1600&q=80",
} as const;

const template: LandingTemplate = {
  id,
  name: "Azure Services",
  description: "Trust-first blue layout for consultancies and service businesses.",
  tier: "free",
  category: "classic-gallery",
  previewImage: `/templates/${id}.svg`,
  theme: {
    primary: "#1D4ED8",
    accent: "#38BDF8",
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
        eyebrow: "GROW WITH US",
        heading: "Expert help, without the overhead",
        sub: "Book a service that solves a real problem — measurable results in weeks, not months.",
        ctaLabel: "Book a consultation",
        layout: "stacked",
        overlay: "light",
        bannerUrl: IMG.hero,
        bannerObjectFit: "cover",
      },
      {
        id: `tpl_${id}_en_usecases`,
        type: "usecases",
        sourceKey: "usecases",
        heading: "What we help with",
        items: [
          { title: "Launch a new offer", body: "From positioning to a live landing page in under two weeks." },
          { title: "Fix a leaky funnel", body: "Audit traffic, checkout, and follow-up so more visits turn into orders." },
          { title: "Build a retention engine", body: "Emails, SMS, and offers that keep customers coming back." },
        ],
      },
      {
        id: `tpl_${id}_en_testimonials`,
        type: "testimonials",
        sourceKey: "testimonials",
        heading: "Clients say it best",
        items: [
          { name: "Director, Retail Co.", body: "They shipped in 10 days what we'd been stuck on for 6 months.", rating: 5 },
          { name: "Founder, SaaS tool", body: "Clear thinking and faster execution than any team we've hired.", rating: 5 },
        ],
      },
      {
        id: `tpl_${id}_en_faq`,
        type: "faq",
        sourceKey: "faq",
        heading: "Common questions",
        items: [
          { q: "How are projects priced?", a: "Fixed fee per scope — no billable-hours surprises." },
          { q: "When can we start?", a: "We usually have a slot within 1–2 weeks of the first call." },
        ],
      },
      {
        id: `tpl_${id}_en_cta`,
        type: "cta",
        sourceKey: "cta",
        heading: "Let's talk",
        body: "A 20-minute call is enough to know if we're a fit.",
        ctaLabel: "Book a call",
      },
    ],
    bn: [
      {
        id: `tpl_${id}_bn_hero`,
        type: "hero",
        sourceKey: "hero",
        eyebrow: "আমাদের সাথে এগিয়ে চলুন",
        heading: "বাড়তি খরচ ছাড়াই বিশেষজ্ঞ সহায়তা",
        sub: "এমন একটি সেবা বুক করুন যা সত্যিই সমস্যা সমাধান করে — মাস নয়, সপ্তাহেই দৃশ্যমান ফল।",
        ctaLabel: "কনসালটেশন বুক করুন",
        layout: "stacked",
        overlay: "light",
        bannerUrl: IMG.hero,
        bannerObjectFit: "cover",
      },
      {
        id: `tpl_${id}_bn_usecases`,
        type: "usecases",
        sourceKey: "usecases",
        heading: "আমরা যে কাজে সাহায্য করি",
        items: [
          { title: "নতুন অফার চালু করা", body: "পজিশনিং থেকে লাইভ ল্যান্ডিং পেজ — দুই সপ্তাহেরও কম সময়ে।" },
          { title: "ফানেল ঠিক করা", body: "ট্রাফিক, চেকআউট ও ফলো-আপ অডিট করে আরও ভিজিট অর্ডারে রূপ নেয়।" },
          { title: "রিটেনশন ইঞ্জিন তৈরি", body: "ইমেইল, SMS ও অফার — যা গ্রাহকদের ফিরিয়ে আনে।" },
        ],
      },
      {
        id: `tpl_${id}_bn_testimonials`,
        type: "testimonials",
        sourceKey: "testimonials",
        heading: "ক্লায়েন্টদের কথাই শেষ কথা",
        items: [
          { name: "পরিচালক, রিটেইল কোং", body: "৬ মাস ধরে যা আটকে ছিল, তারা ১০ দিনে ডেলিভার করেছেন।", rating: 5 },
          { name: "ফাউন্ডার, SaaS টুল", body: "যেকোনো টিমের চেয়ে পরিষ্কার চিন্তা ও দ্রুত বাস্তবায়ন পেয়েছি।", rating: 5 },
        ],
      },
      {
        id: `tpl_${id}_bn_faq`,
        type: "faq",
        sourceKey: "faq",
        heading: "সাধারণ প্রশ্ন",
        items: [
          { q: "প্রজেক্টের দাম কীভাবে নির্ধারণ হয়?", a: "স্কোপ অনুযায়ী ফিক্সড ফি — ঘণ্টার বিলের কোনো চমক নেই।" },
          { q: "কবে থেকে শুরু করা যাবে?", a: "সাধারণত প্রথম কলের ১–২ সপ্তাহের মধ্যেই স্লট পাওয়া যায়।" },
        ],
      },
      {
        id: `tpl_${id}_bn_cta`,
        type: "cta",
        sourceKey: "cta",
        heading: "চলুন কথা বলি",
        body: "২০ মিনিটের একটি কলেই বুঝতে পারবেন আমরা একসাথে কাজ করতে পারি কিনা।",
        ctaLabel: "কল বুক করুন",
      },
    ],
  },
};

export default template;
