import type { LandingTemplate } from "../types";

const id = "food-spice-market";
const assetBase = `/templates/${id}`;

const template: LandingTemplate = {
  id,
  name: "Spice Market",
  description: "Warm, premium food layout for heritage recipes and specialty goods.",
  tier: "free",
  category: "classic-gallery",
  previewImage: `/templates/${id}.svg`,
  theme: {
    primary: "#B91C1C",
    accent: "#F59E0B",
    bgStyle: "light",
    defaultLocale: "bn",
    fontDisplay: "serif",
  },
  defaultLocale: "bn",
  blocksByLocale: {
    bn: [
      {
        id: `tpl_${id}_bn_hero`,
        type: "hero",
        sourceKey: "hero",
        eyebrow: "হেরিটেজ কালেকশন",
        heading: "দাদীর হাতের স্বাদ, যত্নে আপনার রান্নাঘরে",
        sub: "ছোট ব্যাচে হাতে-প্যাকেটজাত খাঁটি মসলা — পুরনো দিনের রেসিপি, আজকের সুবিধায়।",
        ctaLabel: "হেরিটেজ কালেকশন দেখুন",
        bannerUrl: `${assetBase}/hero.jpg`,
        layout: "overlay",
        overlay: "medium",
      },
      {
        id: `tpl_${id}_bn_features`,
        type: "feature-grid",
        sourceKey: "features",
        heading: "আমাদের অঙ্গীকার",
        items: [
          {
            title: "সরাসরি কৃষকের কাছ থেকে",
            body: "মধ্যস্বত্বভোগী ছাড়া স্থানীয় খামার থেকেই সংগ্রহ — যাতে স্বাদ আর ন্যায্যতা দুটোই বজায় থাকে।",
          },
          {
            title: "ছোট ব্যাচে হাতে প্যাকেটজাত",
            body: "প্রতিটি প্যাকেট আমাদের নিজস্ব দলের হাতে — তাড়াহুড়ো নেই, কেবল যত্ন।",
          },
          {
            title: "ফ্রেশনেস গ্যারান্টি",
            body: "প্যাকেটে প্যাকিং তারিখ স্পষ্ট ছাপা — তাজা না হলে নির্দ্বিধায় ফেরত।",
          },
        ],
      },
      {
        id: `tpl_${id}_bn_usecases`,
        type: "usecases",
        sourceKey: "usecases",
        heading: "কীভাবে ব্যবহার করবেন",
        items: [
          {
            title: "দৈনিক রান্নায়",
            body: "ভাত, ডাল, মাছ, তরকারি — সাধারণ পদেও অসাধারণ গভীরতা এনে দেবে।",
          },
          {
            title: "উৎসবের আয়োজনে",
            body: "বিরিয়ানি, কোর্মা, রেজালা — ঐতিহ্যের সেই পুরনো ঘ্রাণ ফিরিয়ে আনুন।",
          },
          {
            title: "যত্নে বাঁধা উপহার",
            body: "কাঠের বাক্সে সাজানো — খাদ্যপ্রিয় প্রিয়জনের জন্য নিখুঁত মৌসুমি উপহার।",
          },
        ],
      },
      {
        id: `tpl_${id}_bn_testimonials`,
        type: "testimonials",
        sourceKey: "testimonials",
        heading: "গ্রাহক কী বলছেন",
        items: [
          {
            name: "সালমা বেগম",
            body: "দাদীর হাতের মসলার সেই গন্ধ — অনেক বছর পর আবার ফিরে পেলাম। অসাধারণ।",
            rating: 5,
          },
          {
            name: "Tanvir A.",
            body: "Authentic taste, premium packaging, fair price. Worth every taka.",
            rating: 5,
          },
        ],
      },
      {
        id: `tpl_${id}_bn_faq`,
        type: "faq",
        sourceKey: "faq",
        heading: "সাধারণ প্রশ্ন",
        items: [
          {
            q: "কতদিন পর্যন্ত ভালো থাকে?",
            a: "শুকনো, ঠান্ডা জায়গায় বায়ুরোধী পাত্রে রাখলে প্যাকিং তারিখ থেকে ৬ মাস পর্যন্ত পূর্ণ স্বাদ।",
          },
          {
            q: "বাল্ক বা হোলসেল অর্ডার করা যাবে?",
            a: "অবশ্যই — হোলসেল মূল্যতালিকার জন্য হোয়াটসঅ্যাপে সরাসরি যোগাযোগ করুন।",
          },
          {
            q: "ডেলিভারি কতদিনে পাব?",
            a: "ঢাকার ভেতরে ১–২ কর্মদিবস, ঢাকার বাইরে ৩–৫ কর্মদিবস।",
          },
        ],
      },
      {
        id: `tpl_${id}_bn_cta`,
        type: "cta",
        sourceKey: "cta",
        heading: "ঘরে আনুন আসল স্বাদ",
        body: "মৌসুমি ব্যাচ — সীমিত স্টকে। আজই অর্ডার করে নিশ্চিত করুন।",
        ctaLabel: "এখনই অর্ডার করুন",
      },
    ],
    en: [
      {
        id: `tpl_${id}_en_hero`,
        type: "hero",
        sourceKey: "hero",
        eyebrow: "HERITAGE COLLECTION",
        heading: "Heirloom spices, hand-packed for your kitchen",
        sub: "Small-batch, single-origin masalas — old-world recipes, prepared with the care they deserve.",
        ctaLabel: "Shop the heritage range",
        bannerUrl: `${assetBase}/hero.jpg`,
        layout: "overlay",
        overlay: "medium",
      },
      {
        id: `tpl_${id}_en_features`,
        type: "feature-grid",
        sourceKey: "features",
        heading: "Our promise",
        items: [
          {
            title: "Sourced direct from farmers",
            body: "No middle-men. We buy straight from local growers, so the taste — and the price — both stay honest.",
          },
          {
            title: "Hand-packed in small batches",
            body: "Every pouch passes through our own team. No shortcuts, no rushed lines — just patient packing.",
          },
          {
            title: "Freshness, plainly guaranteed",
            body: "Packing date printed on every pouch. If it isn't fresh when it arrives, send it back — no questions.",
          },
        ],
      },
      {
        id: `tpl_${id}_en_usecases`,
        type: "usecases",
        sourceKey: "usecases",
        heading: "How to use",
        items: [
          {
            title: "Everyday cooking",
            body: "Rice, dal, curries, fish — works beautifully in the meals you cook every day.",
          },
          {
            title: "Festive menus",
            body: "Adds a heritage edge to biryani, korma and rezala — the depth older cooks remember.",
          },
          {
            title: "Considered gifting",
            body: "Boxed in soft kraft and twine — a thoughtful seasonal gift for the food-lovers in your life.",
          },
        ],
      },
      {
        id: `tpl_${id}_en_testimonials`,
        type: "testimonials",
        sourceKey: "testimonials",
        heading: "What customers say",
        items: [
          {
            name: "Salma Begum",
            body: "It took me right back to my grandmother's hand-ground masalas. I haven't smelled spices like this in years.",
            rating: 5,
          },
          {
            name: "Tanvir A.",
            body: "Authentic taste, premium packaging, fair price. Worth every taka.",
            rating: 5,
          },
        ],
      },
      {
        id: `tpl_${id}_en_faq`,
        type: "faq",
        sourceKey: "faq",
        heading: "Frequently asked",
        items: [
          {
            q: "How long does it stay fresh?",
            a: "Stored cool, dry and airtight, you'll get the full flavour for up to 6 months from the packing date.",
          },
          {
            q: "Can I order in bulk or wholesale?",
            a: "Yes — message us on WhatsApp and we'll send the wholesale price list right back.",
          },
          {
            q: "How fast is delivery?",
            a: "1–2 working days inside Dhaka, 3–5 working days across the rest of Bangladesh.",
          },
        ],
      },
      {
        id: `tpl_${id}_en_cta`,
        type: "cta",
        sourceKey: "cta",
        heading: "Bring home the real taste",
        body: "Seasonal batch — limited stock. Order today to lock in this season's harvest.",
        ctaLabel: "Order now",
      },
    ],
  },
};

export default template;
