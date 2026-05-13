import type { LandingProduct } from "@/components/landing/types";

export type MetaStandardEvent =
  | "PageView"
  | "ViewContent"
  | "AddToCart"
  | "InitiateCheckout"
  | "Lead"
  | "Purchase";

export type ResolvedLandingMetaPixel = {
  /** True when a valid pixel id resolved (page custom id, or tenant default when Meta Pixel is enabled). */
  active: boolean;
  pixelId: string | null;
};

export type MetaPixelRuntimeContext = {
  active: boolean;
  preview: boolean;
  product: LandingProduct;
  deliveryCharge: number;
};
