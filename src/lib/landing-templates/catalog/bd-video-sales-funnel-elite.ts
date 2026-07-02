import type { LandingTemplate } from "../types";

const id = "bd-video-sales-funnel-elite";

const IMG = {
  hero: "https://images.unsplash.com/photo-1574717024653-61fd2cf4d44d?auto=format&fit=crop&w=1600&q=80",
  pain: "https://images.unsplash.com/photo-1542010589005-d1eacc3918f2?auto=format&fit=crop&w=1600&q=80",
  solution: "https://images.unsplash.com/photo-1556228453-efd6c1ff04f6?auto=format&fit=crop&w=1600&q=80",
  demoUnbox:
    "https://images.unsplash.com/photo-1606107557195-0e29a4b5b4aa?auto=format&fit=crop&w=800&q=80",
  demoUse:
    "https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=800&q=80",
  demoResult:
    "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=800&q=80",
} as const;

/**
 * BD Video Sales Funnel Elite (VSF) — premium video-first BD F-commerce template.
 *
 * Optimized for: Facebook video ads · TikTok-style traffic · viral product
 * demos · problem-solution gadgets · COD impulse funnels.
 *
 * sourceKey contract:
 *   video-topbar · hero · problem-pain · solution-win · demo-showcase ·
 *   why-works · customer-proof · offer-urgency · checkout · last-push
 */
