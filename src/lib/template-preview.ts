import type { LandingProduct } from "@/components/landing/types";
import type { LandingTemplate } from "@/lib/landing-templates";

/**
 * Builds a synthetic product so a template can be rendered as a live preview
 * on the public `/templates` catalog without touching real tenant data.
 * Block copy already lives in the template; this only fills the product
 * fields the hero / checkout blocks read (name, price, images, variants).
 */
export function buildPreviewProduct(template: LandingTemplate): LandingProduct {
  const isBn = template.defaultLocale === "bn";
  const name = isBn ? "আপনার পণ্যের নাম" : "Your Product Name";
  return {
    id: `preview-${template.id}`,
    name,
    nameEn: "Your Product Name",
    description: isBn
      ? "এটি একটি ডেমো প্রিভিউ। আসল পেজে আপনার নিজের পণ্যের ছবি, দাম ও বিবরণ থাকবে।"
      : "This is a demo preview. Your real page will show your own product images, price, and details.",
    images: [
      "https://images.unsplash.com/photo-1606107557195-0e29a4b5b4aa?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1556228720-195a672e8a03?auto=format&fit=crop&w=1200&q=80",
    ],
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
