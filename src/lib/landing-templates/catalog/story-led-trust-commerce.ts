import type { LandingTemplate } from "../types";

const id = "story-led-trust-commerce";

const template: LandingTemplate = {
  id,
  name: "Story-Led Trust Commerce",
  description:
    "Editorial, documentary-style layout for premium food, mango, honey, shutki, and handmade goods — trust before urgency.",
  tier: "free",
  productPlan: "regular",
  category: "store-campaign",
  previewImage: `/templates/${id}.svg`,
  theme: {
    primary: "#b45309",
    accent: "#eab308",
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
        eyebrow: "পরিবার · ছোট ব্যাচ · স্বচ্ছ উৎস",
        heading: "খাঁটি গুণগত মধু — গল্প আগে, অর্ডার পরে",
        sub:
          "আমরা প্রথমে বলি কোথা থেকে আসে, কীভাবে প্যাক করি, কেন আপনি আস্থা রাখতে পারেন। তারপর, যখন মন ভরে, তখন অর্ডার।",
        ctaLabel: "একটি ব্যাচ বেছে নিন",
        secondaryCtaLabel: "পণ্যের ছবি দেখুন",
        layout: "stacked",
        overlay: "light",
      },
      {
        id: `tpl_${id}_bn_origin`,
        type: "image-text",
        sourceKey: "origin",
        heading: "আমাদের শুরু — একটু ধীর, অনেক যত্ন",
        body:
          "এই দোকান শুরু হয়েছিল নিজের পরিবারের জন্য ভালো খাবার খুঁজে দেওয়া দিয়ে। আজও আমরা ছোট উৎস থেকে সংগ্রহ করি, বড় ডিপো নয়। প্রতিটি ব্যাচের পেছনে মানুষের নাম আছে — সেটাই আমাদের বিজ্ঞাপন নয়, বিশ্বাসের ভিত্তি।",
        side: "left",
      },
      {
        id: `tpl_${id}_bn_sourcing`,
        type: "bullet-list",
        sourceKey: "sourcing",
        heading: "উৎস ও যত্ন — যা আপনি জানতে চান",
        items: [
          "মৌমাছির খামার নির্বাচন — শুধু পরিচিত চাষি, রাসায়নিক ছাড়া ফুলক্ষেত",
          "পাকা আম হাতে বাছাই — গাছ থেকে ট্রে পর্যন্ত ঠান্ডা চেইন যখন প্রয়োজন",
          "শুটকি ও সংরক্ষিত মাছ — রোদ ও লবণের নিয়ম মেনে, গন্ধ নয় গুণমান",
          "হাতে প্যাক — তারিখ, ব্যাচ নম্বর, ওজন স্পষ্ট লেবেলে",
        ],
      },
      {
        id: `tpl_${id}_bn_showcase`,
        type: "package-grid",
        sourceKey: "showcase",
        heading: "এই মৌসুমে যা আমরা গর্বিত",
        subheading: "একটি ব্যাচ শেষ হলে আবার আসতে পারে — তাড়াহুড়ো নয়, যত্ন আগে।",
        items: [
          {
            title: "হিমসাগর আম — গাছপাকা",
            body: "মিষ্টি ভারসাম্য · সীমিত বাক্স · প্রি-অর্ডার খুললে জানানো হবে",
          },
          {
            title: "কালোজিরা মধু",
            body: "গাঢ় রং · স্বল্প ফিল্টার · ছোট জারে ধীরে ধীরে খাওয়ার জন্য",
          },
          {
            title: "ইলিশ শুটকি",
            body: "লবণ ও রোদের হিসাব মেনে · গন্ধ কম, স্বাদ গভীর",
          },
        ],
      },
      {
        id: `tpl_${id}_bn_proof`,
        type: "metrics",
        sourceKey: "proof",
        heading: "যাচাইযোগ্য সত্য — সংখ্যায় নয়, অভ্যাসে",
        items: [
          { value: "একই", label: "উৎস থেকে ব্যাচ ট্র্যাক" },
          { value: "COD", label: "যেখানে সেবা দিই" },
          { value: "হাতে", label: "প্যাক ও রিপ্লাই" },
        ],
      },
      {
        id: `tpl_${id}_bn_reactions`,
        type: "testimonials",
        sourceKey: "reactions",
        heading: "গ্রাহকের কণ্ঠ — আমাদের সবচেয়ে সতর্ক বিজ্ঞাপন",
        asideCaption: "বাস্তব মেসেজ",
        items: [
          {
            name: "রুমানা · ঢাকা",
            body: "প্রথমে সন্দেহ ছিল। প্যাকেট হাতে পেয়ে গন্ধ আর টেক্সচার দেখে বুঝলাম এটা আলাদা।",
            rating: 5,
          },
          {
            name: "ফয়সাল · চট্টগ্রাম",
            body: "মধুটা খুব ধীরে ধীরে খেতে হয় — মিষ্টি নয়, স্বাদ। পরিবার সবাই জিজ্ঞেস করে কবে আবার অর্ডার দেব।",
            rating: 5,
          },
        ],
      },
      {
        id: `tpl_${id}_bn_checkout`,
        type: "checkout",
        sourceKey: "checkout",
        heading: "আপনার অর্ডার — এক ধাপে নিশ্চিত করুন",
        layout: "inline",
        ribbonHeading: "নিরাপদ চেকআউট",
      },
      {
        id: `tpl_${id}_bn_reassurance`,
        type: "cta",
        sourceKey: "reassurance",
        heading: "এখনও প্রশ্ন?",
        body: "হোয়াটসঅ্যাপে লিখুন — আমরা মানুষের মতো জবাব দিই, বটের মতো নয়।",
        ctaLabel: "বার্তা পাঠান",
      },
    ],
    en: [
      {
        id: `tpl_${id}_en_hero`,
        type: "hero",
        sourceKey: "hero",
        eyebrow: "Family batches · transparent sourcing",
        heading: "Small-batch honey — story first, order when it feels right",
        sub:
          "We tell you where it comes from, how we pack it, and why you can trust the hands behind it. When the story sits well, ordering is the easy part.",
        ctaLabel: "Choose a batch",
        secondaryCtaLabel: "See the table",
        layout: "stacked",
        overlay: "light",
      },
      {
        id: `tpl_${id}_en_origin`,
        type: "image-text",
        sourceKey: "origin",
        heading: "How we started — slow on purpose",
        body:
          "This shop began while sourcing better food for our own table — not chasing volume. We still buy from small producers we can name. That is not our ad copy; it is the foundation of trust we ask you to hold us to.",
        side: "right",
      },
      {
        id: `tpl_${id}_en_sourcing`,
        type: "bullet-list",
        sourceKey: "sourcing",
        heading: "Sourcing & care — what we answer first",
        items: [
          "Apiaries we know personally — no mystery bulk drums",
          "Mangoes hand-sorted at peak — cold chain only when the fruit asks for it",
          "Shutki and cured fish — salt and sun discipline over sharp odour tricks",
          "Hand-packed jars — batch date, weight, and source notes on every label",
        ],
      },
      {
        id: `tpl_${id}_en_showcase`,
        type: "package-grid",
        sourceKey: "showcase",
        heading: "What we are proud to put forward this season",
        subheading: "When a batch ends, it may rest — we prefer care over constant restock noise.",
        items: [
          {
            title: "Himsagar — tree-ripe",
            body: "Balanced sweetness · limited boxes · pre-order windows when trees agree",
          },
          {
            title: "Nigella monofloral honey",
            body: "Deep colour · lightly strained · small jars meant to finish slowly",
          },
          {
            title: "Ilish shutki",
            body: "Salt and sun with restraint — depth over harsh smoke on the nose",
          },
        ],
      },
      {
        id: `tpl_${id}_en_proof`,
        type: "metrics",
        sourceKey: "proof",
        heading: "Proof in habit — not hype counters",
        items: [
          { value: "Single", label: "source trace per batch" },
          { value: "COD", label: "where we genuinely serve it" },
          { value: "Human", label: "packing & replies" },
        ],
      },
      {
        id: `tpl_${id}_en_reactions`,
        type: "testimonials",
        sourceKey: "reactions",
        heading: "Voices we treat like our strictest ad",
        asideCaption: "Real messages",
        items: [
          {
            name: "Rumana · Dhaka",
            body: "I was sceptical first. Opening the jar, the aroma and texture made the difference obvious.",
            rating: 5,
          },
          {
            name: "Faisal · Chattogram",
            body: "This honey wants to be eaten slowly — not loud sweetness, just flavour. My family keeps asking when we reorder.",
            rating: 5,
          },
        ],
      },
      {
        id: `tpl_${id}_en_checkout`,
        type: "checkout",
        sourceKey: "checkout",
        heading: "Confirm your order — one calm step",
        layout: "inline",
        ribbonHeading: "Secure checkout",
      },
      {
        id: `tpl_${id}_en_reassurance`,
        type: "cta",
        sourceKey: "reassurance",
        heading: "Still thinking?",
        body: "Message us on WhatsApp — humans reply, not scripts.",
        ctaLabel: "Send a message",
      },
    ],
  },
};

export default template;