const template: LandingTemplate = {
  id,
  name: "BD Video Sales Funnel Elite",
  description:
    "Premium BD video-commerce funnel — cinematic 9∶16 hero, tap-to-play product video, problem→solution storytelling, swipeable demo rail, reel-style proof, and a distraction-free order terminal. Built for Facebook/TikTok ad traffic → COD on mobile.",
  tier: "premium",
  productPlan: "premium",
  category: "store-campaign",
  previewImage: `/templates/${id}.svg`,
  theme: {
    primary: "#F97316",
    accent: "#38BDF8",
    bgStyle: "light",
    defaultLocale: "bn",
    fontDisplay: "sans",
  },
  defaultLocale: "bn",
  blocksByLocale: {
    bn: [
      {
        id: `tpl_${id}_bn_topbar`,
        type: "logo-strip",
        sourceKey: "video-topbar",
        heading: "ভিডিও অফার লাইভ · ট্রেন্ডিং · ফ্রি ডেলিভারি · ক্যাশ অন ডেলিভারি",
        items: [
          { name: "২৪-৪৮ ঘণ্টা ডেলিভারি" },
          { name: "ক্যাশ অন ডেলিভারি" },
          { name: "হটলাইন সাপোর্ট" },
        ],
      },
      {
        id: `tpl_${id}_bn_hero`,
        type: "hero",
        sourceKey: "hero",
        eyebrow: "ভিডিওতে যা দেখলেন · এখানেও সেটাই",
        heading: "এক মিনিটেই বুঝবেন — কেন এটা এখনই নিতে হবে",
        sub:
          "ফেসবুক/টিকটক ভিডিও থেকে সরাসরি — প্রোডাক্ট ডেমো, আসল দাম, ক্যাশ অন ডেলিভারি। পছন্দ না হলে ৭ দিনে ফেরত।",
        ctaLabel: "এখনই অর্ডার করুন",
        secondaryCtaLabel: "লাইভ ডেমো দেখুন",
        layout: "stacked",
        overlay: "strong",
        videoEnabled: true,
        bannerUrl: IMG.hero,
        bannerObjectFit: "cover",
        fdfDealPanel: {
          eyebrow: "৬০% ছাড়",
          title: "মাত্র ৳ ১,১৯০",
          compareLine: "MRP ৳ ২,৯৯০",
          footer: "ক্যাশ অন ডেলিভারি · ২৪ ঘণ্টায় কনফার্ম · ৭ দিন রিটার্ন",
        },
      },
      {
        id: `tpl_${id}_bn_pain`,
        type: "image-text",
        sourceKey: "problem-pain",
        side: "left",
        heading: "আগে যা হতো — সময় নষ্ট, ফল পাচ্ছেন না",
        body:
          "রান্নাঘর, সৌন্দর্য বা ঘরের কাজ — অনেক প্রোডাক্ট দেখলেও বুঝতে পারেন না আসলে কাজ করবে কিনা। ভিডিওতে যা দেখেছেন, বাজারে সেটা মেলে না — টাকা যায়, সমস্যা থেকে যায়।",
        imageUrl: IMG.pain,
        imageObjectFit: "cover",
      },
      {
        id: `tpl_${id}_bn_solution`,
        type: "image-text",
        sourceKey: "solution-win",
        side: "right",
        heading: "এখন — এক প্রোডাক্ট, স্পষ্ট ফলাফল",
        body:
          "আমাদের প্রোডাক্ট ভিডিও ডেমোর মতোই কাজ করে — সহজ ব্যবহার, দ্রুত ফল, COD তে ঝুঁকি ছাড়া ট্রাই। হাতে পেয়ে চেক করে তারপর পেমেন্ট।",
        imageUrl: IMG.solution,
        imageObjectFit: "cover",
      },
      {
        id: `tpl_${id}_bn_demo`,
        type: "package-grid",
        sourceKey: "demo-showcase",
        heading: "লাইভ ডেমো — ব্যবহার করে দেখুন কীভাবে কাজ করে",
        subheading: "সোয়াইপ করে প্রতিটি ব্যবহারের ধাপ দেখুন — মোবাইলে অপ্টিমাইজড",
        items: [
          {
            title: "📹 স্টেপ ১ · আনবক্স",
            body:
              "বক্স খুলেই বুঝবেন কোয়ালিটি\n৳ ১,১৯০\nMRP ৳ ২,৯৯০ · সেভ ৬০%\n• সিল্ড প্যাক\n• ইউজার গাইড বাংলায়",
            imageUrl: IMG.demoUnbox,
            imageObjectFit: "cover",
          },
          {
            title: "🔥 স্টেপ ২ · রিয়েল ইউজ · HOT",
            body:
              "ভিডিওর মতোই ব্যবহার — ২ মিনিট সেটআপ\n৳ ১,১৯০\n• দৈনিক ব্যবহারে সময় বাঁচে\n• পরিবারের জন্য পারফেক্ট\n• প্রায়রিটি ডিসপ্যাচ",
            imageUrl: IMG.demoUse,
            imageObjectFit: "cover",
          },
          {
            title: "স্টেপ ৩ · ফলাফল",
            body:
              "আগে-পরের পার্থক্য নিজে দেখুন\n৳ ১,১৯০\n• ৭ দিন রিটার্ন\n• ফ্রি ডেলিভারি ঢাকা\n• ক্যাশ অন ডেলিভারি",
            imageUrl: IMG.demoResult,
            imageObjectFit: "cover",
          },
        ],
      },
      {
        id: `tpl_${id}_bn_why`,
        type: "bullet-list",
        sourceKey: "why-works",
        heading: "কেন এটা কাজ করে — শুধু বিজ্ঞাপন নয়, প্রমাণ",
        items: [
          "ভিডিও ডেমোর মতোই ডিজাইন — যা দেখেছেন সেটাই পাবেন, কোনো সারপ্রাইজ নয়",
          "টেস্টেড ম্যাটেরিয়াল — দৈনিক ব্যবহারে টেকসই, একবার কিনলেই মাসের কাজ",
          "সহজ ইনস্ট্রাকশন বাংলায় — ২ মিনিটে শুরু, কোনো টেকনিক্যাল ঝামেলা নয়",
          "ক্যাশ অন ডেলিভারি — হাতে চেক করে পেমেন্ট, ঝুঁকি শূন্য",
          "দ্রুত ডেলিভারি নেটওয়ার্ক — ঢাকা ২৪-৪৮ ঘণ্টা, বাইরে ৪৮-৭২ ঘণ্টা",
          "৭ দিন সন্তুষ্টি গ্যারান্টি — পছন্দ না হলে ফেরত, প্রশ্ন নয়",
        ],
      },
      {
        id: `tpl_${id}_bn_proof`,
        type: "testimonials",
        sourceKey: "customer-proof",
        heading: "ক্রেতারা যা বলছেন — মেসেঞ্জার স্টাইল প্রমাণ",
        asideCaption: "ভেরিফায়েড · ৮,২০০+ অর্ডার",
        items: [
          {
            name: "সুমাইয়া · ঢাকা",
            body: "ভিডিও দেখে অর্ডার — পণ্য ঠিক সেই রকম। ২ দিনে পেয়েছি, COD দিয়েছি।",
            rating: 5,
          },
          {
            name: "রফি · চট্টগ্রাম",
            body: "ডেমো স্টেপগুলো সত্যি — বাচ্চারা খুশি, আমি খুশি। ২য় বার অর্ডার।",
            rating: 5,
          },
          {
            name: "নাদিয়া · সিলেট",
            body: "আগে অন্য জায়গায় নিয়েছিলাম ফেল করেছি। এটা ভিডিওর মতোই।",
            rating: 5,
          },
          {
            name: "কামাল · রাজশাহী",
            body: "WhatsApp এ দ্রুত রিপ্লাই। প্যাকেজিং প্রিমিয়াম লাগলো।",
            rating: 5,
          },
          {
            name: "পূজা · খুলনা",
            body: "স্ক্রিনশট পাঠিয়েছিলাম — তারা কনফার্ম দ্রুত। রেকমেন্ড।",
            rating: 5,
          },
          {
            name: "ইমন · বরিশাল",
            body: "ভিডিও অফার শেষ হওয়ার আগে নিয়েছি — দামও দারুণ।",
            rating: 5,
          },
        ],
      },
      {
        id: `tpl_${id}_bn_urgency`,
        type: "metrics",
        sourceKey: "offer-urgency",
        heading: "ভিডিও ক্যাম্পেইন শেষ হওয়ার আগে অর্ডার করুন",
        items: [
          { value: "৫", suffix: " ঘণ্টা", label: "অফার বাকি" },
          { value: "১৪২", label: "পিস বাকি", suffix: " টি" },
          { value: "৪০০", label: "দৈনিক সীমা", suffix: " টি" },
          { value: "৩৬", label: "গত ১ ঘণ্টায় অর্ডার", suffix: " টি" },
        ],
      },
      {
        id: `tpl_${id}_bn_checkout`,
        type: "checkout",
        sourceKey: "checkout",
        heading: "অর্ডার সম্পন্ন করুন — ১ মিনিট, কোনো ঝামেলা নয়",
        layout: "inline",
        ribbonHeading:
          "Secure Checkout · ক্যাশ অন ডেলিভারি · ভিডিওতে যা দেখেছেন সেটাই",
      },
      {
        id: `tpl_${id}_bn_last`,
        type: "cta",
        sourceKey: "last-push",
        heading: "ভিডিও অফার শেষ — এখন সিদ্ধান্ত নিন",
        body:
          "ক্যাম্পেইন শেষ হলে দাম বাড়বে। এখন COD তে অর্ডার দিন — হাতে পেয়ে চেক করুন। দ্বিধা থাকলে WhatsApp এ মেসেজ করুন।",
        ctaLabel: "এখনই অর্ডার করুন",
      },
    ],
    en: [
      {
        id: `tpl_${id}_en_topbar`,
        type: "logo-strip",
        sourceKey: "video-topbar",
        heading: "VIDEO OFFER LIVE · TRENDING · FREE DELIVERY · COD",
        items: [
          { name: "24–48h delivery" },
          { name: "Cash on delivery" },
          { name: "Hotline support" },
        ],
      },
      {
        id: `tpl_${id}_en_hero`,
        type: "hero",
        sourceKey: "hero",
        eyebrow: "What you saw in the video — same here",
        heading: "Understand in one minute why you should order now",
        sub:
          "Straight from your Facebook/TikTok ad — product demo, real price, cash on delivery. 7-day returns if it's not for you.",
        ctaLabel: "Order now",
        secondaryCtaLabel: "See live demo",
        layout: "stacked",
        overlay: "strong",
        videoEnabled: true,
        bannerUrl: IMG.hero,
        bannerObjectFit: "cover",
        fdfDealPanel: {
          eyebrow: "60% off",
          title: "Only ৳ 1,190",
          compareLine: "MRP ৳ 2,990",
          footer: "Cash on delivery · confirm in 24h · 7-day returns",
        },
      },
      {
        id: `tpl_${id}_en_pain`,
        type: "image-text",
        sourceKey: "problem-pain",
        side: "left",
        heading: "Before — wasted time, no real results",
        body:
          "Kitchen, beauty, home fixes — you've seen dozens of products but can't tell what actually works. The ad looked great; what arrives often doesn't match — money gone, problem stays.",
        imageUrl: IMG.pain,
        imageObjectFit: "cover",
      },
      {
        id: `tpl_${id}_en_solution`,
        type: "image-text",
        sourceKey: "solution-win",
        side: "right",
        heading: "Now — one product, clear outcome",
        body:
          "Our product works like the video demo — simple to use, fast payoff, try risk-free with COD. Inspect on delivery, pay only when you're happy.",
        imageUrl: IMG.solution,
        imageObjectFit: "cover",
      },
      {
        id: `tpl_${id}_en_demo`,
        type: "package-grid",
        sourceKey: "demo-showcase",
        heading: "Live demo — see exactly how it works",
        subheading: "Swipe through each usage step — optimized for mobile",
        items: [
          {
            title: "📹 Step 1 · Unbox",
            body:
              "Quality obvious from the seal\n৳ 1,190\nMRP ৳ 2,990 · Save 60%\n• Sealed pack\n• Bengali user guide",
            imageUrl: IMG.demoUnbox,
            imageObjectFit: "cover",
          },
          {
            title: "🔥 Step 2 · Real use · HOT",
            body:
              "Works like the ad — 2-minute setup\n৳ 1,190\n• Saves time daily\n• Perfect for households\n• Priority dispatch",
            imageUrl: IMG.demoUse,
            imageObjectFit: "cover",
          },
          {
            title: "Step 3 · Results",
            body:
              "See the before/after yourself\n৳ 1,190\n• 7-day returns\n• Free Dhaka delivery\n• Cash on delivery",
            imageUrl: IMG.demoResult,
            imageObjectFit: "cover",
          },
        ],
      },
      {
        id: `tpl_${id}_en_why`,
        type: "bullet-list",
        sourceKey: "why-works",
        heading: "Why it works — proof, not hype",
        items: [
          "Matches the video demo — what you saw is what ships, no surprises",
          "Tested materials — built for daily use, not one-week gimmicks",
          "Simple Bengali instructions — start in 2 minutes, zero tech friction",
          "Cash on delivery — inspect first, pay on delivery, zero upfront risk",
          "Fast delivery network — Dhaka 24–48h, outside 48–72h",
          "7-day satisfaction guarantee — full refund if you're not happy",
        ],
      },
      {
        id: `tpl_${id}_en_proof`,
        type: "testimonials",
        sourceKey: "customer-proof",
        heading: "What buyers say — messenger-style proof",
        asideCaption: "Verified · 8,200+ orders",
        items: [
          {
            name: "Sumaiya · Dhaka",
            body: "Ordered after the video — product matched. Arrived in 2 days, paid COD.",
            rating: 5,
          },
          {
            name: "Rafi · Chattogram",
            body: "Demo steps are real — family loves it. Second order.",
            rating: 5,
          },
          {
            name: "Nadia · Sylhet",
            body: "Failed with another seller before. This one works like the clip.",
            rating: 5,
          },
          {
            name: "Kamal · Rajshahi",
            body: "Fast WhatsApp reply. Packaging felt premium.",
            rating: 5,
          },
          {
            name: "Puja · Khulna",
            body: "Sent a screenshot — they confirmed quickly. Highly recommended.",
            rating: 5,
          },
          {
            name: "Imon · Barishal",
            body: "Grabbed it before the video offer ended — great price too.",
            rating: 5,
          },
        ],
      },
      {
        id: `tpl_${id}_en_urgency`,
        type: "metrics",
        sourceKey: "offer-urgency",
        heading: "Order before this video campaign closes",
        items: [
          { value: "5", suffix: "h", label: "Offer left" },
          { value: "142", label: "Units left", suffix: "" },
          { value: "400", label: "Daily cap", suffix: "" },
          { value: "36", label: "Orders last hour", suffix: "" },
        ],
      },
      {
        id: `tpl_${id}_en_checkout`,
        type: "checkout",
        sourceKey: "checkout",
        heading: "Complete your order — 1 minute, zero friction",
        layout: "inline",
        ribbonHeading: "Secure Checkout · COD · You get what the video showed",
      },
      {
        id: `tpl_${id}_en_last`,
        type: "cta",
        sourceKey: "last-push",
        heading: "Video offer ends — decide now",
        body:
          "Price goes up when the campaign closes. Order COD today and inspect on delivery. Still unsure? WhatsApp us.",
        ctaLabel: "Order now",
      },
    ],
  },
};

export default template;
