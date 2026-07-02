import type { LandingTemplate } from "../types";

const id = "luxury-brand-commerce";

const IMG = {
  hero: "https://images.unsplash.com/photo-1596462502278-27bfdc403348?auto=format&fit=crop&w=1600&q=80",
  philosophy:
    "https://images.unsplash.com/photo-1631730359585-38a4935cbec4?auto=format&fit=crop&w=1600&q=80",
  signature:
    "https://images.unsplash.com/photo-1549465220-1a8b9238cd48?auto=format&fit=crop&w=1600&q=80",
  showcaseEssence:
    "https://images.unsplash.com/photo-1541643600914-78b084683601?auto=format&fit=crop&w=800&q=80",
  showcaseDuo:
    "https://images.unsplash.com/photo-1556228720-195a672e8a03?auto=format&fit=crop&w=800&q=80",
  showcaseChest:
    "https://images.unsplash.com/photo-1612817288484-6f916006741a?auto=format&fit=crop&w=800&q=80",
  offerSignature:
    "https://images.unsplash.com/photo-1592945403244-b3fbafd7f539?auto=format&fit=crop&w=800&q=80",
  offerPair:
    "https://images.unsplash.com/photo-1571781926291-c477ebfd024b?auto=format&fit=crop&w=800&q=80",
} as const;

