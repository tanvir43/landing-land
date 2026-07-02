import type { LandingTemplate } from "../types";

const id = "bd-maslamas-loitta-shop-funnel";

const IMG = {
  hero: "https://images.unsplash.com/photo-1565680018434-b443e4eec4f6?auto=format&fit=crop&w=1600&q=80",
} as const;

const template: LandingTemplate = {
  id,
  name: "BD Maslamas loitta shop funnel",
  description:
    "Long-scroll Bengali loitta (dried fish) storefront — maslamas.maslama.shop style: nav, specialty, packages, dual Dhaka shipping, COD + WhatsApp.",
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
        eyebrow: "Maslama · লইট্যা শুটকি",
        heading: "লাইভে পূর্ণ লেআউট দেখাবে",
        sub: "অ্যাডমিন সেটিংসে সেকশন অনুযায়ী কপি ও দাম; ভিজিটরদের কাছে বেসপোক ফানেল।",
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
          { title: "বেসপোক লেআউট", body: "পাবলিক পেজে জেনেরিক ব্লক লুপ নয়।" },
          { title: "ডেমো", body: "স্ট্যান্ডঅলোন: /step/maslamas-loitta-shop" },
        ],
      },
    ],
    en: [
      {
        id: `tpl_${id}_en_hero`,
        type: "hero",
        sourceKey: "hero",
        eyebrow: "Maslama · dried loitta",
        heading: "Live bespoke funnel",
        sub: "Edit section-wise copy in admin; visitors see this layout.",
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
          { title: "Bespoke", body: "Not the generic block loop on the public page." },
          { title: "Demo", body: "Standalone: /step/maslamas-loitta-shop" },
        ],
      },
    ],
  },
};

export default template;
