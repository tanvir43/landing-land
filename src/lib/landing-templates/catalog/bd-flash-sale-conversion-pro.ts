import type { LandingTemplate } from "../types";

const id = "bd-flash-sale-conversion-pro";

const IMG = {
  hero: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=1600&q=80",
  packSingle:
    "https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=800&q=80",
  packDuo:
    "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=800&q=80",
  packFamily:
    "https://images.unsplash.com/photo-1583947215259-38e31be8751f?auto=format&fit=crop&w=800&q=80",
} as const;

/**
 * BD Flash Sale Conversion Pro (FSP) — premium BD F-commerce flash-sale
 * landing template.
 *
 * NOT a Shopify starter. NOT a western SaaS landing. NOT an editorial
 * luxury site. This is a HIGH-CONVERSION SALES PRESSURE UI — the kind
 * of BD viral-product / impulse-buy funnel that converts cold Facebook
 * ad traffic on mobile.
 *
 * Built for:
 *   gadgets · kitchen products · viral products · electric accessories ·
 *   beauty tools · fitness products · low-to-mid price impulse products.
 *
 * Visual identity:
 *   dark contrast surfaces (#0F172A / #111827) alternated with saturated
 *   energy bands (#EF4444 / #F97316 / #FACC15), aggressive numeric
 *   pricing typography, tilt-stamped discount badges, diagonal accent
 *   stripes between sections, and a thumb-zone red ORDER CTA that
 *   dominates every viewport.
 *
 * Sourcekey contract (kept stable so the EN/BN translate endpoint pairs
 * blocks across locales, and the bespoke renderer routes each block to
 * the right section component):
 *   flash-topbar · hero · offer-compare · product-rail · why-buying ·
 *   customer-reviews · stock-urgency · checkout · last-push
 */
