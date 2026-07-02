import type { LandingTemplate } from "../types";

const id = "saas-aurora-product-led";

const IMG = {
  hero: "https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=1600&q=80",
} as const;

const template: LandingTemplate = {
  id,
  name: "Aurora SaaS (Product-led)",
  description:
    "Modern analytics-style SaaS layout with trust logos, metrics, integrations, and comparison.",
  tier: "free",
  category: "classic-gallery",
  previewImage: `/templates/${id}.svg`,
  theme: {
    // Tuned for light UI: deeper indigo + sky (less neon than cyan-400 on long reads).
    primary: "#4338ca",
    accent: "#0ea5e9",
    bgStyle: "light",
    fontDisplay: "sans",
    defaultLocale: "en",
  },
  defaultLocale: "en",
  blocksByLocale: {
    en: [
      {
        id: `tpl_${id}_en_hero`,
        type: "hero",
        sourceKey: "hero",
        eyebrow: "PRODUCT-LED GROWTH",
        heading: "Turn messy customer data into clear next actions",
        sub: "Pulse brings pipelines, product usage, and revenue signals into one workspace — SOC 2-minded security, no credit card to explore.",
        ctaLabel: "Start free trial",
        layout: "stacked",
        overlay: "medium",
        bannerUrl: IMG.hero,
        bannerObjectFit: "cover",
      },
      {
        id: `tpl_${id}_en_logo_strip`,
        type: "logo-strip",
        sourceKey: "logo-strip",
        heading: "Trusted by teams shipping weekly",
        items: [
          { name: "Northwind" },
          { name: "Contoso" },
          { name: "Fabrikam" },
          { name: "Litware" },
          { name: "AdventureWorks" },
          { name: "Tailspin" },
          { name: "WideWorld" },
          { name: "BlueYonder" },
        ],
      },
      {
        id: `tpl_${id}_en_features`,
        type: "feature-grid",
        sourceKey: "features",
        heading: "Everything you need to grow retention",
        items: [
          {
            icon: "layers",
            title: "Unified customer timeline",
            body: "See every touch — email, chat, invoice, product event — without jumping between tabs.",
          },
          {
            icon: "zap",
            title: "Playbooks that actually run",
            body: "Trigger nudges when usage drops, trials stall, or expansion signals light up.",
          },
          {
            icon: "shield",
            title: "Governance built in",
            body: "Role-based access, audit trails, and export controls keep finance and legal comfortable.",
          },
          {
            icon: "bar-chart-2",
            title: "Cohort-ready reporting",
            body: "Slice signups by channel, plan, and lifecycle stage — then save views your whole team trusts.",
          },
          {
            icon: "plug",
            title: "Integrations that stay fresh",
            body: "Connect billing, CRM, and data warehouses; schema drift is handled so dashboards don’t rot.",
          },
          {
            icon: "headphones",
            title: "Human support when it matters",
            body: "Slack-first success partners for onboarding — not a ticket black hole.",
          },
        ],
      },
      {
        id: `tpl_${id}_en_metrics`,
        type: "metrics",
        sourceKey: "metrics",
        heading: "Numbers teams cite on exec decks",
        items: [
          { value: "99.99", suffix: "%", label: "Platform uptime (rolling 90 days)" },
          { value: "4.2", suffix: "B", label: "Events processed last quarter" },
          { value: "38", suffix: "%", label: "Avg. lift in trial-to-paid (reported)" },
          { value: "< 15", suffix: "m", label: "Median time-to-first insight" },
        ],
      },
      {
        id: `tpl_${id}_en_image_text_1`,
        type: "image-text",
        sourceKey: "image-text-1",
        heading: "See the full journey, not fragments",
        body: "Pulse stitches anonymous browsing, signed-up accounts, and paying workspaces into one graph. Spot drop-offs before they become churn — and share a live board with product, sales, and support without exporting CSVs.",
        side: "left",
      },
      {
        id: `tpl_${id}_en_image_text_2`,
        type: "image-text",
        sourceKey: "image-text-2",
        heading: "Automations your GTM team can own",
        body: "Build branching journeys with guardrails: caps, quiet hours, and approval steps for sensitive segments. Marketers iterate copy; engineers keep the data contracts — everyone ships from the same canvas.",
        side: "right",
      },
      {
        id: `tpl_${id}_en_integrations`,
        type: "integrations",
        sourceKey: "integrations",
        heading: "Connects with the tools you already pay for",
        categories: ["Revenue", "Product", "Collaboration"],
        items: [
          { name: "Stripe", category: "Revenue" },
          { name: "Salesforce", category: "Revenue" },
          { name: "HubSpot", category: "Revenue" },
          { name: "Chargebee", category: "Revenue" },
          { name: "Segment", category: "Product" },
          { name: "Amplitude", category: "Product" },
          { name: "Mixpanel", category: "Product" },
          { name: "Snowflake", category: "Product" },
          { name: "Slack", category: "Collaboration" },
          { name: "Notion", category: "Collaboration" },
          { name: "Google Workspace", category: "Collaboration" },
          { name: "Intercom", category: "Collaboration" },
        ],
      },
      {
        id: `tpl_${id}_en_testimonials`,
        type: "testimonials",
        sourceKey: "testimonials",
        heading: "Loved by operators who hate busywork",
        items: [
          {
            name: "Alex Chen · VP Growth, Northwind",
            body: "We replaced three weekly sheets with one Pulse board. Exec reviews went from 90 minutes to 20 — and we finally agree on the definition of ‘activated’.",
            rating: 5,
          },
          {
            name: "Samira Rahman · Head of CS, Litware",
            body: "Health scores used to feel like astrology. Now CSMs open one timeline and know exactly what to do before the renewal call.",
            rating: 5,
          },
          {
            name: "Jordan Blake · Founder, Tailspin Labs",
            body: "Onboarding was shockingly fast. We piped product + billing data on day one and had a credible retention dashboard by day three.",
            rating: 5,
          },
        ],
      },
      {
        id: `tpl_${id}_en_comparison`,
        type: "comparison",
        sourceKey: "comparison",
        heading: "Why teams switch from generic stacks",
        columns: [
          { label: "Pulse", isUs: true },
          { label: "Typical point tools", isUs: false },
        ],
        rows: [
          { feature: "Single timeline across product + billing + CRM", values: [true, false] },
          { feature: "Governed segments with approval flows", values: [true, false] },
          { feature: "Schema-tolerant integrations", values: [true, false] },
          { feature: "Cohort reporting without a warehouse project", values: [true, false] },
          { feature: "Playbooks owned by GTM, backed by engineering contracts", values: [true, false] },
          { feature: "SOC 2-minded controls on day one", values: [true, false] },
        ],
      },
      {
        id: `tpl_${id}_en_faq`,
        type: "faq",
        sourceKey: "faq",
        heading: "Questions teams ask before they standardize",
        items: [
          {
            q: "How long does a typical integration take?",
            a: "Most teams connect billing + product analytics in under a day using our guided connectors. Custom warehouses vary, but we ship a success checklist with every workspace.",
          },
          {
            q: "Where is data hosted and how do you secure it?",
            a: "Production data lives in regional AWS clusters with encryption in transit and at rest. We support SSO, SCIM, and fine-grained roles — ask us for the latest compliance pack.",
          },
          {
            q: "Can we migrate from spreadsheets or a legacy BI tool?",
            a: "Yes. We’ll map your existing metrics to Pulse definitions, run a parallel period, and cut over when your stakeholders sign off.",
          },
          {
            q: "What happens if we cancel?",
            a: "Export your models, saved views, and raw event samples anytime. After cancellation, data is purged on the schedule in your agreement — no hostage tactics.",
          },
          {
            q: "Do you offer implementation help?",
            a: "Growth and Enterprise plans include onboarding workshops and a shared Slack channel for the first 60 days.",
          },
          {
            q: "What is your refund policy?",
            a: "Annual contracts include a 30-day satisfaction window after the first invoice. Monthly plans can be stopped anytime before the next cycle.",
          },
        ],
      },
      {
        id: `tpl_${id}_en_cta`,
        type: "cta",
        sourceKey: "cta",
        heading: "Ready to see your next best actions?",
        body: "Spin up a sandbox with sample data — invite your team when you’re convinced.",
        ctaLabel: "Book a live walkthrough",
      },
    ],
    bn: [
      {
        id: `tpl_${id}_bn_hero`,
        type: "hero",
        sourceKey: "hero",
        eyebrow: "প্রোডাক্ট-লেড গ্রোথ",
        heading: "অগোছালো ডেটা থেকে স্পষ্ট পরবর্তী পদক্ষেপ",
        sub: "পালস পাইপলাইন, পণ্য ব্যবহার ও রেভিনিউ সিগন্যাল এক ওয়ার্কস্পেসে নিয়ে আসে — SOC 2-মনোভাবাপন নিরাপত্তা, এক্সপ্লোর করতে ক্রেডিট কার্ড লাগবে না।",
        ctaLabel: "ফ্রি ট্রায়াল শুরু করুন",
        layout: "stacked",
        overlay: "medium",
        bannerUrl: IMG.hero,
        bannerObjectFit: "cover",
      },
      {
        id: `tpl_${id}_bn_logo_strip`,
        type: "logo-strip",
        sourceKey: "logo-strip",
        heading: "যাঁরা প্রতি সপ্তাহে শিপ করেন তাঁদের আস্থা",
        items: [
          { name: "নর্থউইন্ড" },
          { name: "কন্টোসো" },
          { name: "ফ্যাব্রিকাম" },
          { name: "লিটওয়্যার" },
          { name: "অ্যাডভেঞ্চারওয়ার্কস" },
          { name: "টেইলস্পিন" },
          { name: "ওয়াইডওয়ার্ল্ড" },
          { name: "ব্লুয়োন্ডার" },
        ],
      },
      {
        id: `tpl_${id}_bn_features`,
        type: "feature-grid",
        sourceKey: "features",
        heading: "রিটেনশন বাড়াতে যা দরকার, সব এক জায়গায়",
        items: [
          {
            icon: "layers",
            title: "একীভূত কাস্টমার টাইমলাইন",
            body: "ইমেইল, চ্যাট, ইনভয়েস, পণ্যের ইভেন্ট — ট্যাব বদল ছাড়াই সব টাচ একসাথে দেখুন।",
          },
          {
            icon: "zap",
            title: "যে প্লেবুক সত্যিই চলে",
            body: "ব্যবহার কমলে, ট্রায়াল আটকে গেলে বা এক্সপ্যানশন সিগন্যাল জ্বললে — ঠিক তখনই নাড়া দিন।",
          },
          {
            icon: "shield",
            title: "গভর্নেন্স বিল্ট-ইন",
            body: "রোল ভিত্তিক অ্যাক্সেস, অডিট ট্রেইল ও এক্সপোর্ট নিয়ন্ত্রণ — ফিনান্স ও লিগ্যাল আরাম পায়।",
          },
          {
            icon: "bar-chart-2",
            title: "কোহর্ট-রেডি রিপোর্টিং",
            body: "চ্যানেল, প্ল্যান ও লাইফসাইকেল স্টেজে স্লাইস করুন — তারপর পুরো দল যে ভিউ বিশ্বাস করে, সেটা সেভ করুন।",
          },
          {
            icon: "plug",
            title: "তাজা ইন্টিগ্রেশন",
            body: "বিলিং, CRM ও ডেটা ওয়্যারহাউস কানেক্ট করুন; স্কিমা ড্রিফ্ট সামলানো হয় যাতে ড্যাশবোর্ড পচে না যায়।",
          },
          {
            icon: "headphones",
            title: "দরকার হলে মানুষের সাপোর্ট",
            body: "অনবোর্ডিংয়ে স্ল্যাক-ফার্স্ট সাকসেস পার্টনার — টিকিটের কালো গর্ত নয়।",
          },
        ],
      },
      {
        id: `tpl_${id}_bn_metrics`,
        type: "metrics",
        sourceKey: "metrics",
        heading: "এক্সিক ডেক উদ্ধৃত হওয়া সংখ্যা",
        items: [
          { value: "৯৯.৯৯", suffix: "%", label: "প্ল্যাটফর্ম আপটাইম (গড় ৯০ দিন)" },
          { value: "৪.২", suffix: " বি", label: "গত কোয়ার্টারে প্রসেস করা ইভেন্ট" },
          { value: "৩৮", suffix: "%", label: "ট্রায়াল-টু-পেইড গড় উন্নতি (রিপোর্টেড)" },
          { value: "< ১৫", suffix: " মি", label: "প্রথম ইনসাইট পর্যন্ত মেডিয়ান সময়" },
        ],
      },
      {
        id: `tpl_${id}_bn_image_text_1`,
        type: "image-text",
        sourceKey: "image-text-1",
        heading: "খণ্ডিত নয়, পুরো যাত্রা দেখুন",
        body: "পালস বেনামী ব্রাউজিং, সাইন-আপ অ্যাকাউন্ট ও পেইং ওয়ার্কস্পেস এক গ্রাফে জোড়ায়। ছেড়ে যাওয়ার আগেই ড্রপ-অফ ধরুন — আর প্রোডাক্ট, সেলস ও সাপোর্টের সাথে CSV ছাড়াই লাইভ বোর্ড শেয়ার করুন।",
        side: "left",
      },
      {
        id: `tpl_${id}_bn_image_text_2`,
        type: "image-text",
        sourceKey: "image-text-2",
        heading: "GTM দল নিজেরাই অটোমেশন চালায়",
        body: "শাখাযুক্ত জার্নি তৈরি করুন গার্ডরেল সহ — ক্যাপ, কোয়েট আওয়ার ও সংবেদনশীল সেগমেন্টে অনুমোদনের ধাপ। মার্কেটার কপি বদলায়; ইঞ্জিনিয়ার ডেটা কন্ট্রাক্ট ধরে রাখে — সবাই এক ক্যানভাস থেকে শিপ করে।",
        side: "right",
      },
      {
        id: `tpl_${id}_bn_integrations`,
        type: "integrations",
        sourceKey: "integrations",
        heading: "যে টুলে ইতিমধ্যে পে করছেন, তার সাথেই যুক্ত",
        categories: ["রেভিনিউ", "প্রোডাক্ট", "কোলাবোরেশন"],
        items: [
          { name: "Stripe", category: "রেভিনিউ" },
          { name: "Salesforce", category: "রেভিনিউ" },
          { name: "HubSpot", category: "রেভিনিউ" },
          { name: "Chargebee", category: "রেভিনিউ" },
          { name: "Segment", category: "প্রোডাক্ট" },
          { name: "Amplitude", category: "প্রোডাক্ট" },
          { name: "Mixpanel", category: "প্রোডাক্ট" },
          { name: "Snowflake", category: "প্রোডাক্ট" },
          { name: "Slack", category: "কোলাবোরেশন" },
          { name: "Notion", category: "কোলাবোরেশন" },
          { name: "Google Workspace", category: "কোলাবোরেশন" },
          { name: "Intercom", category: "কোলাবোরেশন" },
        ],
      },
      {
        id: `tpl_${id}_bn_testimonials`,
        type: "testimonials",
        sourceKey: "testimonials",
        heading: "ব্যস্ততা ঘৃণা করে এমন অপারেটরদের প্রিয়",
        items: [
          {
            name: "আলেক্স চেন · ভিপি গ্রোথ, নর্থউইন্ড",
            body: "তিনটি সাপ্তাহিক শিটের বদলে একটা পালস বোর্ড। এক্সিক রিভিউ ৯০ মিনিট থেকে ২০ মিনিটে — আর ‘অ্যাক্টিভেটেড’-এর সংজ্ঞায় অবশেষে একমত।",
            rating: 5,
          },
          {
            name: "সামিরা রহমান · হেড অফ CS, লিটওয়্যার",
            body: "হেলথ স্কোর আগে জ্যোতিষবিদ্যা মনে হত। এখন CSM এক টাইমলাইন খুললেই রিনিউ কলের আগে কী করতে হবে বোঝে।",
            rating: 5,
          },
          {
            name: "জর্ডন ব্লেক · ফাউন্ডার, টেইলস্পিন ল্যাবস",
            body: "অনবোর্ডিং অবাক করার মতো দ্রুত। প্রথম দিনেই প্রোডাক্ট+বিলিং ডেটা পাইপ করে তৃতীয় দিনেই বিশ্বাসযোগ্য রিটেনশন ড্যাশবোর্ড।",
            rating: 5,
          },
        ],
      },
      {
        id: `tpl_${id}_bn_comparison`,
        type: "comparison",
        sourceKey: "comparison",
        heading: "জেনেরিক স্ট্যাক ছেড়ে কেন দল বদলায়",
        columns: [
          { label: "পালস", isUs: true },
          { label: "স্প্রেডশিট ও পয়েন্ট টুল", isUs: false },
        ],
        rows: [
          { feature: "প্রোডাক্ট+বিলিং+CRM জুড়ে এক টাইমলাইন", values: [true, false] },
          { feature: "অনুমোদন ফ্লো সহ পরিচালিত সেগমেন্ট", values: [true, false] },
          { feature: "স্কিমা-সহনশীল ইন্টিগ্রেশন", values: [true, false] },
          { feature: "ওয়্যারহাউস প্রজেক্ট ছাড়াই কোহর্ট রিপোর্টিং", values: [true, false] },
          { feature: "GTM-মালিকানাধীন প্লেবুক, ইঞ্জিনিয়ারিং কন্ট্রাক্টের পিঠে", values: [true, false] },
          { feature: "প্রথম দিন থেকেই SOC 2-মনোভাবাপন নিয়ন্ত্রণ", values: [true, false] },
        ],
      },
      {
        id: `tpl_${id}_bn_faq`,
        type: "faq",
        sourceKey: "faq",
        heading: "স্ট্যান্ডার্ডাইজ করার আগে দলের প্রশ্ন",
        items: [
          {
            q: "ইন্টিগ্রেশনে সাধারণত কত সময় লাগে?",
            a: "গাইডেড কানেক্টর দিয়ে বেশিরভাগ দল এক দিনের মধ্যে বিলিং+প্রোডাক্ট অ্যানালিটিক্স যুক্ত করে। কাস্টম ওয়্যারহাউস ভিন্ন, তবে প্রতি ওয়ার্কস্পেসে সাফল্য চেকলিস্ট দিই।",
          },
          {
            q: "ডেটা কোথায় হোস্ট ও নিরাপত্তা কীভাবে?",
            a: "প্রোডাকশন ডেটা আঞ্চলিক AWS ক্লাস্টারে — ট্রানজিট ও রেস্টে এনক্রিপশন। SSO, SCIM ও সূক্ষ্ম রোল — সর্বশেষ কমপ্লায়েন্স প্যাক চাইলে জিজ্ঞাসা করুন।",
          },
          {
            q: "স্প্রেডশিট বা পুরনো BI থেকে সরানো যাবে?",
            a: "হ্যাঁ। বিদ্যমান মেট্রিক পালস সংজ্ঞায় ম্যাপ করে প্যারালেল পিরিয়ড চালাবো, স্টেকহোল্ডার সই হলে কাটওভার।",
          },
          {
            q: "বাতিল করলে কী হয়?",
            a: "মডেল, সেভড ভিউ ও র ইভেন্ট স্যাম্পেল যেকোনো সময় এক্সপোর্ট। বাতিলের পর চুক্তি অনুযায়ী ডেটা মুছে ফেলা হয় — জিম্মি কৌশল নয়।",
          },
          {
            q: "ইমপ্লিমেন্টেশন সাহায্য আছে?",
            a: "গ্রোথ ও এন্টারপ্রাইজ প্ল্যানে প্রথম ৬০ দিন অনবোর্ডিং ওয়ার্কশপ ও শেয়ার্ড স্ল্যাক চ্যানেল।",
          },
          {
            q: "রিফান্ড নীতি কী?",
            a: "বার্ষিক চুক্তিতে প্রথম ইনভয়েসের পর ৩০ দিনের সন্তুষ্টি উইন্ডো। মাসিক প্ল্যান পরবর্তী সাইকেলের আগে থামানো যায়।",
          },
        ],
      },
      {
        id: `tpl_${id}_bn_cta`,
        type: "cta",
        sourceKey: "cta",
        heading: "পরবর্তী সেরা পদক্ষেপ দেখতে প্রস্তুত?",
        body: "স্যাম্পল ডেটা দিয়ে স্যান্ডবক্স চালু করুন — বিশ্বাস হলে দলকে আমন্ত্রণ করুন।",
        ctaLabel: "লাইভ ওয়াকথ্রু বুক করুন",
      },
    ],
  },
};

export default template;
