export type AbandonedCheckoutItem = {
  productName: string;
  variantName: string | null;
  quantity: number;
};

export type AbandonedCheckoutLeadPayload = {
  landingPageId: string;
  phone: string;
  name?: string;
  address?: string;
  notes?: string;
  items?: AbandonedCheckoutItem[];
};

/**
 * Best-effort submit for when the user leaves checkout without placing an order.
 * Uses sendBeacon when possible so the request can finish during page unload.
 */
export function submitAbandonedCheckoutLead(payload: AbandonedCheckoutLeadPayload): void {
  if (typeof window === "undefined") return;
  const body = JSON.stringify(payload);
  const url = "/api/leads/abandoned-checkout";
  try {
    if (navigator.sendBeacon) {
      const ok = navigator.sendBeacon(url, new Blob([body], { type: "application/json" }));
      if (ok) return;
    }
  } catch {
    /* fall through */
  }
  void fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body,
    keepalive: true,
  }).catch(() => {
    /* ignore */
  });
}