const template: LandingTemplate = {
  id,
  name: "BD Flash Sale Conversion Pro",
  description:
    "Premium BD flash-sale / viral product F-commerce template — dark contrast surfaces, saturated red/orange/yellow energy, tilt-stamped discount badges, live countdown, swipe rail, and a dominant order terminal. Built to convert cold Facebook ad traffic on mobile.",
  tier: "premium",
  productPlan: "premium",
  category: "store-campaign",
  previewImage: `/templates/${id}.svg`,
  theme: {
    /* Saturated red anchors the CTA + chrome — this template's signature.
     * Dark BG style is the foundational design rule: the page lives or
     * dies on deep contrast against energy colors. */
    primary: "#EF4444",
    accent: "#F97316",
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
        sourceKey: "flash-topbar",
        heading: "মেগা ফ্ল্যাশ সেল লাইভ · ৬০% ছাড় · ফ্রি ডেলিভারি · স্টক সীমিত",
        items: [
          { name: "এক্সপ্রেস ডেলিভারি" },
          { name: "ক্যাশ অন ডেলিভারি" },
          { name: "স্টক ১৮৪টি বাকি" },
        ],
      },
      {
        id: `tpl_${id}_bn_hero`,
        type: "hero",
        sourceKey: "hero",
        eyebrow: "টপ ট্রেন্ডিং · এই সপ্তাহে ১২,৪৮০+ অর্ডার",
        heading: "এই ডিল হাতছাড়া হলে পরের সিজন পর্যন্ত অপেক্ষা",
        sub:
          "BD-র সবচেয়ে ট্রেন্ডিং প্রোডাক্ট — ফ্ল্যাশ সেল চলাকালীন মাত্র ৳ ১,২৯০ থেকে শুরু। ক্যাশ অন ডেলিভারি, ২৪ ঘণ্টায় কনফার্ম, পছন্দ না হলে ৭ দিনে রিটার্ন।",
        ctaLabel: "এই দামে অর্ডার করুন",
        secondaryCtaLabel: "সব ডিল দেখুন",
        layout: "stacked",
        overlay: "strong",
        bannerUrl: IMG.hero,
        bannerObjectFit: "cover",
        fdfDealPanel: {
          eyebrow: "৬০% ছাড়",
          title: "৳ ১,২৯০ থেকে",
          compareLine: "MRP ৳ ৩,২৫০",
          footer: "ক্যাশ অন ডেলিভারি · দ্রুত কনফার্মেশন কল · ৭ দিন রিটার্ন",
        },
      },
      {
        id: `tpl_${id}_bn_compare`,
        type: "metrics",
        sourceKey: "offer-compare",
        heading: "এই ফ্ল্যাশ সেলে আসলে কত সেভ হচ্ছে?",
        items: [
          { value: "৳ ৩,২৫০", label: "নিয়মিত দাম" },
          { value: "৳ ১,২৯০", label: "ফ্ল্যাশ সেল দাম" },
          { value: "৳ ১,৯৬০", label: "মোট সেভ" },
          { value: "৬০", suffix: "%", label: "ডিসকাউন্ট" },
        ],
      },
      {
        id: `tpl_${id}_bn_rail`,
        type: "package-grid",
        sourceKey: "product-rail",
        heading: "আজকের হট ডিলস — বড় প্যাকে সবচেয়ে কম দাম",
        subheading:
          "যত বড় কম্বো — পার ইউনিট দাম তত কম। ফ্যামিলি প্যাক + বাল্ক প্যাকে ফ্রি ডেলিভারি।",
        items: [
          {
            title: "সিঙ্গেল পিক",
            body:
              "১টি ইউনিট · একজনের জন্য পারফেক্ট\n৳ ১,২৯০\nMRP ৳ ১,৯৯০ · সেভ ৩৫%\n• ৭ দিন রিটার্ন\n• এক্সপ্রেস ডেলিভারি\n• ক্যাশ অন ডেলিভারি",
            imageUrl: IMG.packSingle,
            imageObjectFit: "cover",
          },
          {
            title: "🔥 ডুও কম্বো · HOT DEAL",
            body:
              "২টি ইউনিট + ফ্রি গিফট · পরিবারের জন্য\n৳ ২,১৯০\nMRP ৳ ৩,৯৮০ · সেভ ৪৫% + ফ্রি ডেলিভারি\n• ২টি প্রিমিয়াম ইউনিট\n• বোনাস গিফট ইনক্লুডেড\n• প্রায়রিটি ডিসপ্যাচ",
            imageUrl: IMG.packDuo,
            imageObjectFit: "cover",
          },
          {
            title: "মেগা ফ্যামিলি প্যাক",
            body:
              "৩টি ইউনিট + প্রিমিয়াম গিফট\n৳ ২,৯৯০\nMRP ৳ ৫,৯৭০ · সেভ ৫০% + ফ্রি ডেলিভারি\n• ৩টি প্রিমিয়াম ইউনিট\n• প্রিমিয়াম গিফট\n• ফ্রি ডেলিভারি\n• প্রায়রিটি কাস্টমার সার্ভিস",
            imageUrl: IMG.packFamily,
            imageObjectFit: "cover",
          },
        ],
      },
      {
        id: `tpl_${id}_bn_why`,
        type: "feature-grid",
        sourceKey: "why-buying",
        heading: "কেন এই সপ্তাহে ১২,০০০+ ক্রেতা এই প্রোডাক্ট নিয়েছেন",
        items: [
          {
            title: "এই দাম সারা বছর ফিরবে না",
            body: "এটা ফ্ল্যাশ সেল মূল্য — ক্যাম্পেইন শেষ হলে রেগুলার দামে ফিরবে। এখন না নিলে পরের ছাড়ের জন্য মাসখানেক অপেক্ষা।",
          },
          {
            title: "বাজারের সেরা ভ্যালু",
            body: "একই প্রোডাক্ট অন্য জায়গায় ৩,২০০+। আমরা ডিরেক্ট সোর্সিং করি তাই দাম কম, কোয়ালিটি একই।",
          },
          {
            title: "১০০% অরিজিনাল গ্যারান্টি",
            body: "প্রতিটি ইউনিট বক্স-সিল্ড, অরিজিনাল সার্টিফিকেট সহ ডেলিভারি। কোনো কপি নয়, কোনো রিফারবিশড নয়।",
          },
          {
            title: "ক্যাশ অন ডেলিভারি — ঝুঁকি শূন্য",
            body: "অর্ডার দেয়ার সাথে সাথে কোনো টাকা দিতে হবে না। প্রোডাক্ট হাতে পেয়ে চেক করে পেমেন্ট — পুরো পেমেন্ট কোর্সিয়ার এর কাছে।",
          },
          {
            title: "পছন্দ না হলে ৭ দিনে ফেরত",
            body: "প্রোডাক্ট কোয়ালিটি বা ফিট পছন্দ না হলে ৭ দিনের মধ্যে যেকোনো কারণে ফেরত — পুরো রিফান্ড, কোনো প্রশ্ন নয়।",
          },
          {
            title: "এক্সপ্রেস ডেলিভারি",
            body: "ঢাকার মধ্যে ২৪-৪৮ ঘণ্টা, ঢাকার বাইরে ৪৮-৭২ ঘণ্টা। অর্ডার কনফার্ম হলে SMS এ ট্র্যাকিং পাঠানো হবে।",
          },
        ],
      },
      {
        id: `tpl_${id}_bn_reviews`,
        type: "testimonials",
        sourceKey: "customer-reviews",
        heading: "যা বলছেন সাম্প্রতিক ক্রেতারা",
        asideCaption: "ভেরিফায়েড ক্রেতা · ১২,৪৮০+ অর্ডার",
        items: [
          {
            name: "সাবরিনা · ঢাকা",
            body: "এই দামে এমন কোয়ালিটি পাবো ভাবিনি। কুরিয়ার পেয়েছি ২ দিনে, একদম সিল্ড। প্যাকেজিং দেখেই বোঝা যায় প্রিমিয়াম। বাচ্চারা একদম খুশি।",
            rating: 5,
          },
          {
            name: "রাকিব · চট্টগ্রাম",
            body: "WhatsApp এ কনফার্ম দ্রুত, ডেলিভারি বয় ভদ্র। প্রোডাক্ট এক্সপেক্টেশন এর থেকেও ভালো। ৩ বার অর্ডার দিয়েছি, প্রতিবারই পারফেক্ট।",
            rating: 5,
          },
          {
            name: "তানিয়া · সিলেট",
            body: "ফেসবুক অ্যাড দেখে অর্ডার দিয়েছিলাম একটু দ্বিধা নিয়ে — এখন বুঝি কত সঠিক সিদ্ধান্ত ছিল। ডুও কম্বো নিয়েছি — সঞ্চয়ও দারুণ, কোয়ালিটিও দারুণ।",
            rating: 5,
          },
          {
            name: "ইমরান · রাজশাহী",
            body: "একই পণ্য বাজারে ৩,২০০ টাকার কাছাকাছি বিক্রি হয় — এখানে ১,২৯০। প্রথমে কোয়ালিটি নিয়ে সন্দেহ ছিল — কিন্তু পেয়ে বুঝলাম একই পণ্য। ৫ স্টার দিতেই হবে।",
            rating: 5,
          },
          {
            name: "নুসরাত · খুলনা",
            body: "ক্যাশ অন ডেলিভারি ছিল বলেই কনফিডেন্স পেয়েছি অর্ডার দিতে। হাতে পেয়ে চেক করে তারপর টাকা দিয়েছি — পুরো প্রসেস স্মুথ।",
            rating: 5,
          },
          {
            name: "শাহরিয়ার · বরিশাল",
            body: "ফ্যামিলি প্যাক নিয়েছি — ৫০% ছাড় + ফ্রি ডেলিভারি, এই দামে এমন ডিল আর কোথাও পাইনি। গিফটও কোয়ালিটি, শো-অফ করার মতো।",
            rating: 5,
          },
        ],
      },
      {
        id: `tpl_${id}_bn_urgency`,
        type: "metrics",
        sourceKey: "stock-urgency",
        heading: "এই ক্যাম্পেইন শেষ হওয়ার আগে অর্ডার দিন",
        items: [
          { value: "৬", suffix: " ঘণ্টা", label: "ক্যাম্পেইন বাকি" },
          { value: "১৮৪", label: "প্যাক বাকি", suffix: " টি" },
          { value: "৫০০", label: "দৈনিক স্টক", suffix: " টি" },
          { value: "৪৭", label: "অর্ডার গত ১ ঘণ্টায়", suffix: " টি" },
        ],
      },
      {
        id: `tpl_${id}_bn_checkout`,
        type: "checkout",
        sourceKey: "checkout",
        heading: "অর্ডার সম্পন্ন করুন — মাত্র ১ মিনিটে",
        layout: "inline",
        ribbonHeading: "Secure Checkout · ক্যাশ অন ডেলিভারি · ১০০% অরিজিনাল",
      },
      {
        id: `tpl_${id}_bn_last`,
        type: "cta",
        sourceKey: "last-push",
        heading: "এই দাম এই সপ্তাহেই শেষ — সিদ্ধান্ত আপনার",
        body:
          "ক্যাম্পেইন শেষ হলে এই প্রোডাক্ট ৳ ৩,২৫০ এ ফিরবে। আজকের ডিল মিস করলে পরের ছাড়ের জন্য অপেক্ষা করতে হবে। দ্বিধা হলে WhatsApp এ মেসেজ দিন — আমাদের টিম দ্রুত উত্তর দেবে।",
        ctaLabel: "এখনই অর্ডার করুন",
      },
    ],
    en: [
      {
        id: `tpl_${id}_en_topbar`,
        type: "logo-strip",
        sourceKey: "flash-topbar",
        heading: "MEGA FLASH SALE LIVE · 60% OFF · FREE DELIVERY · LIMITED STOCK",
        items: [
          { name: "Express delivery" },
          { name: "Cash on delivery" },
          { name: "184 packs left" },
        ],
      },
      {
        id: `tpl_${id}_en_hero`,
        type: "hero",
        sourceKey: "hero",
        eyebrow: "Top trending · 12,480+ orders this week",
        heading: "Miss this deal and wait until next season",
        sub:
          "BD's most-trending product — starts at just ৳ 1,290 during the flash sale. Cash on delivery, 24-hour confirmation, 7-day returns if you don't love it.",
        ctaLabel: "Grab this deal",
        secondaryCtaLabel: "See all deals",
        layout: "stacked",
        overlay: "strong",
        bannerUrl: IMG.hero,
        bannerObjectFit: "cover",
        fdfDealPanel: {
          eyebrow: "60% off",
          title: "From ৳ 1,290",
          compareLine: "MRP ৳ 3,250",
          footer: "Cash on delivery · fast confirmation · 7-day returns",
        },
      },
      {
        id: `tpl_${id}_en_compare`,
        type: "metrics",
        sourceKey: "offer-compare",
        heading: "How much you actually save in this flash sale",
        items: [
          { value: "৳ 3,250", label: "Regular price" },
          { value: "৳ 1,290", label: "Flash sale price" },
          { value: "৳ 1,960", label: "You save" },
          { value: "60", suffix: "%", label: "Discount" },
        ],
      },
      {
        id: `tpl_${id}_en_rail`,
        type: "package-grid",
        sourceKey: "product-rail",
        heading: "Today's hot deals — bigger packs, deeper discount",
        subheading:
          "The bigger your combo, the lower the per-unit price. Free delivery on the family + bulk packs.",
        items: [
          {
            title: "Single Pick",
            body:
              "1 unit · perfect for one person\n৳ 1,290\nMRP ৳ 1,990 · Save 35%\n• 7-day returns\n• Express delivery\n• Cash on delivery",
            imageUrl: IMG.packSingle,
            imageObjectFit: "cover",
          },
          {
            title: "🔥 Duo Combo · HOT DEAL",
            body:
              "2 units + free gift · made for households\n৳ 2,190\nMRP ৳ 3,980 · Save 45% + Free delivery\n• 2 premium units\n• Bonus gift included\n• Priority dispatch",
            imageUrl: IMG.packDuo,
            imageObjectFit: "cover",
          },
          {
            title: "Mega Family Pack",
            body:
              "3 units + premium gift bundle\n৳ 2,990\nMRP ৳ 5,970 · Save 50% + Free delivery\n• 3 premium units\n• Premium gift\n• Free delivery\n• Priority customer support",
            imageUrl: IMG.packFamily,
            imageObjectFit: "cover",
          },
        ],
      },
      {
        id: `tpl_${id}_en_why`,
        type: "feature-grid",
        sourceKey: "why-buying",
        heading: "Why 12,000+ buyers grabbed this in a single week",
        items: [
          {
            title: "This price won't come back this year",
            body: "Flash sale pricing only — once the campaign ends, the product returns to its regular catalog price. The next discount is at least a month away.",
          },
          {
            title: "Best value in the local market",
            body: "Identical product sells at ৳ 3,200+ elsewhere. We source direct from the manufacturer, so the price is lower but the quality is identical.",
          },
          {
            title: "100% authentic guarantee",
            body: "Every unit ships sealed, with the authenticity certificate. No copies. No refurbished units. No grey-market resellers.",
          },
          {
            title: "Cash on delivery — zero risk",
            body: "Pay nothing when you order. Inspect the product when the courier arrives, then hand over the cash. Refuse if anything looks off.",
          },
          {
            title: "Free 7-day return window",
            body: "Don't love the quality or fit? Return within 7 days for a full refund — no reason needed, no fine print, no awkward questions.",
          },
          {
            title: "Express delivery, anywhere in BD",
            body: "Dhaka: 24–48 hours. Outside Dhaka: 48–72 hours. Live tracking SMS sent the moment your order is confirmed.",
          },
        ],
      },
      {
        id: `tpl_${id}_en_reviews`,
        type: "testimonials",
        sourceKey: "customer-reviews",
        heading: "What recent buyers are saying",
        asideCaption: "Verified buyers · 12,480+ orders",
        items: [
          {
            name: "Sabrina · Dhaka",
            body: "Didn't expect this quality at this price. Arrived sealed in two days. The packaging alone screams premium. Family is delighted.",
            rating: 5,
          },
          {
            name: "Rakib · Chattogram",
            body: "WhatsApp confirmation was fast, delivery agent was polite. Product exceeded expectations. Ordered three times — perfect each time.",
            rating: 5,
          },
          {
            name: "Tania · Sylhet",
            body: "Saw the Facebook ad and ordered hesitantly — now I see how right I was. The Duo Combo nailed both savings and quality.",
            rating: 5,
          },
          {
            name: "Imran · Rajshahi",
            body: "The same item retails for ৳ 3,200 elsewhere. Was skeptical at ৳ 1,290 — but it's the genuine product. 5 stars without doubt.",
            rating: 5,
          },
          {
            name: "Nusrat · Khulna",
            body: "COD gave me the confidence to try. Checked the package before paying. The whole process was smooth.",
            rating: 5,
          },
          {
            name: "Shahriar · Barishal",
            body: "Took the Family Pack — 50% off + free delivery. Couldn't find anything close anywhere. The gift was a real bonus, not filler.",
            rating: 5,
          },
        ],
      },
      {
        id: `tpl_${id}_en_urgency`,
        type: "metrics",
        sourceKey: "stock-urgency",
        heading: "Order before this campaign closes",
        items: [
          { value: "6", suffix: "h", label: "Campaign left" },
          { value: "184", label: "Packs left", suffix: "" },
          { value: "500", label: "Daily stock cap", suffix: "" },
          { value: "47", label: "Orders in last hour", suffix: "" },
        ],
      },
      {
        id: `tpl_${id}_en_checkout`,
        type: "checkout",
        sourceKey: "checkout",
        heading: "Complete your order — in 1 minute",
        layout: "inline",
        ribbonHeading: "Secure Checkout · Cash on Delivery · 100% Authentic",
      },
      {
        id: `tpl_${id}_en_last`,
        type: "cta",
        sourceKey: "last-push",
        heading: "This price ends this week — your call",
        body:
          "Once the campaign closes, this product returns to ৳ 3,250. Miss today's deal and wait at least a month for the next discount. Still unsure? WhatsApp us — our team replies fast.",
        ctaLabel: "Order now",
      },
    ],
  },
};

export default template;
