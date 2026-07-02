import type { LandingTemplate } from "../types";

const id = "archetype-store-campaign";

const IMG = {
  hero: "https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=1600&q=80",
  story:
    "https://images.unsplash.com/photo-1607082348824-0a96f2a4b9da?auto=format&fit=crop&w=1600&q=80",
} as const;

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
        sub: "Pair this page with your storefront header, cart, and upsell blocks.",
        ctaLabel: "Shop offer",
        layout: "stacked",
        overlay: "medium",
        bannerUrl: IMG.hero,
        bannerObjectFit: "cover",
      },
      {
        id: `tpl_${id}_en_story`,
        type: "image-text",
        sourceKey: "story",
        heading: "Why this drop",
        body: "Use this section for campaign context, bundle rules, or delivery zones.",
        side: "right",
        imageUrl: IMG.story,
        imageObjectFit: "cover",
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
        sub: "স্টোর হেডার ও কার্টের সাথে এই ব্লকগুলো বাড়িয়ে নিন।",
        ctaLabel: "অফার দেখুন",
        layout: "stacked",
        overlay: "medium",
        bannerUrl: IMG.hero,
        bannerObjectFit: "cover",
      },
      {
        id: `tpl_${id}_bn_story`,
        type: "image-text",
        sourceKey: "story",
        heading: "কেন এই ড্রপ",
        body: "বান্ডেল, ডেলিভারি জোন বা শর্তাবলী এখানে লিখুন।",
        side: "right",
        imageUrl: IMG.story,
        imageObjectFit: "cover",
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
