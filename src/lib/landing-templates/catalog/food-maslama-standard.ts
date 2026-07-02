import type { LandingTemplate } from "../types";

const id = "food-maslama-standard";

const IMG = {
  hero: "https://images.unsplash.com/photo-1535399831218-d5bd36d1a6b3?auto=format&fit=crop&w=1600&q=80",
  story:
    "https://images.unsplash.com/photo-1565557623262-b51c2513a641?auto=format&fit=crop&w=1600&q=80",
  pack1:
    "https://images.unsplash.com/photo-1604908176997-125f25cc6f3d?auto=format&fit=crop&w=800&q=80",
  pack2:
    "https://images.unsplash.com/photo-1601050690597-df0568f70950?auto=format&fit=crop&w=800&q=80",
  pack3:
    "https://images.unsplash.com/photo-1596040033229-a9821ebd058d?auto=format&fit=crop&w=800&q=80",
  pack4:
    "https://images.unsplash.com/photo-1532336414038-cf19250c5757?auto=format&fit=crop&w=800&q=80",
} as const;

const template: LandingTemplate = {
  id,
  name: "Maslama Standard (BD Shop)",
  description:
    "Clean sans layout with anchor nav, trust sections, package grid, and inline checkout — tuned for Bengali food commerce.",
  tier: "premium",
  category: "bd-dtc-sectioned",
  previewImage: `/templates/${id}.svg`,
  theme: {
    primary: "#166534",
    accent: "#EA580C",
    bgStyle: "light",
    defaultLocale: "bn",
  },
  defaultLocale: "bn",
  blocksByLocale: {
    bn: [
      {
        id: `tpl_${id}_bn_nav`,
        type: "section-nav",
        sourceKey: "section-nav",
        items: [
          { label: "বিশেষত্ব", targetSourceKey: "highlights" },
          { label: "প্যাকেজ", targetSourceKey: "packages" },
          { label: "গ্যারান্টি", targetSourceKey: "guarantee" },
          { label: "রিভিউ", targetSourceKey: "testimonials" },
          { label: "অর্ডার", targetCheckout: true },
        ],
      },
      {
        id: `tpl_${id}_bn_hero`,
        type: "hero",
        sourceKey: "hero",
        eyebrow: "প্রিমিয়াম শুটকি",
        heading: "আসল স্বাদের নিশ্চয়তা — সমুদ্র থেকে আপনার টেবিলে",
        sub: "সম্পূর্ণ প্রাকৃতিকভাবে রোদে শুকানো, বড় ও মাংসল সাইজ। স্বাস্থ্যকর পরিবেশে প্রসেস করা পণ্য।",
        ctaLabel: "অর্ডার করুন",
        layout: "stacked",
        overlay: "medium",
        bannerUrl: IMG.hero,
        bannerObjectFit: "cover",
      },
      {
        id: `tpl_${id}_bn_highlights`,
        type: "bullet-list",
        sourceKey: "highlights",
        heading: "আমাদের বিশেষত্ব",
        items: [
          "সরাসরি সমুদ্র থেকে তাজা সংগ্রহ",
          "১০০% ফ্রেশ ও নিরাপদ প্রসেসিং",
          "হাইজেনিক পরিবেশে প্যাকেটজাত",
          "বড় ও মাংসল প্রিমিয়াম সাইজ",
        ],
      },
      {
        id: `tpl_${id}_bn_story`,
        type: "image-text",
        sourceKey: "story",
        heading: "প্রিমিয়াম লইট্টা শুটকি",
        body: "একদম বাছাই করা, বড় সাইজের মাংসল লইট্টা শুটকি। সমুদ্র থেকে সরাসরি সংগ্রহ করে সম্পূর্ণ প্রাকৃতিকভাবে, কড়া রোদে শুকানো — যেখানে পাবেন ১০০% আসল স্বাদ ও কোয়ালিটির নিশ্চয়তা। স্বাদ, ঘ্রাণ আর কোয়ালিটি — সব কিছুতেই আলাদা।",
        side: "right",
        imageUrl: IMG.story,
        imageObjectFit: "cover",
      },
      {
        id: `tpl_${id}_bn_why`,
        type: "feature-grid",
        sourceKey: "why",
        heading: "কেন আমাদের বেছে নেবেন?",
        items: [
          {
            title: "প্রিমিয়াম কোয়ালিটি",
            body: "কোয়ালিটিতে কোনো আপস নেই — শুধু সেরা।",
          },
          {
            title: "সন্তুষ্ট কাস্টমার",
            body: "সারা দেশে ডেলিভারি, শত শত খুশি কাস্টমার।",
          },
          {
            title: "সহজ রিটার্ন",
            body: "সমস্যা হলে সাথে সাথে সমাধান।",
          },
        ],
      },
      {
        id: `tpl_${id}_bn_guarantee`,
        type: "bullet-list",
        sourceKey: "guarantee",
        heading: "১০০% মানি-ব্যাক গ্যারান্টি",
        items: [
          "কোনো কেমিক্যাল বা কৃত্রিমতার প্রমাণ পেলে— বিনা প্রশ্নে ১০০% মানি-ব্যাক।",
          "আপনার আস্থাই আমাদের সবচেয়ে বড় অর্জন।",
        ],
      },
      {
        id: `tpl_${id}_bn_metrics`,
        type: "metrics",
        sourceKey: "metrics",
        heading: "সংখ্যায় আমরা",
        items: [
          { value: "১০০০+", label: "খুশি গ্রাহক", suffix: "" },
          { value: "৬৪", label: "জেলায় ডেলিভারি", suffix: "" },
          { value: "৪.৯", label: "গড় রেটিং", suffix: "/৫" },
        ],
      },
      {
        id: `tpl_${id}_bn_testimonials`,
        type: "testimonials",
        sourceKey: "testimonials",
        heading: "আমাদের সম্মানিত কাস্টমারের রিভিউ",
        items: [
          {
            name: "রহিমা খাতুন",
            body: "প্যাকেট খুলেই বুঝলাম আসল জিনিস। স্বাদ একদম বাজারের চেয়ে আলাদা।",
            rating: 5,
          },
          {
            name: "করিম হ.",
            body: "দ্রুত ডেলিভারি, তাজা পণ্য। অবশ্যই সুপারিশ করব।",
            rating: 5,
          },
        ],
      },
      {
        id: `tpl_${id}_bn_packages`,
        type: "package-grid",
        sourceKey: "packages",
        heading: "আমাদের প্যাকেজসমূহ",
        items: [
          {
            title: "প্রিমিয়াম লইট্টা ১",
            body: "চিকন ও মাঝারি — মাথা ও লেজ ছাড়া\n৳২০০০/১ কেজি\n• ১০০% কেমিক্যালমুক্ত\n• হোম ডেলিভারি\n• মানি-ব্যাক গ্যারান্টি",
            imageUrl: IMG.pack1,
            imageObjectFit: "cover",
          },
          {
            title: "প্রিমিয়াম লইট্টা ২",
            body: "বড় সাইজ — মাথা ও লেজ ছাড়া\n৳২১৫০/১ কেজি\n• ১০০% কেমিক্যালমুক্ত\n• হোম ডেলিভারি\n• মানি-ব্যাক গ্যারান্টি",
            imageUrl: IMG.pack2,
            imageObjectFit: "cover",
          },
          {
            title: "প্রিমিয়াম লইট্টা ৩",
            body: "মাঝারি — মাথা ও লেজসহ\n৳১৫০০/১ কেজি\n• ১০০% কেমিক্যালমুক্ত\n• হোম ডেলিভারি\n• মানি-ব্যাক গ্যারান্টি",
            imageUrl: IMG.pack3,
            imageObjectFit: "cover",
          },
          {
            title: "প্রিমিয়াম লইট্টা ৪",
            body: "চিকন ও মাঝারি — মাথা ও লেজসহ\n৳৯০০/৫০০ গ্রাম\n• ১০০% কেমিক্যালমুক্ত\n• হোম ডেলিভারি\n• মানি-ব্যাক গ্যারান্টি",
            imageUrl: IMG.pack4,
            imageObjectFit: "cover",
          },
        ],
      },
      {
        id: `tpl_${id}_bn_cta`,
        type: "cta",
        sourceKey: "cta",
        heading: "পরিবারের জন্য নিরাপদ ও আসল স্বাদের শুটকি",
        body: "আজই অর্ডার করুন — ক্যাশ অন ডেলিভারি।",
        ctaLabel: "অর্ডার করুন",
      },
      {
        id: `tpl_${id}_bn_checkout`,
        type: "checkout",
        sourceKey: "checkout",
        heading: "আপনার অর্ডার নিশ্চিত করুন",
        layout: "inline",
      },
    ],
    en: [
      {
        id: `tpl_${id}_en_nav`,
        type: "section-nav",
        sourceKey: "section-nav",
        items: [
          { label: "Highlights", targetSourceKey: "highlights" },
          { label: "Packages", targetSourceKey: "packages" },
          { label: "Guarantee", targetSourceKey: "guarantee" },
          { label: "Reviews", targetSourceKey: "testimonials" },
          { label: "Order", targetCheckout: true },
        ],
      },
      {
        id: `tpl_${id}_en_hero`,
        type: "hero",
        sourceKey: "hero",
        eyebrow: "Premium dried fish",
        heading: "Real taste, guaranteed — from the sea to your table",
        sub: "Naturally sun-dried, generous cuts, processed in a hygienic environment you can trust.",
        ctaLabel: "Order now",
        layout: "stacked",
        overlay: "medium",
        bannerUrl: IMG.hero,
        bannerObjectFit: "cover",
      },
      {
        id: `tpl_${id}_en_highlights`,
        type: "bullet-list",
        sourceKey: "highlights",
        heading: "What sets us apart",
        items: [
          "Sourced fresh, direct from the coast",
          "100% fresh handling and safe processing",
          "Packed in a hygienic facility",
          "Premium size cuts with great yield",
        ],
      },
      {
        id: `tpl_${id}_en_story`,
        type: "image-text",
        sourceKey: "story",
        heading: "Premium dried fish",
        body: "Carefully graded, meaty cuts — sun-dried the traditional way so you get honest flavour and aroma in every bite. Quality you can smell as soon as you open the pack.",
        side: "right",
        imageUrl: IMG.story,
        imageObjectFit: "cover",
      },
      {
        id: `tpl_${id}_en_why`,
        type: "feature-grid",
        sourceKey: "why",
        heading: "Why choose us",
        items: [
          {
            title: "Premium quality",
            body: "We never compromise on quality — only the best batches ship.",
          },
          {
            title: "Happy customers",
            body: "Nationwide delivery with hundreds of five-star reviews.",
          },
          {
            title: "Easy support",
            body: "If anything is wrong, we fix it quickly — no runaround.",
          },
        ],
      },
      {
        id: `tpl_${id}_en_guarantee`,
        type: "bullet-list",
        sourceKey: "guarantee",
        heading: "Our guarantee",
        items: [
          "If you find evidence of chemicals or adulteration — 100% money back, no questions asked.",
          "Your trust matters more than a single sale.",
        ],
      },
      {
        id: `tpl_${id}_en_metrics`,
        type: "metrics",
        sourceKey: "metrics",
        heading: "By the numbers",
        items: [
          { value: "1000+", label: "Happy customers", suffix: "" },
          { value: "64", label: "Districts served", suffix: "" },
          { value: "4.9", label: "Average rating", suffix: "/5" },
        ],
      },
      {
        id: `tpl_${id}_en_testimonials`,
        type: "testimonials",
        sourceKey: "testimonials",
        heading: "Customer reviews",
        items: [
          {
            name: "Rahima K.",
            body: "You can tell it's the real deal the moment you open the pack. Taste is miles ahead of local market stuff.",
            rating: 5,
          },
          {
            name: "Karim H.",
            body: "Fast delivery, fresh product. Highly recommended.",
            rating: 5,
          },
        ],
      },
      {
        id: `tpl_${id}_en_packages`,
        type: "package-grid",
        sourceKey: "packages",
        heading: "Our packages",
        items: [
          {
            title: "Premium pack 1",
            body: "Medium cuts — head & tail off\n৳2000 / 1 kg\n• Chemical-free\n• Home delivery\n• Money-back guarantee",
            imageUrl: IMG.pack1,
            imageObjectFit: "cover",
          },
          {
            title: "Premium pack 2",
            body: "Large cuts — head & tail off\n৳2150 / 1 kg\n• Chemical-free\n• Home delivery\n• Money-back guarantee",
            imageUrl: IMG.pack2,
            imageObjectFit: "cover",
          },
          {
            title: "Premium pack 3",
            body: "Medium — with head & tail\n৳1500 / 1 kg\n• Chemical-free\n• Home delivery\n• Money-back guarantee",
            imageUrl: IMG.pack3,
            imageObjectFit: "cover",
          },
          {
            title: "Premium pack 4",
            body: "Medium — with head & tail\n৳900 / 500 g\n• Chemical-free\n• Home delivery\n• Money-back guarantee",
            imageUrl: IMG.pack4,
            imageObjectFit: "cover",
          },
        ],
      },
      {
        id: `tpl_${id}_en_cta`,
        type: "cta",
        sourceKey: "cta",
        heading: "Safe for family, unforgettable flavour",
        body: "Order today — cash on delivery available.",
        ctaLabel: "Order now",
      },
      {
        id: `tpl_${id}_en_checkout`,
        type: "checkout",
        sourceKey: "checkout",
        heading: "Complete your order",
        layout: "inline",
      },
    ],
  },
};

export default template;
