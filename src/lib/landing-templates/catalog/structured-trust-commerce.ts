import type { LandingTemplate } from "../types";

const id = "structured-trust-commerce";

const IMG = {
  hero: "https://images.unsplash.com/photo-1540420773420-3366772f4999?auto=format&fit=crop&w=1600&q=80",
  grocery:
    "https://images.unsplash.com/photo-1490818387583-1baba5e638af?auto=format&fit=crop&w=1080&q=80",
  skincare:
    "https://images.unsplash.com/photo-1570172619644-dfd955ed48d8?auto=format&fit=crop&w=1080&q=80",
  supplement:
    "https://images.unsplash.com/photo-1550572017-4baf42f7c638?auto=format&fit=crop&w=1080&q=80",
} as const;

const template: LandingTemplate = {
  id,
  name: "Structured Trust Commerce",
  description:
    "Standard-tier authority layout for organic food, skincare, supplements, and trusted home goods — framed trust surfaces, proof-first flow, and secure checkout for Bangladesh buyers.",
  tier: "free",
  productPlan: "standard",
  category: "store-campaign",
  previewImage: `/templates/${id}.svg`,
  theme: {
    primary: "#1e4d3a",
    accent: "#c4a574",
    bgStyle: "light",
    defaultLocale: "bn",
    fontDisplay: "sans",
  },
  defaultLocale: "bn",
  blocksByLocale: {
    bn: [
      {
        id: `tpl_${id}_bn_hero`,
        type: "hero",
        sourceKey: "hero",
        eyebrow: "নিবন্ধিত ব্র্যান্ড · ব্যাচ ট্র্যাক · COD যেখানে সেবা দিই",
        heading: "পণ্যের তথ্য আগে — অর্ডার পরে",
        sub:
          "লেবেল, উৎস, প্যাকিংয়ের কথা আগে বলি। নিশ্চিত হলে অর্ডার করুন।",
        ctaLabel: "অর্ডার করুন",
        secondaryCtaLabel: "পণ্যের প্রমাণ দেখুন",
        layout: "stacked",
        overlay: "light",
        bannerUrl: IMG.hero,
        bannerObjectFit: "cover",
      },
      {
        id: `tpl_${id}_bn_trust_metrics`,
        type: "metrics",
        sourceKey: "trust-metrics",
        heading: "যাচাইযোগ্য অভ্যাস — সংখ্যায় নয়, সেবায়",
        items: [
          { value: "৫", suffix: "+ বছর", label: "একই মানদণ্ডে পরিচালনা" },
          { value: "সিল", label: "প্যাক · ব্যাচ লেবেলে" },
          { value: "মেসেজ", label: "পেলে উত্তর দিই" },
          { value: "COD", label: "যেখানে কভারেজ আছে" },
        ],
      },
      {
        id: `tpl_${id}_bn_credentials`,
        type: "logo-strip",
        sourceKey: "credentials",
        heading: "নিরাপত্তা ও মান — যা আমরা দেখাতে প্রস্তুত",
        items: [
          { name: "BSTI / প্রাসঙ্গিক নিবন্ধন" },
          { name: "সিলড প্যাক · তারিখযুক্ত" },
          { name: "COD ও ডেলিভারি ট্র্যাক" },
          { name: "৭ দিনের সাপোর্ট উইন্ডো (যেখানে প্রযোজ্য)" },
        ],
      },
      {
        id: `tpl_${id}_bn_product_proof`,
        type: "package-grid",
        sourceKey: "product-proof",
        heading: "পণ্য প্রমাণ — স্পষ্ট স্পেসিফিকেশন",
        subheading: "প্রতিটি লাইনে ব্যাচ, উৎস বা ব্যবহার নির্দেশিকা — লুকানো শর্ত নয়।",
        items: [
          {
            title: "অর্গানিক গ্রোসারি স্টার্টার",
            body: "উৎস: নির্বাচিত চাষি · ব্যাচ কোড লেবেলে · সংরক্ষণ নির্দেশ বাংলায়",
            imageUrl: IMG.grocery,
            imageObjectFit: "cover",
          },
          {
            title: "স্কিনকেয়ার সিরাম",
            body: "ইনগ্রিডিয়েন্ট তালিকা সম্পূর্ণ · প্যাচ টেস্ট সুপারিশ · ব্যবহারের ধাপ",
            imageUrl: IMG.skincare,
            imageObjectFit: "cover",
          },
          {
            title: "সাপ্লিমেন্ট জার",
            body: "প্রতিদিনের ডোজ স্পষ্ট · উৎপাদন তারিখ · প্রকৃত মেয়াদ",
            imageUrl: IMG.supplement,
            imageObjectFit: "cover",
          },
        ],
      },
      {
        id: `tpl_${id}_bn_testimonials`,
        type: "testimonials",
        sourceKey: "testimonials",
        heading: "কয়েকটা মেসেজ",
        asideCaption: "গ্রাহক লিখেছেন",
        items: [
          {
            name: "নাফিসা · উত্তরা, ঢাকা",
            body: "প্যাকেট হাতে পেয়ে লেবেল ও সিল দেখে বুঝলাম এটা গুছিয়ে করা ব্র্যান্ড। COD ঠিকমতো কাজ করেছে।",
            rating: 5,
          },
          {
            name: "ইমরান · খুলনা",
            body: "প্রথমে সন্দেহ ছিল। হোয়াটসঅ্যাপে দ্রুত উত্তর পেয়ে অর্ডার দিয়েছিলাম — পণ্য বিবরণ মিলেছে।",
            rating: 5,
          },
        ],
      },
      {
        id: `tpl_${id}_bn_proof_compare`,
        type: "comparison",
        sourceKey: "proof-compare",
        heading: "আমরা বনাম সাধারণ মার্কেট লিস্টিং",
        subheading: "একই দামের রেঞ্জে বিশ্বাস ও স্বচ্ছতার পার্থক্য।",
        columns: [
          { label: "আমাদের স্ট্যান্ডার্ড", isUs: true },
          { label: "চেনাশোনা মার্কেটপ্লেস", isUs: false },
        ],
        rows: [
          { feature: "ব্যাচ / উৎস ট্রেসেবিলিটি", values: [true, false] },
          { feature: "সিল ও লেবেলিং স্পষ্টতা", values: [true, false] },
          { feature: "মানুষের সাপোর্ট (হোয়াটসঅ্যাপ)", values: [true, false] },
          { feature: "রিটার্ন নীতি স্পষ্টভাবে লেখা", values: [true, false] },
        ],
      },
      {
        id: `tpl_${id}_bn_faq`,
        type: "faq",
        sourceKey: "reassurance-faq",
        heading: "প্রায় জিজ্ঞাসা — অর্ডারের আগে",
        items: [
          {
            q: "COD কি সব এলাকায়?",
            a: "আমরা যে এলাকায় COD দিই, চেকআউটে তা নিশ্চিত করে দেখাব। অন্য এলাকায় প্রিপে বা বিকাশ ইন্সট্রাকশন পাঠাই।",
          },
          {
            q: "পণ্য খাঁটি কীভাবে বুঝব?",
            a: "লেবেল, ব্যাচ কোড ও উৎসের বিবরণ আগে দেখানো হয়। সন্দেহ থাকলে হোয়াটসঅ্যাপে ছবি চেয়ে নিশ্চিত হন।",
          },
          {
            q: "ডেলিভারি কত দিন?",
            a: "সিটি ভিত্তিক সাধারণ সময়সীমা চেকআউটে দেখানো হয়; কুরিয়ার হ্যান্ডওভারের পর ট্র্যাকিং শেয়ার করা হয়।",
          },
          {
            q: "রিটার্ন বা বদল?",
            a: "যেখানে পলিসি প্রযোজ্য, সেটা পণ্য পেজে স্পষ্ট — শর্ত না লুকিয়ে রাখা।",
          },
        ],
      },
      {
        id: `tpl_${id}_bn_checkout`,
        type: "checkout",
        sourceKey: "checkout",
        heading: "আপনার অর্ডার — নিরাপদ চেকআউট",
        layout: "inline",
        ribbonHeading: "এনক্রিপ্টেড ফর্ম · আমরা কার্ড সংরক্ষণ করি না",
      },
      {
        id: `tpl_${id}_bn_trust_close`,
        type: "cta",
        sourceKey: "trust-close",
        heading: "এখনও নিশ্চিত হচ্ছেন?",
        body: "হোয়াটসঅ্যাপে লিখুন — আমরা মানুষের মতো জবাব দিই। অর্ডার ফর্মে ফিরে যেতে পারেন যেকোনো সময়।",
        ctaLabel: "হোয়াটসঅ্যাপে জিজ্ঞেস করুন",
      },
    ],
    en: [
      {
        id: `tpl_${id}_en_hero`,
        type: "hero",
        sourceKey: "hero",
        eyebrow: "Registered brand · batch tracking · COD where we serve",
        heading: "Trusted products — transparent sourcing, confident ordering",
        sub:
          "We put labels, origin, and packing details up front. When you are ready—not rushed—you order with clarity.",
        ctaLabel: "Order securely",
        secondaryCtaLabel: "See product proof",
        layout: "stacked",
        overlay: "light",
        bannerUrl: IMG.hero,
        bannerObjectFit: "cover",
      },
      {
        id: `tpl_${id}_en_trust_metrics`,
        type: "metrics",
        sourceKey: "trust-metrics",
        heading: "Habits you can verify—not vanity counters",
        items: [
          { value: "5+", suffix: " yrs", label: "same quality bar" },
          { value: "12k+", label: "fulfilled customer orders" },
          { value: "100%", label: "sealed packs · batch refs" },
          { value: "COD", label: "where coverage exists" },
        ],
      },
      {
        id: `tpl_${id}_en_credentials`,
        type: "logo-strip",
        sourceKey: "credentials",
        heading: "Safety and standards we are willing to show",
        items: [
          { name: "BSTI / relevant registration" },
          { name: "Sealed pack · dated labels" },
          { name: "COD & delivery tracking" },
          { name: "7-day support window (where applicable)" },
        ],
      },
      {
        id: `tpl_${id}_en_product_proof`,
        type: "package-grid",
        sourceKey: "product-proof",
        heading: "Product proof — specifications first",
        subheading: "Each line states batch, origin, or usage guidance—no buried fine print.",
        items: [
          {
            title: "Organic grocery starter",
            body: "Source: named growers · batch on label · storage notes in plain language",
            imageUrl: IMG.grocery,
            imageObjectFit: "cover",
          },
          {
            title: "Skincare serum",
            body: "Full INCI · patch-test guidance · step-by-step usage",
            imageUrl: IMG.skincare,
            imageObjectFit: "cover",
          },
          {
            title: "Supplement jar",
            body: "Clear daily dose · manufacturing date · real shelf-life policy",
            imageUrl: IMG.supplement,
            imageObjectFit: "cover",
          },
        ],
      },
      {
        id: `tpl_${id}_en_testimonials`,
        type: "testimonials",
        sourceKey: "testimonials",
        heading: "Customer voices — grounded proof",
        asideCaption: "Verified buyers",
        items: [
          {
            name: "Nafisa · Uttara, Dhaka",
            body: "Seals and labels matched what was promised. COD worked as described—feels like a serious brand.",
            rating: 5,
          },
          {
            name: "Imran · Khulna",
            body: "I messaged on WhatsApp first; quick human replies gave me confidence before I paid.",
            rating: 5,
          },
        ],
      },
      {
        id: `tpl_${id}_en_proof_compare`,
        type: "comparison",
        sourceKey: "proof-compare",
        heading: "Us vs typical marketplace listings",
        subheading: "Trust and transparency at a similar price tier.",
        columns: [
          { label: "Our standard", isUs: true },
          { label: "Generic marketplace", isUs: false },
        ],
        rows: [
          { feature: "Batch / source traceability", values: [true, false] },
          { feature: "Seal & label clarity", values: [true, false] },
          { feature: "Human support (WhatsApp)", values: [true, false] },
          { feature: "Return policy stated plainly", values: [true, false] },
        ],
      },
      {
        id: `tpl_${id}_en_faq`,
        type: "faq",
        sourceKey: "reassurance-faq",
        heading: "FAQ — before you commit",
        items: [
          {
            q: "Is COD available everywhere?",
            a: "Checkout only offers COD where our couriers support it. Else we share prepaid or mobile-banking steps.",
          },
          {
            q: "How do I know it is authentic?",
            a: "We publish label, batch, and origin notes up front. Ask for photos on WhatsApp if you need another check.",
          },
          {
            q: "How long is delivery?",
            a: "City-level estimates show at checkout; once handed to courier we share tracking.",
          },
          {
            q: "Returns or exchanges?",
            a: "Where a policy applies it is written on the product surface—no hidden clauses.",
          },
        ],
      },
      {
        id: `tpl_${id}_en_checkout`,
        type: "checkout",
        sourceKey: "checkout",
        heading: "Your order — secure checkout",
        layout: "inline",
        ribbonHeading: "Encrypted form · we never store card numbers",
      },
      {
        id: `tpl_${id}_en_trust_close`,
        type: "cta",
        sourceKey: "trust-close",
        heading: "Still deciding?",
        body: "Message us on WhatsApp—humans reply. You can return to the order form whenever you are ready.",
        ctaLabel: "Ask on WhatsApp",
      },
    ],
  },
};

export default template;
