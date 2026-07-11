import type { LandingProduct } from "@/components/landing/types";
import type { LandingTemplate } from "@/lib/landing-templates";
import type { LandingLocale } from "@/lib/landing-templates";

const u = (id: string, w = 1200) =>
  `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${w}&q=80`;

/** Demo product photos keyed by template — used only for `/templates/.../preview`. */
const PREVIEW_PRODUCT_IMAGES: Partial<Record<string, readonly [string, string]>> = {
  "kids-brain-development": [
    u("photo-1472162072942-cd5147eb3902"),
    u("photo-1606092195730-5d7b9af1efc5"),
  ],
  "educational-book-commerce": [
    u("photo-1544947950-fa07a98d237f"),
    u("photo-1512820790809-4a0f4a0e0c0e"),
  ],
  "bd-video-sales-funnel-elite": [
    u("photo-1574717024653-61fd2cf4d44d"),
    u("photo-1606107557195-0e29a4b5b4aa"),
  ],
  "bd-trusted-brand-story-commerce": [
    u("photo-1509440159596-0249088772ff"),
    u("photo-1498837167922-ddd27525d352"),
  ],
  "bd-flash-sale-conversion-pro": [
    u("photo-1542291026-7eec264c27ff"),
    u("photo-1505740420928-5e560c06d30e"),
  ],
  "bd-organic-commerce-elite": [
    u("photo-1610348725531-843dff563e2c"),
    u("photo-1518843875459-f738682238a6"),
  ],
  "luxury-brand-commerce": [
    u("photo-1596462502278-27bfdc403348"),
    u("photo-1631730359585-38a4935cbec4"),
  ],
  "minimal-fast-commerce": [
    u("photo-1505740420928-5e560c06d30e"),
    u("photo-1590658268037-6bf7b8c1566e"),
  ],
  "flash-deal-funnel": [
    u("photo-1513885535751-8b9238bd345a"),
    u("photo-1556911220-e15b29be8c8f"),
  ],
  "story-led-trust-commerce": [
    u("photo-1474979266404-7eaacbcd87c5"),
    u("photo-1605027990259-557d7c585efd"),
  ],
  "structured-trust-commerce": [
    u("photo-1540420773420-3366772f4999"),
    u("photo-1490818387583-1baba5e638af"),
  ],
  "story-commerce-experience": [
    u("photo-1542838132-92c53300491e"),
    u("photo-1416879595882-3373b1a32a2e"),
  ],
  "conversion-story-funnel": [
    u("photo-1558618666-fcd25c85cd64"),
    u("photo-1606787366850-de6330128bfc"),
  ],
  "bd-taal-patali-funnel": [
    u("photo-1606312619070-0480e85e0e51"),
    u("photo-1587049352846-4a222e784022"),
  ],
  "bd-maslamas-loitta-shop-funnel": [
    u("photo-1565680018434-b443e4eec4f6"),
    u("photo-1604908176997-125f25cc6f3d"),
  ],
  "food-maslama-standard": [
    u("photo-1535399831218-d5bd36d1a6b3"),
    u("photo-1565557623262-b51c2513a641"),
  ],
  "archetype-funnel-offer": [
    u("photo-1556742049-0cfed4f6a45d"),
    u("photo-1556742111-a301076d9d18"),
  ],
  "archetype-store-campaign": [
    u("photo-1441986300917-64674bd600d8"),
    u("photo-1556740750-1300b935a603"),
  ],
  "archetype-story-faq": [
    u("photo-1490645935967-10de6ba17061"),
    u("photo-1512621776951-a57141f2eefd"),
  ],
  "saas-aurora-product-led": [
    u("photo-1551288049-bebda4e38f71"),
    u("photo-1460925895917-afdab827c52f"),
  ],
  "minimal-mono": [
    u("photo-1523275335684-37898b6baf30"),
    u("photo-1505740420928-5e560c06d30e"),
  ],
  "bd-food-emerald": [
    u("photo-1565299624946-b28f40a0ae38"),
    u("photo-1542838132-92c53300491e"),
  ],
  "fashion-noir": [
    u("photo-1539109136881-3be0616acf4b"),
    u("photo-1490481651871-ab68de25d43d"),
  ],
  "beauty-blush": [
    u("photo-1612817288484-6f916006741a"),
    u("photo-1522335789203-aabd1fc54bc9"),
  ],
  "services-azure": [
    u("photo-1521737716862-974489f05ea4"),
    u("photo-1552664730-d307ca884978"),
  ],
  "electronics-neon": [
    u("photo-1498049794561-7780e7231661"),
    u("photo-1518770660439-463619266af5"),
  ],
  "food-spice-market": [
    u("photo-1506368144045-7a0d0d8b8f3e"),
    u("photo-1596040033229-a9821ebd058d"),
  ],
  "fashion-luxe-gold": [
    u("photo-1490481651871-ab68de25d43d"),
    u("photo-1606760227091-3dd870d97f1d"),
  ],
  "beauty-glow-pearl": [
    u("photo-1620916566392-75a4ca1b5daa"),
    u("photo-1612817288484-6f916006741a"),
  ],
  "generic-aurora": [
    u("photo-1618005182384-a855a4481b0e"),
    u("photo-1557804506-669a67965ba0"),
  ],
};

const DEFAULT_PREVIEW_IMAGES = [
  u("photo-1558618666-fcd25c85cd64"),
  u("photo-1556742049-0cfed4f6a45d"),
] as const;

/**
 * Builds a synthetic product so a template can be rendered as a live preview
 * on the public `/templates` catalog without touching real tenant data.
 * Block copy already lives in the template; this only fills the product
 * fields the hero / checkout blocks read (name, price, images, variants).
 */
export function buildPreviewProduct(
  template: LandingTemplate,
  locale?: LandingLocale,
): LandingProduct {
  const activeLocale = locale ?? template.defaultLocale;
  const isBn = activeLocale === "bn";
  const name = isBn ? "আপনার পণ্যের নাম" : "Your Product Name";
  const images = PREVIEW_PRODUCT_IMAGES[template.id] ?? DEFAULT_PREVIEW_IMAGES;
  return {
    id: `preview-${template.id}`,
    name,
    nameEn: "Your Product Name",
    description: isBn
      ? "এটি একটি ডেমো প্রিভিউ। আসল পেজে আপনার নিজের পণ্যের ছবি, দাম ও বিবরণ থাকবে।"
      : "This is a demo preview. Your real page will show your own product images, price, and details.",
    images: [...images],
    price: 1500,
    discountPrice: 1190,
    variants: [
      { label: isBn ? "১টি" : "1 pack", price: 1190 },
      { label: isBn ? "২টি (কম্বো)" : "2 packs (combo)", price: 2200 },
      { label: isBn ? "৩টি (ফ্যামিলি)" : "3 packs (family)", price: 3100 },
    ],
    category: "preview",
    displayOrder: 0,
  };
}
