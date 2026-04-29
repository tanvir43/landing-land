/**
 * IDs for Maslamas loitta shop funnel settings ↔ live preview (admin).
 */
export type MaslamasLoittaShopFunnelSectionId =
  | "header"
  | "hero"
  | "specialty"
  | "productIntro"
  | "whyChoose"
  | "guarantee"
  | "testimonials"
  | "packages"
  | "midCta"
  | "order"
  | "trustCod"
  | "placeOrder"
  | "closing"
  | "footer";

export const MASLAMAS_LOITTA_SHOP_FUNNEL_SECTION_ORDER: MaslamasLoittaShopFunnelSectionId[] = [
  "header",
  "hero",
  "specialty",
  "productIntro",
  "whyChoose",
  "guarantee",
  "testimonials",
  "packages",
  "midCta",
  "order",
  "trustCod",
  "placeOrder",
  "closing",
  "footer",
];

export const MASLAMAS_LOITTA_SHOP_FUNNEL_SECTION_LABELS: Record<
  MaslamasLoittaShopFunnelSectionId,
  string
> = {
  header: "Header / নেভ",
  hero: "Hero",
  specialty: "আমাদের বিশেষত্ব",
  productIntro: "প্রিমিয়াম লইট্যা (ইন্ট্রো)",
  whyChoose: "কেন আমাদের বেছে নেবেন",
  guarantee: "গ্যারান্টি",
  testimonials: "রিভিউ",
  packages: "প্যাকেজ কার্ড",
  midCta: "মিডল CTA (কল / WhatsApp)",
  order: "অর্ডার ব্লক",
  trustCod: "Trust & COD",
  placeOrder: "অর্ডার কনফার্ম",
  closing: "ক্লোজিং",
  footer: "ফুটার ও WhatsApp টেক্সট",
};
