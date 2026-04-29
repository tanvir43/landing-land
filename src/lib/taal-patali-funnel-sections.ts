/**
 * IDs for BD Taal Patali funnel settings ↔ live preview linking (admin only).
 */
export type TaalPataliFunnelSectionId =
  | "header"
  | "hero"
  | "why"
  | "nutrition"
  | "testimonials"
  | "faq"
  | "pricing"
  | "order"
  | "trustCod"
  | "placeOrder"
  | "closing"
  | "footer";

export const TAAL_PATALI_FUNNEL_SECTION_ORDER: TaalPataliFunnelSectionId[] = [
  "header",
  "hero",
  "why",
  "nutrition",
  "testimonials",
  "faq",
  "pricing",
  "order",
  "trustCod",
  "placeOrder",
  "closing",
  "footer",
];

export const TAAL_PATALI_FUNNEL_SECTION_LABELS: Record<TaalPataliFunnelSectionId, string> = {
  header: "Header / brand",
  hero: "Hero",
  why: "Why us",
  nutrition: "Nutrition",
  testimonials: "Testimonials",
  faq: "FAQ",
  pricing: "Pricing",
  order: "Order block",
  trustCod: "Trust & COD",
  placeOrder: "Place order",
  closing: "Closing strip",
  footer: "Footer & WhatsApp",
};
