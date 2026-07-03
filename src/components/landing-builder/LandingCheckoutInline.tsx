"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import toast from "react-hot-toast";
import type { LandingProduct, LandingSettings } from "@/components/landing/types";
import { checkoutPrimaryCtaCoreClassName } from "@/lib/cta-button-style";
import { trackCheckoutFromProduct, trackPurchaseSingleProduct } from "@/lib/tracking";
import { postMetaConversionFromBrowser } from "@/lib/meta-capi/post-conversion-from-browser";
import { purchasePayloadSingleProduct } from "@/lib/meta-pixel/product-payload";
import { submitAbandonedCheckoutLead } from "@/lib/submit-abandoned-checkout-lead";
import { LandingMediaSlot } from "@/components/landing-builder/LandingMediaSlot";
import { checkoutPhoneDigitCount } from "@/lib/checkout-form";
import { resolveDeliveryZones, type DeliveryZoneKey } from "@/lib/delivery-zones";

function unitPrice(p: LandingProduct, variantLabel: string | null): number {
  if (variantLabel) {
    const v = p.variants.find((x) => x.label === variantLabel);
    if (v) return v.price;
  }
  if (p.discountPrice != null && p.discountPrice > 0) return p.discountPrice;
  return p.price;
}

export function LandingCheckoutInline({
  product,
  settings,
  landingPageId,
  preview,
  compactProductSummary = false,
}: {
  product: LandingProduct;
  settings: LandingSettings;
  landingPageId: string;
  preview?: boolean;
  /** STC / narrow checkout — stack product summary for readable BN titles. */
  compactProductSummary?: boolean;
}) {
  const defaultVariant = product.variants[0]?.label ?? null;
  const [variantLabel, setVariantLabel] = useState<string | null>(defaultVariant);
  const [quantity, setQuantity] = useState(1);
  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [customerAddress, setCustomerAddress] = useState("");
  const [notes, setNotes] = useState("");
  const [loading, setLoading] = useState(false);
  const [orderNumber, setOrderNumber] = useState<string | null>(null);

  const deliveryZones = useMemo(() => resolveDeliveryZones(settings), [settings]);
  const [deliveryZone, setDeliveryZone] = useState<DeliveryZoneKey>("inside");

  const previewRef = useRef(preview);
  previewRef.current = preview;
  const orderSucceededRef = useRef(false);
  const abandonSentRef = useRef(false);
  const initiateCheckoutTrackedRef = useRef(false);
  const formRef = useRef({
    customerName,
    customerPhone,
    customerAddress,
    notes,
    variantLabel,
    quantity,
  });
  formRef.current = {
    customerName,
    customerPhone,
    customerAddress,
    notes,
    variantLabel,
    quantity,
  };

  const flushAbandonedCheckoutLead = useCallback(() => {
    if (previewRef.current) return;
    if (orderSucceededRef.current) return;
    if (abandonSentRef.current) return;
    const f = formRef.current;
    const phone = f.customerPhone.trim();
    if (checkoutPhoneDigitCount(phone) < 6) return;
    abandonSentRef.current = true;
    submitAbandonedCheckoutLead({
      landingPageId,
      phone,
      name: f.customerName.trim() || undefined,
      address: f.customerAddress.trim() || undefined,
      notes: f.notes.trim() || undefined,
      items: [
        {
          productName: product.name,
          variantName: f.variantLabel,
          quantity: f.quantity,
        },
      ],
    });
  }, [landingPageId, product.name]);

  useEffect(() => {
    const onPageHide = () => flushAbandonedCheckoutLead();
    window.addEventListener("pagehide", onPageHide);
    return () => {
      window.removeEventListener("pagehide", onPageHide);
      flushAbandonedCheckoutLead();
    };
  }, [flushAbandonedCheckoutLead]);

  const subtotal = useMemo(
    () => unitPrice(product, variantLabel) * quantity,
    [product, variantLabel, quantity],
  );
  const delivery = deliveryZones.enabled
    ? deliveryZones.options.find((o) => o.key === deliveryZone)?.charge ??
      deliveryZones.fallbackCharge
    : deliveryZones.fallbackCharge;
  const total = subtotal + delivery;

  async function placeOrder() {
    if (preview) {
      toast("Preview mode — open the live page to place an order.");
      return;
    }
    if (!customerName.trim() || !customerPhone.trim() || !customerAddress.trim()) {
      toast.error("Please fill name, phone, and address");
      return;
    }
    setLoading(true);
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerName: customerName.trim(),
          customerPhone: customerPhone.trim(),
          customerAddress: customerAddress.trim(),
          notes: notes.trim() || undefined,
          paymentMethod: "cod",
          landingPageId,
          ...(deliveryZones.enabled ? { deliveryZone } : {}),
          items: [
            {
              productId: product.id,
              variantLabel,
              quantity,
            },
          ],
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Order failed");
      orderSucceededRef.current = true;
      setOrderNumber(data.orderNumber);
      const purchaseBase = purchasePayloadSingleProduct(
        product,
        variantLabel,
        quantity,
        delivery,
        typeof data.orderNumber === "string" ? data.orderNumber : undefined,
      );
      const metaEventId = crypto.randomUUID();
      trackPurchaseSingleProduct(
        product,
        variantLabel,
        quantity,
        delivery,
        typeof data.orderNumber === "string" ? data.orderNumber : undefined,
        metaEventId,
      );
      void postMetaConversionFromBrowser({
        landingPageId,
        eventName: "Purchase",
        eventId: metaEventId,
        phone: customerPhone.trim(),
        value: purchaseBase.value,
        currency: purchaseBase.currency,
        contentIds: purchaseBase.content_ids,
        numItems: purchaseBase.num_items,
        contentName: purchaseBase.content_name,
      });
      toast.success("Order placed!");
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Order failed");
    } finally {
      setLoading(false);
    }
  }

  const ctaInert = Boolean(preview);

  if (orderNumber) {
    return (
      <div className="rounded-2xl border border-[var(--lp-primary-300)] bg-[var(--lp-primary-50)] p-6 text-center text-[var(--lp-primary-900)]">
        <p className="text-[var(--lp-primary-800)] opacity-90">Your order number</p>
        <p className="mt-2 font-mono text-2xl font-bold text-[var(--lp-primary)]">{orderNumber}</p>
        <p className="mt-2 text-sm text-[var(--lp-primary-800)] opacity-90">We will contact you shortly.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6 text-[var(--lp-text)]">
      <div className="rounded-xl border border-[var(--lp-border)] bg-[var(--lp-surface)] p-4">
        <div
          className={
            compactProductSummary
              ? "flex flex-col gap-4"
              : "flex flex-col gap-4 @[26rem]:flex-row @[26rem]:items-start @[26rem]:gap-4"
          }
        >
          {compactProductSummary ? (
            <div className="flex justify-center">
              <LandingMediaSlot slot="checkout.productThumb" src={product.images[0] ?? null} alt="" />
            </div>
          ) : (
            <LandingMediaSlot slot="checkout.productThumb" src={product.images[0] ?? null} alt="" />
          )}
          <div className="min-w-0 w-full flex-1">
            {compactProductSummary ? (
              <>
                <p className="text-pretty font-bengali text-base font-semibold leading-relaxed text-[var(--lp-text)] [overflow-wrap:normal] [word-break:normal]">
                  {product.name}
                </p>
                <p className="mt-2 text-lg font-semibold tabular-nums text-[var(--lp-primary)]">
                  {subtotal.toLocaleString("en-BD")} ৳
                </p>
              </>
            ) : (
              <div className="flex flex-col gap-1 @[26rem]:flex-row @[26rem]:items-start @[26rem]:justify-between @[26rem]:gap-3">
                <p className="min-w-0 text-pretty font-bengali font-semibold leading-snug text-[var(--lp-text)] [overflow-wrap:normal] [word-break:normal]">
                  {product.name}
                </p>
                <p className="shrink-0 text-base font-semibold tabular-nums text-[var(--lp-primary)]">
                  {subtotal.toLocaleString("en-BD")} ৳
                </p>
              </div>
            )}
          {product.variants.length > 0 ? (
            <select
              className="mt-2 w-full min-w-0 rounded-lg border border-[var(--lp-border)] bg-[var(--lp-surface-alt)] px-2 py-2 text-sm text-[var(--lp-text)]"
              value={variantLabel ?? ""}
              onChange={(e) => setVariantLabel(e.target.value || null)}
            >
              {product.variants.map((v) => (
                <option key={v.label} value={v.label}>
                  {v.label} — {v.price.toLocaleString("en-BD")} ৳
                </option>
              ))}
            </select>
          ) : null}
          <div className="mt-2 flex items-center gap-2">
            <button
              type="button"
              className="rounded border border-[var(--lp-border)] bg-[var(--lp-surface-alt)] px-2 text-[var(--lp-text)] hover:bg-[var(--lp-surface)]"
              onClick={() => setQuantity((q) => Math.max(1, q - 1))}
            >
              −
            </button>
            <span className="text-sm font-medium text-[var(--lp-text)]">{quantity}</span>
            <button
              type="button"
              className="rounded border border-[var(--lp-border)] bg-[var(--lp-surface-alt)] px-2 text-[var(--lp-text)] hover:bg-[var(--lp-surface)]"
              onClick={() => setQuantity((q) => Math.min(999, q + 1))}
            >
              +
            </button>
          </div>
          </div>
        </div>
      </div>

      <div
        className="space-y-4"
        onFocusCapture={() => {
          if (previewRef.current) return;
          if (initiateCheckoutTrackedRef.current) return;
          initiateCheckoutTrackedRef.current = true;
          trackCheckoutFromProduct(product, subtotal, quantity);
        }}
      >
        <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="mb-1 block text-sm font-medium text-[var(--lp-text)]">Full name</label>
          <input
            value={customerName}
            onChange={(e) => setCustomerName(e.target.value)}
            className="w-full rounded-lg border border-[var(--lp-border)] bg-[var(--lp-surface-alt)] px-3 py-2 text-[var(--lp-text)] placeholder:text-[var(--lp-muted)]"
          />
        </div>
        <div>
          <label className="mb-1 block text-sm font-medium text-[var(--lp-text)]">Phone</label>
          <input
            value={customerPhone}
            onChange={(e) => setCustomerPhone(e.target.value)}
            className="w-full rounded-lg border border-[var(--lp-border)] bg-[var(--lp-surface-alt)] px-3 py-2 text-[var(--lp-text)] placeholder:text-[var(--lp-muted)]"
          />
        </div>
      </div>
      <div>
        <label className="mb-1 block text-sm font-medium text-[var(--lp-text)]">Delivery address</label>
        <textarea
          rows={3}
          value={customerAddress}
          onChange={(e) => setCustomerAddress(e.target.value)}
          className="w-full rounded-lg border border-[var(--lp-border)] bg-[var(--lp-surface-alt)] px-3 py-2 text-[var(--lp-text)] placeholder:text-[var(--lp-muted)]"
        />
      </div>
      <div>
        <label className="mb-1 block text-sm font-medium text-[var(--lp-text)]">Notes (optional)</label>
        <textarea
          rows={2}
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          className="w-full rounded-lg border border-[var(--lp-border)] bg-[var(--lp-surface-alt)] px-3 py-2 text-[var(--lp-text)] placeholder:text-[var(--lp-muted)]"
        />
      </div>
      </div>

      {deliveryZones.enabled ? (
        <div>
          <p className="mb-2 text-sm font-medium text-[var(--lp-text)]">Delivery area</p>
          <div className="grid gap-2 sm:grid-cols-2">
            {deliveryZones.options.map((zone) => (
              <label
                key={zone.key}
                className={`flex cursor-pointer items-center justify-between gap-2 rounded-lg border px-3 py-2.5 text-sm transition ${
                  deliveryZone === zone.key
                    ? "border-[var(--lp-primary)] bg-[var(--lp-primary-50)] text-[var(--lp-primary-900)]"
                    : "border-[var(--lp-border)] bg-[var(--lp-surface-alt)] text-[var(--lp-text)]"
                }`}
              >
                <span className="flex items-center gap-2">
                  <input
                    type="radio"
                    name="delivery-zone"
                    value={zone.key}
                    checked={deliveryZone === zone.key}
                    onChange={() => setDeliveryZone(zone.key)}
                    className="accent-[var(--lp-primary)]"
                  />
                  <span className="font-bengali">{zone.label}</span>
                </span>
                <span className="shrink-0 font-semibold tabular-nums">
                  {zone.charge.toLocaleString("en-BD")} ৳
                </span>
              </label>
            ))}
          </div>
        </div>
      ) : null}

      <div className="rounded-xl border border-[var(--lp-border)] bg-[var(--lp-surface-alt)] p-4 text-sm text-[var(--lp-text)]">
        <div className="flex justify-between">
          <span>Subtotal</span>
          <span>{subtotal.toLocaleString("en-BD")} ৳</span>
        </div>
        <div className="flex justify-between">
          <span>Delivery</span>
          <span>{delivery.toLocaleString("en-BD")} ৳</span>
        </div>
        <div className="mt-2 flex justify-between border-t border-[var(--lp-border)] pt-2 font-bold text-[var(--lp-primary)]">
          <span>Total</span>
          <span>{total.toLocaleString("en-BD")} ৳</span>
        </div>
      </div>

      {preview ? (
        <p className="rounded-lg border border-[var(--lp-border)] bg-[var(--lp-surface)] px-3 py-2 text-center text-sm text-[var(--lp-muted)]">
          Preview — checkout disabled until you save and view the live page.
        </p>
      ) : null}

      <button
        type="button"
        disabled={!ctaInert && loading}
        aria-disabled={ctaInert || loading}
        tabIndex={ctaInert ? -1 : undefined}
        onClick={() => void placeOrder()}
        className={
          preview
            ? "w-full cursor-default rounded-xl border border-neutral-300 bg-neutral-200 py-3 font-bold tracking-tight text-neutral-700 shadow-sm pointer-events-none"
            : `w-full ${checkoutPrimaryCtaCoreClassName} disabled:translate-y-0 disabled:opacity-50 disabled:shadow-lg disabled:hover:brightness-100 disabled:hover:saturate-100`
        }
      >
        {loading ? "Placing…" : "Place order"}
      </button>
    </div>
  );
}
