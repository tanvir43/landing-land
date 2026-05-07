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
    primary: "#171717",
    accent: "#0d9488",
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
        eyebrow: "দ্রুত ডেলিভারি",
        heading: "ট্রেন্ডিং গ্যাজেট — আজ অর্ডার, খুব শীঘ্রই হাতে",
        sub: "ক্যাশ অন ডেলিভারি · সারা বাংলাদেশ · সহজ রিটার্ন",
        ctaLabel: "এখনই অর্ডার করুন",
        layout: "stacked",
        overlay: "light",
      },
      {
        id: `tpl_${id}_bn_trust`,
        type: "metrics",
        sourceKey: "trust",
        items: [
          { value: "২৪", suffix: "ঘণ্টা", label: "ডিসপ্যাচ" },
          { value: "১০০০০+", label: "খুশি গ্রাহক" },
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
        heading: "কেন এখানে কেনাকাটা",
        items: [
          "দ্রুত প্রসেসিং — অর্ডার কনফার্মেশন হোয়াটসঅ্যাপে",
          "COD উপলব্ধ যেখানে সাপোর্ট করি",
          "অরিজিনাল পণ্য — ডুপ্লিকেট নয়",
          "বন্ধুত্বপূর্ণ সাপোর্ট টিম",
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
        eyebrow: "Fast dispatch",
        heading: "Trending gadgets — order today, doorstep soon",
        sub: "Cash on delivery · nationwide · simple returns window",
        ctaLabel: "Order now",
        layout: "stacked",
        overlay: "light",
      },
      {
        id: `tpl_${id}_en_trust`,
        type: "metrics",
        sourceKey: "trust",
        items: [
          { value: "24", suffix: "h", label: "Dispatch target" },
          { value: "10k+", label: "Happy buyers" },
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
        heading: "Why buy here",
        items: [
          "Fast processing — WhatsApp order confirmation",
          "COD where we support it",
          "Authentic stock — no grey-market surprises",
          "Human support when you need it",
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
