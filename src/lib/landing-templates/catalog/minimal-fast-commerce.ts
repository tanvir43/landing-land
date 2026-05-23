import type { LandingTemplate } from "../types";

const id = "minimal-fast-commerce";

const template: LandingTemplate = {
  id,
  name: "Minimal Fast Commerce",
  description:
    "Compact mobile-first store layout: asymmetric hero, trust pills, horizontal SKU rail, and sticky order bar.",
  tier: "free",
  /** Regular plan row in `/admin/landing-templates/by-plan` (see `product-plan.ts`). */
  productPlan: "regular",
  category: "store-campaign",
  previewImage: `/templates/${id}.svg`,
  theme: {
    primary: "#0f7663",
    accent: "#14b8a8",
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
        eyebrow: "ছোট দোকান · সরাসরি ডেলিভারি",
        heading: "যে পণ্যগুলো এখন স্টকে আছে",
        sub: "COD যেখানে পাঠাই · অর্ডার কনফার্ম হোয়াটসঅ্যাপে",
        ctaLabel: "অর্ডার করুন",
        layout: "stacked",
        overlay: "light",
      },
      {
        id: `tpl_${id}_bn_trust`,
        type: "metrics",
        sourceKey: "trust",
        items: [
          { value: "২৪", suffix: "ঘণ্টা", label: "ডিসপ্যাচ" },
          { value: "COD", label: "যেখানে ডেলিভারি" },
          { value: "৭", suffix: "দিন", label: "রিটার্ন উইন্ডো" },
        ],
      },
      {
        id: `tpl_${id}_bn_showcase`,
        type: "package-grid",
        sourceKey: "showcase",
        heading: "জনপ্রিয় আইটেম",
        items: [
          { title: "স্মার্ট ওয়াচ প্রো", body: "৳২,৪৯০\nহার্ট রেট · ওয়াটার রেজিস্ট্যান্ট" },
          { title: "ব্লুটুথ ইয়ারবাড", body: "৳৮৯০\n৩০ ঘণ্টা প্লেব্যাক" },
          { title: "কিচেন মিনি চপার", body: "৳১,২৯০\n৪ ব্লেড · কম্প্যাক্ট" },
          { title: "LED ডেস্ক ল্যাম্প", body: "৳৬৫০\n৩ মোড · USB" },
        ],
      },
      {
        id: `tpl_${id}_bn_benefits`,
        type: "bullet-list",
        sourceKey: "benefits",
        heading: "সংক্ষেপে",
        items: [
          "অর্ডার দিলে হোয়াটসঅ্যাপে কনফার্ম",
          "COD যেখানে ডেলিভারি দিই",
          "পণ্যের ছবি ও দাম পেজেই স্পষ্ট",
          "প্রশ্ন থাকলে মেসেজ করুন",
        ],
      },
      {
        id: `tpl_${id}_bn_checkout`,
        type: "checkout",
        sourceKey: "checkout",
        heading: "অর্ডার কনফার্ম করুন",
        layout: "inline",
      },
      {
        id: `tpl_${id}_bn_cta`,
        type: "cta",
        sourceKey: "cta",
        heading: "প্রশ্ন আছে?",
        body: "হোয়াটসঅ্যাপে মেসেজ করুন — সাড়া দ্রুত পাবেন।",
        ctaLabel: "চ্যাট করুন",
      },
    ],
    en: [
      {
        id: `tpl_${id}_en_hero`,
        type: "hero",
        sourceKey: "hero",
        eyebrow: "Small shop · direct delivery",
        heading: "What is in stock right now",
        sub: "COD where we deliver · order confirmed on WhatsApp",
        ctaLabel: "Place order",
        layout: "stacked",
        overlay: "light",
      },
      {
        id: `tpl_${id}_en_trust`,
        type: "metrics",
        sourceKey: "trust",
        items: [
          { value: "24", suffix: "h", label: "Dispatch target" },
          { value: "COD", label: "where we deliver" },
          { value: "7", suffix: "day", label: "Returns window" },
        ],
      },
      {
        id: `tpl_${id}_en_showcase`,
        type: "package-grid",
        sourceKey: "showcase",
        heading: "Popular picks",
        items: [
          { title: "Smart watch Pro", body: "৳2,490\nHeart rate · water resistant" },
          { title: "Bluetooth earbuds", body: "৳890\n30h playback" },
          { title: "Kitchen mini chopper", body: "৳1,290\n4 blades · compact" },
          { title: "LED desk lamp", body: "৳650\n3 modes · USB" },
        ],
      },
      {
        id: `tpl_${id}_en_benefits`,
        type: "bullet-list",
        sourceKey: "benefits",
        heading: "In short",
        items: [
          "WhatsApp confirmation after you order",
          "COD where we deliver",
          "Photos and price on the page",
          "Message us if you have questions",
        ],
      },
      {
        id: `tpl_${id}_en_checkout`,
        type: "checkout",
        sourceKey: "checkout",
        heading: "Confirm your order",
        layout: "inline",
      },
      {
        id: `tpl_${id}_en_cta`,
        type: "cta",
        sourceKey: "cta",
        heading: "Still unsure?",
        body: "Message us on WhatsApp — we reply fast.",
        ctaLabel: "Chat now",
      },
    ],
  },
};

export default template;
