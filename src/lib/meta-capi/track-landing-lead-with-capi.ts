"use client";

import { emitMetaPixel } from "@/lib/meta-pixel/emit-meta-pixel";
import { postMetaConversionFromBrowser } from "@/lib/meta-capi/post-conversion-from-browser";
import { META_PIXEL_CURRENCY } from "@/lib/meta-pixel/product-payload";

/**
 * Fires browser `Lead` and the same deduplicated Conversions API hit (shared `event_id`).
 * Call from client components after a successful lead capture (e.g. newsletter, callback request).
 */
export function trackLandingLeadWithCapi(opts: {
  landingPageId: string;
  /** Omit to generate a fresh id; must match if you also dispatch `maslama:meta-lead` yourself. */
  eventId?: string;
  email?: string;
  phone?: string;
  value?: number;
  currency?: string;
}): void {
  const eventId = opts.eventId ?? crypto.randomUUID();
  const currency = opts.currency ?? META_PIXEL_CURRENCY;
  emitMetaPixel("Lead", {
    eventID: eventId,
    ...(opts.value != null && Number.isFinite(opts.value)
      ? { value: opts.value, currency }
      : {}),
  });
  void postMetaConversionFromBrowser({
    landingPageId: opts.landingPageId,
    eventName: "Lead",
    eventId,
    email: opts.email,
    phone: opts.phone,
    value: opts.value,
    currency,
  });
}
