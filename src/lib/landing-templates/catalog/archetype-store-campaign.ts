import type { LandingTemplate } from "../types";

const id = "archetype-store-campaign";

const template: LandingTemplate = {
  id,
  name: "Store-embedded campaign (starter)",
  description:
    "Premium starter for campaign landings that sit beside a full shop — extend with nav/cart patterns in your theme.",
  tier: "premium",
  category: "store-campaign",
  previewImage: `/templates/generic-aurora.svg`,
  theme: {
    primary: "#1d4ed8",
    accent: "#f59e0b",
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
        eyebrow: "Campaign",
        heading: "Limited run — same store, focused story",
        sub: "Pair this body with your storefront chrome and upsell blocks.",
        ctaLabel: "Shop offer",
        layout: "stacked",
        overlay: "medium",
      },
      {
        id: `tpl_${id}_en_story`,
        type: "image-text",
        sourceKey: "story",
        heading: "Why this drop",
        body: "Use this band for campaign context, bundle rules, or delivery zones.",
        side: "right",
      },
      {
        id: `tpl_${id}_en_features`,
        type: "feature-grid",
        sourceKey: "features",
        heading: "Included",
        items: [
          { title: "COD", body: "Cash on delivery where you support it." },
          { title: "Support", body: "Link to your store help channels." },
        ],
      },
      {
        id: `tpl_${id}_en_cta`,
        type: "cta",
        sourceKey: "cta",
        heading: "Checkout from this page",
        body: "Or route to cart — your choice.",
        ctaLabel: "Continue",
      },
    ],
    bn: [
      {
        id: `tpl_${id}_bn_hero`,
        type: "hero",
        sourceKey: "hero",
        eyebrow: "ক্যাম্পেইন",
        heading: "সীমিত অফার — স্টোরের সাথে মিলিয়ে গল্প বলুন",
        sub: "স্টোর হেডার/কার্টের সাথে এই ব্লকগুলো বাড়িয়ে নিন।",
        ctaLabel: "অফার দেখুন",
        layout: "stacked",
        overlay: "medium",
      },
      {
        id: `tpl_${id}_bn_story`,
        type: "image-text",
        sourceKey: "story",
        heading: "কেন এই ড্রপ",
        body: "বান্ডেল, ডেলিভারি জোন বা শর্তাবলী এখানে লিখুন।",
        side: "right",
      },
      {
        id: `tpl_${id}_bn_features`,
        type: "feature-grid",
        sourceKey: "features",
        heading: "সুবিধা",
        items: [
          { title: "COD", body: "যেখানে সাপোর্ট করেন।" },
          { title: "সাপোর্ট", body: "স্টোরের হেল্প চ্যানেল লিংক করুন।" },
        ],
      },
      {
        id: `tpl_${id}_bn_cta`,
        type: "cta",
        sourceKey: "cta",
        heading: "এই পেজ থেকে চেকআউট",
        body: "অথবা কার্টে পাঠান।",
        ctaLabel: "চালিয়ে যান",
      },
    ],
  },
};

export default template;
