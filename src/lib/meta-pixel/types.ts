import type { LandingProduct } from "@/components/landing/types";

export type MetaStandardEvent =
  | "PageView"
  | "ViewContent"
  | "AddToCart"
  | "InitiateCheckout"
  | "Lead"
  | "Purchase";

export type ResolvedLandingMetaPixel = {
  /** True when tenant allows Meta and a non-empty pixel id was resolved. */
  active: boolean;
  pixelId: string | null;
};

export type MetaPixelRuntimeContext = {
  active: boolean;
  preview: boolean;
  product: LandingProduct;
  deliveryCharge: number;
};
