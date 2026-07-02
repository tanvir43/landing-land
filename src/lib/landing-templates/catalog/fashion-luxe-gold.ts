import type { LandingTemplate } from "../types";

const id = "fashion-luxe-gold";

const IMG = {
  hero: "https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&w=1600&q=80",
  atelier:
    "https://images.unsplash.com/photo-1606760227091-3dd870d97f1d?auto=format&fit=crop&w=1600&q=80",
} as const;

const template: LandingTemplate = {
  id,
  name: "Luxe Gold",
  description: "Premium dark-and-gold layout for couture, bridal, and luxury apparel.",
  tier: "free",
  category: "classic-gallery",
  previewImage: `/templates/${id}.svg`,
  theme: {
    primary: "#111827",
    accent: "#EAB308",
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
        eyebrow: "COUTURE 2026",
        heading: "An occasion deserves more than off-the-rack",
        sub: "Hand-finished pieces, custom fittings, and fabrics you'll feel before you see.",
        ctaLabel: "Book a fitting",
        layout: "overlay",
        overlay: "strong",
        bannerUrl: IMG.hero,
        bannerObjectFit: "cover",
      },
      {
        id: `tpl_${id}_en_image_text`,
        type: "image-text",
        sourceKey: "image-text",
        heading: "Hand-finished, every seam",
        body: "Our atelier spends an average of 40 hours on a single piece. Hand-sewn embroidery, matched linings, and fittings tailored to you — not to a sample size.",
        side: "left",
        imageUrl: IMG.atelier,
        imageObjectFit: "cover",
      },
      {
        id: `tpl_${id}_en_features`,
        type: "feature-grid",
        sourceKey: "features",
        heading: "The Luxe difference",
        items: [
          { title: "Private fittings", body: "Appointments at our studio, or at your home within Dhaka." },
          { title: "Signature fabrics", body: "Silks, brocades, and hand-loom cottons sourced globally." },
          { title: "Lifetime alterations", body: "Free adjustments for life — so your piece fits you forever." },
        ],
      },
      {
        id: `tpl_${id}_en_testimonials`,
        type: "testimonials",
        sourceKey: "testimonials",
        heading: "Worn by",
        items: [
          { name: "Ayesha M., Bride", body: "My wedding lehenga felt like it was made for the moment — because it was.", rating: 5 },
          { name: "Sadia I., Host", body: "Every head turned. That says everything.", rating: 5 },
        ],
      },
      {
        id: `tpl_${id}_en_faq`,
        type: "faq",
        sourceKey: "faq",
        heading: "Details",
        items: [
          { q: "How long before an event should I order?", a: "6–8 weeks for bespoke work, 2 weeks for made-to-order." },
          { q: "Do you ship internationally?", a: "Yes — worldwide with insured courier." },
        ],
      },
      {
        id: `tpl_${id}_en_cta`,
        type: "cta",
        sourceKey: "cta",
        heading: "Reserve your appointment",
        body: "Studio slots are limited each week.",
        ctaLabel: "Request a fitting",
      },
    ],
    bn: [
      {
        id: `tpl_${id}_bn_hero`,
        type: "hero",
        sourceKey: "hero",
        eyebrow: "কুটুর ২০২৬",
        heading: "বিশেষ উপলক্ষ রেডিমেডের চেয়ে বেশি কিছু দাবি রাখে",
        sub: "হাতে সমাপ্ত পোশাক, কাস্টম ফিটিং, আর এমন কাপড় যা দেখার আগেই অনুভব করবেন।",
        ctaLabel: "ফিটিং বুক করুন",
        layout: "overlay",
        overlay: "strong",
        bannerUrl: IMG.hero,
        bannerObjectFit: "cover",
      },
      {
        id: `tpl_${id}_bn_image_text`,
        type: "image-text",
        sourceKey: "image-text",
        heading: "প্রতিটি সেলাইয়েই হাতের স্পর্শ",
        body: "আমাদের অ্যাটেলিয়ার একটি পোশাকে গড়ে ৪০ ঘণ্টা সময় দেয়। হাতে করা এমব্রয়ডারি, মিলিয়ে নেওয়া লাইনিং, আর নমুনা সাইজের বদলে আপনার নিজস্ব মাপে তৈরি ফিটিং।",
        side: "left",
        imageUrl: IMG.atelier,
        imageObjectFit: "cover",
      },
      {
        id: `tpl_${id}_bn_features`,
        type: "feature-grid",
        sourceKey: "features",
        heading: "লাক্সের পার্থক্য",
        items: [
          { title: "প্রাইভেট ফিটিং", body: "আমাদের স্টুডিওতে অথবা ঢাকায় আপনার বাসায় — অ্যাপয়েন্টমেন্ট নিন।" },
          { title: "সিগনেচার ফ্যাব্রিক", body: "বিশ্বজুড়ে সংগ্রহ করা সিল্ক, ব্রোকেড ও হ্যান্ড-লুম কটন।" },
          { title: "লাইফটাইম অলটারেশন", body: "সারা জীবনের জন্য বিনামূল্যে অ্যাডজাস্টমেন্ট — যাতে পোশাক চিরকাল মাপে থাকে।" },
        ],
      },
      {
        id: `tpl_${id}_bn_testimonials`,
        type: "testimonials",
        sourceKey: "testimonials",
        heading: "যাঁরা পরেছেন",
        items: [
          { name: "আয়েশা এম., কনে", body: "আমার বিয়ের লেহেঙ্গা যেন মুহূর্তটার জন্যই তৈরি হয়েছিল — আসলেই তাই ছিল।", rating: 5 },
          { name: "সাদিয়া আই., হোস্ট", body: "সব চোখ ঘুরেছে। এটুকুতেই সব বোঝা যায়।", rating: 5 },
        ],
      },
      {
        id: `tpl_${id}_bn_faq`,
        type: "faq",
        sourceKey: "faq",
        heading: "বিস্তারিত",
        items: [
          { q: "অনুষ্ঠানের কতদিন আগে অর্ডার দিতে হবে?", a: "বেসপোক কাজে ৬–৮ সপ্তাহ, মেড-টু-অর্ডারে ২ সপ্তাহ।" },
          { q: "আন্তর্জাতিক শিপিং আছে?", a: "হ্যাঁ — ইনশিওর্ড কুরিয়ারে সারা বিশ্বে পাঠাই।" },
        ],
      },
      {
        id: `tpl_${id}_bn_cta`,
        type: "cta",
        sourceKey: "cta",
        heading: "অ্যাপয়েন্টমেন্ট বুক করুন",
        body: "প্রতি সপ্তাহে স্টুডিও স্লট সীমিত।",
        ctaLabel: "ফিটিং চেয়ে পাঠান",
      },
    ],
  },
};

export default template;
