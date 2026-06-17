import type { LandingProduct } from "@/components/landing/types";
import type { CartLine } from "@/components/landing/types";
import { emitMetaPixel } from "@/lib/meta-pixel/emit-meta-pixel";
import {
  addToCartPayloadForLine,
  purchasePayloadFromCart,
  purchasePayloadSingleProduct,
  viewContentPayloadForProduct,
} from "@/lib/meta-pixel/product-payload";
import { emitGA4 } from "@/lib/ga4/emit-ga4";
import {
  ga4BeginCheckoutParamsFromCart,
  ga4BeginCheckoutParamsFromProduct,
  ga4PurchaseParamsFromCart,
  ga4PurchaseParamsSingleProduct,
  ga4ViewItemParams,
} from "@/lib/ga4/product-payload";

/** PageView / PageView — dispatched to Meta Pixel and GA4. */
export function trackPageView(): void {
  emitMetaPixel("PageView");
  emitGA4("page_view");
}

/** ViewContent → view_item */
export function trackViewItem(product: LandingProduct): void {
  const meta = viewContentPayloadForProduct(product);
  emitMetaPixel("ViewContent", meta);
  emitGA4("view_item", ga4ViewItemParams(product));
}

/** AddToCart — Meta only (no GA4 recommended event equivalent in funnel spec). */
export function trackAddToCart(line: CartLine): void {
  emitMetaPixel("AddToCart", addToCartPayloadForLine(line));
}

/** InitiateCheckout → begin_checkout */
export function trackCheckoutFromProduct(
  product: LandingProduct,
  value: number,
  quantity: number,
): void {
  const vc = viewContentPayloadForProduct(product);
  emitMetaPixel("InitiateCheckout", {
    content_ids: [product.id],
    value,
    currency: vc.currency,
    num_items: quantity,
  });
  emitGA4("begin_checkout", ga4BeginCheckoutParamsFromProduct(product, value, quantity));
}

export function trackCheckoutFromCart(lines: CartLine[], deliveryCharge = 0): void {
  const meta = purchasePayloadFromCart(lines, deliveryCharge, undefined);
  emitMetaPixel("InitiateCheckout", meta);
  emitGA4("begin_checkout", ga4BeginCheckoutParamsFromCart(lines, deliveryCharge));
}

/** Lead → generate_lead */
export function trackLead(payload?: Record<string, unknown>): void {
  emitMetaPixel("Lead", payload);
  const ga4Payload: Record<string, unknown> = {};
  if (payload) {
    if (payload.value != null && Number.isFinite(Number(payload.value))) {
      ga4Payload.value = Number(payload.value);
    }
    if (typeof payload.currency === "string") {
      ga4Payload.currency = payload.currency;
    }
  }
  emitGA4("generate_lead", Object.keys(ga4Payload).length > 0 ? ga4Payload : undefined);
}

/** Purchase → purchase */
export function trackPurchaseSingleProduct(
  product: LandingProduct,
  variantLabel: string | null,
  quantity: number,
  deliveryCharge: number,
  orderNumber?: string | null,
  eventId?: string,
): void {
  const meta = purchasePayloadSingleProduct(
    product,
    variantLabel,
    quantity,
    deliveryCharge,
    orderNumber,
  );
  emitMetaPixel("Purchase", eventId ? { ...meta, eventID: eventId } : meta);
  emitGA4("purchase", ga4PurchaseParamsSingleProduct(
    product,
    variantLabel,
    quantity,
    deliveryCharge,
    orderNumber,
  ));
}

export function trackPurchaseFromCart(
  lines: CartLine[],
  deliveryCharge: number,
  orderNumber?: string | null,
  eventId?: string,
): void {
  const meta = purchasePayloadFromCart(lines, deliveryCharge, orderNumber);
  emitMetaPixel("Purchase", eventId ? { ...meta, eventID: eventId } : meta);
  emitGA4("purchase", ga4PurchaseParamsFromCart(lines, deliveryCharge, orderNumber));
}
