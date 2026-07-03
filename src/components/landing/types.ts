export type LandingProduct = {
  id: string;
  name: string;
  nameEn: string;
  description: string;
  images: string[];
  price: number;
  discountPrice: number | null;
  variants: { label: string; price: number }[];
  category: string;
  displayOrder: number;
};

export type LandingSettings = {
  heroTitle: string;
  heroSubtitle: string;
  heroCtaText: string;
  heroBannerUrl: string | null;
  whatsappNumber: string;
  phoneNumber: string;
  deliveryChargeDefault: number;
  /** When true, checkout offers two delivery zones (inside/outside Dhaka) instead of a flat charge. */
  deliveryZonesEnabled: boolean;
  deliveryChargeInside: number;
  deliveryChargeOutside: number;
  deliveryZoneInsideLabel: string;
  deliveryZoneOutsideLabel: string;
  trustBadge1: string;
  trustBadge2: string;
  trustBadge3: string;
  footerNote: string | null;
  footerCompanyName: string;
  footerAddress: string;
  footerContactHeading: string;
  footerStoreLabel: string;
  footerStoreUrl: string;
  footerStoreLinkText: string;
  /** Full copyright line, or null to use default from company name + year */
  footerCopyrightLine: string | null;
  /** Set when settings come from the API; editor uses this to re-sync the footer form */
  updatedAt?: string;
};

export type CartLine = {
  productId: string;
  variantLabel: string | null;
  quantity: number;
  /** snapshot for display */
  product: LandingProduct;
};