const template: LandingTemplate = {
  id,
  name: "Luxury Brand Commerce",
  description:
    "Premium flagship — cinematic showroom commerce for elite brands. Editorial immersion, art-directed products, and confidence-heavy checkout. The definitive Premium plan experience.",
  tier: "premium",
  productPlan: "premium",
  category: "store-campaign",
  previewImage: `/templates/${id}.svg`,
  theme: {
    primary: "#0c0a09",
    accent: "#C9A962",
    bgStyle: "dark",
    defaultLocale: "en",
    fontDisplay: "serif",
  },
  defaultLocale: "en",
  blocksByLocale: {
    en: [
      {
        id: `tpl_${id}_en_hero`,
        type: "hero",
        sourceKey: "hero",
        eyebrow: "Maison · Limited atelier release",
        heading: "Where craft becomes ceremony",
        sub:
          "An immersive digital showroom — discover the collection before you commit. Every detail is intentional; every frame, earned.",
        ctaLabel: "Enter the collection",
        secondaryCtaLabel: "Our philosophy",
        layout: "overlay",
        overlay: "strong",
        bannerUrl: IMG.hero,
        bannerObjectFit: "cover",
      },
      {
        id: `tpl_${id}_en_philosophy`,
        type: "image-text",
        sourceKey: "brand-philosophy",
        heading: "We do not sell products — we curate presence",
        body:
          "Born from a refusal to compromise.\n\nOur house exists for those who measure quality in texture, provenance, and the quiet confidence of things made well. This is not fast commerce — it is a relationship with craft.",
        side: "left",
        imageUrl: IMG.philosophy,
        imageObjectFit: "cover",
      },
      {
        id: `tpl_${id}_en_showcase`,
        type: "package-grid",
        sourceKey: "product-showcase",
        heading: "The collection — admired, not listed",
        subheading: "Art-directed pieces in editorial light. Scroll to feel each signature.",
        items: [
          {
            title: "No. I · Signature Essence",
            body: "Single-origin · hand-finished vessel\nThe house emblem — for those who begin here",
            imageUrl: IMG.showcaseEssence,
            imageObjectFit: "cover",
          },
          {
            title: "No. II · Ritual Duo",
            body: "Paired ceremony · numbered edition\nMorning and evening, composed as one",
            imageUrl: IMG.showcaseDuo,
            imageObjectFit: "cover",
          },
          {
            title: "No. III · Atelier Chest",
            body: "Complete ritual · presentation case\nThe definitive gift — limited each season",
            imageUrl: IMG.showcaseChest,
            imageObjectFit: "cover",
          },
        ],
      },
      {
        id: `tpl_${id}_en_signature`,
        type: "image-text",
        sourceKey: "signature-experience",
        heading: "The signature experience — sensory by design",
        body:
          "Unboxing is the first chapter.\n\nLayered tissue, embossed seal, and a note from the atelier — because luxury lives in what you feel before the product speaks.",
        side: "right",
        imageUrl: IMG.signature,
        imageObjectFit: "cover",
      },
      {
        id: `tpl_${id}_en_craft`,
        type: "feature-grid",
        sourceKey: "craftsmanship",
        heading: "Craftsmanship you can trace",
        items: [
          {
            title: "Named sources",
            body: "Every batch carries origin — farms, ateliers, and makers we stand behind publicly.",
          },
          {
            title: "Hand-finished",
            body: "Machines assist; humans complete. Imperfection within tolerance is character, not defect.",
          },
          {
            title: "Lifetime care",
            body: "Repairs, refills, and concierge guidance — because ownership should outlast trends.",
          },
        ],
      },
      {
        id: `tpl_${id}_en_proof`,
        type: "testimonials",
        sourceKey: "editorial-proof",
        heading: "Patrons speak",
        asideCaption: "Editorial voices",
        items: [
          {
            name: "Elena V. · Collector",
            body: "I have stopped browsing elsewhere. The presentation alone justified the price — the product exceeded it.",
            rating: 5,
          },
          {
            name: "James R. · Gifting",
            body: "Sent the atelier chest for an anniversary. The recipient called it the most thoughtful gift they had received.",
            rating: 5,
          },
          {
            name: "Amira K. · First order",
            body: "Hesitated at the threshold — then the unboxing convinced me. This is what premium should feel like.",
            rating: 5,
          },
        ],
      },
      {
        id: `tpl_${id}_en_collection`,
        type: "package-grid",
        sourceKey: "collection-offer",
        heading: "Curated offers",
        subheading: "One signature path — extensions for how you collect.",
        items: [
          {
            title: "Maison Signature",
            body: "The complete ritual in presentation case\nFrom ৳4,800\nComplimentary atelier note",
            imageUrl: IMG.offerSignature,
            imageObjectFit: "cover",
          },
          {
            title: "Discovery Pair",
            body: "Two essentials · ideal first commitment\nFrom ৳2,200\nLimited seasonal allocation",
            imageUrl: IMG.offerPair,
            imageObjectFit: "cover",
          },
        ],
      },
      {
        id: `tpl_${id}_en_checkout`,
        type: "checkout",
        sourceKey: "checkout",
        heading: "Complete your acquisition",
        layout: "inline",
        ribbonHeading: "Secure · discreet · concierge on request",
      },
      {
        id: `tpl_${id}_en_close`,
        type: "cta",
        sourceKey: "atelier-close",
        heading: "The atelier awaits",
        body: "Questions before you commit? Our concierge responds with the same care we pack into every order.",
        ctaLabel: "Speak with concierge",
      },
    ],
    bn: [
      {
        id: `tpl_${id}_bn_hero`,
        type: "hero",
        sourceKey: "hero",
        eyebrow: "মেইসন · সীমিত অ্যাটেলিয়ার সংস্করণ",
        heading: "যেখানে কারুশিল্প অনুষ্ঠান হয়ে ওঠে",
        sub:
          "একটি নিমগ্ন ডিজিটাল শোরুম — অর্ডারের আগে কালেকশন অনুভব করুন। প্রতিটি বিবরণ ইচ্ছাকৃত; প্রতিটি ফ্রেম, অর্জিত।",
        ctaLabel: "কালেকশনে প্রবেশ",
        secondaryCtaLabel: "আমাদের দর্শন",
        layout: "overlay",
        overlay: "strong",
        bannerUrl: IMG.hero,
        bannerObjectFit: "cover",
      },
      {
        id: `tpl_${id}_bn_philosophy`,
        type: "image-text",
        sourceKey: "brand-philosophy",
        heading: "আমরা পণ্য বিক্রি করি না — উপস্থিতি কিউরেট করি",
        body:
          "আপোস না করার সিদ্ধান্ত থেকে জন্ম।\n\nআমাদের হাউস তাদের জন্য — যারা গুণমান মাপে টেক্সচার, উৎস, আর ভালো জিনিসের শান্ত আত্মবিশ্বাসে। এটা দ্রুত কমার্স নয় — কারুশিল্পের সাথে সম্পর্ক।",
        side: "left",
        imageUrl: IMG.philosophy,
        imageObjectFit: "cover",
      },
      {
        id: `tpl_${id}_bn_showcase`,
        type: "package-grid",
        sourceKey: "product-showcase",
        heading: "কালেকশন — তালিকাভুক্ত নয়, উপভোগ্য",
        subheading: "সম্পাদকীয় আলোতে আর্ট-ডিরেক্টেড পিস। স্ক্রল করে প্রতিটি সিগনেচার অনুভব করুন।",
        items: [
          {
            title: "নং ১ · সিগনেচার এসেন্স",
            body: "একক উৎস · হাতে সমাপ্ত পাত্র\nহাউসের প্রতীক — যারা এখান থেকে শুরু করেন",
            imageUrl: IMG.showcaseEssence,
            imageObjectFit: "cover",
          },
          {
            title: "নং ২ · রীতিনীতি যুগল",
            body: "জোড়া অনুষ্ঠান · নম্বরযুক্ত সংস্করণ\nসকাল ও সন্ধ্যা, একটি রচনায়",
            imageUrl: IMG.showcaseDuo,
            imageObjectFit: "cover",
          },
          {
            title: "নং ৩ · অ্যাটেলিয়ার চেস্ট",
            body: "সম্পূর্ণ রীতি · উপস্থাপনা বাক্স\nনির্ধারক উপহার — প্রতি মৌসুমে সীমিত",
            imageUrl: IMG.showcaseChest,
            imageObjectFit: "cover",
          },
        ],
      },
      {
        id: `tpl_${id}_bn_signature`,
        type: "image-text",
        sourceKey: "signature-experience",
        heading: "সিগনেচার অভিজ্ঞতা — সংবেদন দিয়ে ডিজাইন",
        body:
          "আনবক্সিং প্রথম অধ্যায়।\n\nস্তরে স্তরে টিস্যু, এমবস সিল, অ্যাটেলিয়ারের নোট — কারণ বিলাসিতা পণ্য কথা বলার আগেই যা অনুভব করেন।",
        side: "right",
        imageUrl: IMG.signature,
        imageObjectFit: "cover",
      },
      {
        id: `tpl_${id}_bn_craft`,
        type: "feature-grid",
        sourceKey: "craftsmanship",
        heading: "কারুশিল্প যা অনুসরণযোগ্য",
        items: [
          {
            title: "নামকরা উৎস",
            body: "প্রতিটি ব্যাচে উৎস — খামার, অ্যাটেলিয়ার, মেকার যাদের নিয়ে আমরা প্রকাশ্যে দাঁড়াই।",
          },
          {
            title: "হাতে সমাপ্ত",
            body: "মেশিন সহায়তা করে; মানুষ সম্পন্ন করে। সহনশীলতার মধ্যে অপূর্ণতা চরিত্র, ত্রুটি নয়।",
          },
          {
            title: "আজীবন যত্ন",
            body: "মেরামত, রিফিল, কনসিয়ার্জ গাইড — কারণ মালিকানা ট্রেন্ডের চেয়ে দীর্ঘস্থায়ী হওয়া উচিত।",
          },
        ],
      },
      {
        id: `tpl_${id}_bn_proof`,
        type: "testimonials",
        sourceKey: "editorial-proof",
        heading: "প্যাট্রনরা বলেন",
        asideCaption: "সম্পাদকীয় কণ্ঠ",
        items: [
          {
            name: "এলেনা ভি. · কালেক্টর",
            body: "আর কোথাও ব্রাউজ করি না। উপস্থাপনাই দামের যুক্তি দিয়েছিল — পণ্য তার চেয়েও বেশি দিয়েছে।",
            rating: 5,
          },
          {
            name: "জেমস আর. · উপহার",
            body: "বার্ষিকীতে অ্যাটেলিয়ার চেস্ট পাঠিয়েছিলাম। প্রাপক বলেছিলেন এটাই সবচেয়ে চিন্তাশীল উপহার।",
            rating: 5,
          },
          {
            name: "আমিরা কে. · প্রথম অর্ডার",
            body: "প্রান্তে দ্বিধা — তারপর আনবক্সিং বিশ্বাস করিয়ে দিল। প্রিমিয়াম এভাবেই অনুভব হওয়া উচিত।",
            rating: 5,
          },
        ],
      },
      {
        id: `tpl_${id}_bn_collection`,
        type: "package-grid",
        sourceKey: "collection-offer",
        heading: "কিউরেটেড অফার",
        subheading: "একটি সিগনেচার পথ — আপনার সংগ্রহের ধরন অনুযায়ী সম্প্রসারণ।",
        items: [
          {
            title: "মেইসন সিগনেচার",
            body: "উপস্থাপনা বাক্সে সম্পূর্ণ রীতি\n৳৪,৮০০ থেকে\nবিনামূল্যে অ্যাটেলিয়ার নোট",
            imageUrl: IMG.offerSignature,
            imageObjectFit: "cover",
          },
          {
            title: "ডিসকভারি পেয়ার",
            body: "দুটি প্রয়োজনীয় · প্রথম প্রতিশ্রুতির জন্য আদর্শ\n৳২,২০০ থেকে\nসীমিত মৌসুমি বরাদ্দ",
            imageUrl: IMG.offerPair,
            imageObjectFit: "cover",
          },
        ],
      },
      {
        id: `tpl_${id}_bn_checkout`,
        type: "checkout",
        sourceKey: "checkout",
        heading: "আপনার অর্জন সম্পন্ন করুন",
        layout: "inline",
        ribbonHeading: "নিরাপদ · বিচক্ষণ · অনুরোধে কনসিয়ার্জ",
      },
      {
        id: `tpl_${id}_bn_close`,
        type: "cta",
        sourceKey: "atelier-close",
        heading: "অ্যাটেলিয়ার অপেক্ষায়",
        body: "সিদ্ধান্তের আগে প্রশ্ন? আমাদের কনসিয়ার্জ প্রতিটি অর্ডারে যে যত্ন দেয়, সেই যত্নে উত্তর দেয়।",
        ctaLabel: "কনসিয়ার্জের সাথে কথা বলুন",
      },
    ],
  },
};

export default template;
