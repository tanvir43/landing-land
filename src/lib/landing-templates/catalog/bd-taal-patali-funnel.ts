import type { LandingTemplate } from "../types";

const id = "bd-taal-patali-funnel";

const IMG = {
  hero: "https://images.unsplash.com/photo-1606312619070-0480e85e0e51?auto=format&fit=crop&w=1600&q=80",
} as const;

/**
 * Preset blocks are placeholders for the editor / translate pipeline; the
 * public storefront body is rendered by `TaalPataliStepBespokeRenderer`.
 */
const template: LandingTemplate = {
  id,
  name: "BD Taal Patali step funnel",
  description:
    "Long-scroll Bengali step funnel (dual SKU, FAQ, COD, WhatsApp confirm) — same layout as the demo /step page.",
  tier: "free",
  category: "bd-funnel-step",
  previewImage: `/templates/${id}.svg`,
  theme: {
    primary: "#B45309",
    accent: "#EA580C",
    bgStyle: "light",
    defaultLocale: "bn",
  },
  defaultLocale: "bn",
  blocksByLocale: {
    bn: [
      {
        id: `tpl_${id}_bn_hero`,
        type: "hero",
        sourceKey: "hero",
        eyebrow: "Maslama · তাল গুড়",
        heading: "এই টেমপ্লেট লাইভে পূর্ণ স্টেপ ফানেল দেখাবে",
        sub: "ব্লক এডিটরে কপি সম্পাদনা করতে পারেন; ভিজিটরদের কাছে বেসপোক লেআউট দেখা যাবে।",
        ctaLabel: "অর্ডার করুন",
        layout: "stacked",
        overlay: "medium",
        bannerUrl: IMG.hero,
        bannerObjectFit: "cover",
      },
      {
        id: `tpl_${id}_bn_features`,
        type: "feature-grid",
        sourceKey: "features",
        heading: "নোট",
        items: [
          {
            title: "বেসপোক লেআউট",
            body: "পাবলিক পেজে হিরো/চেকআউট ব্লক নয় — নিচের সব সেকশন কোড-ড্রিভেন।",
          },
          {
            title: "WhatsApp",
            body: "সাইট সেটিংসের নম্বরে অর্ডার মেসেজ যাবে।",
          },
        ],
      },
      {
        id: `tpl_${id}_bn_cta`,
        type: "cta",
        sourceKey: "cta",
        heading: "ডেমো URL",
        body: "স্ট্যান্ডঅলোন কপি: /step/taal-patali-jhoola-maslama",
        ctaLabel: "অর্ডার করুন",
      },
    ],
    en: [
      {
        id: `tpl_${id}_en_hero`,
        type: "hero",
        sourceKey: "hero",
        eyebrow: "Maslama · palm jaggery",
        heading: "Live site shows the full step funnel",
        sub: "You can still edit block copy in the admin; visitors see the bespoke layout.",
        ctaLabel: "Order now",
        layout: "stacked",
        overlay: "medium",
        bannerUrl: IMG.hero,
        bannerObjectFit: "cover",
      },
      {
        id: `tpl_${id}_en_features`,
        type: "feature-grid",
        sourceKey: "features",
        heading: "Note",
        items: [
          {
            title: "Bespoke layout",
            body: "Public page is code-driven, not the generic hero/checkout blocks.",
          },
          {
            title: "WhatsApp",
            body: "Order handoff uses the WhatsApp number from site settings.",
          },
        ],
      },
      {
        id: `tpl_${id}_en_cta`,
        type: "cta",
        sourceKey: "cta",
        heading: "Demo URL",
        body: "Standalone copy: /step/taal-patali-jhoola-maslama",
        ctaLabel: "Order now",
      },
    ],
  },
};

export default template;
