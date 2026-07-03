"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import toast from "react-hot-toast";
import { checkoutPrimaryCtaCoreClassName } from "@/lib/cta-button-style";
import { trackCheckoutFromCart, trackPurchaseFromCart } from "@/lib/tracking";
import { postMetaConversionFromBrowser } from "@/lib/meta-capi/post-conversion-from-browser";
import { purchasePayloadFromCart } from "@/lib/meta-pixel/product-payload";
import { submitAbandonedCheckoutLead } from "@/lib/submit-abandoned-checkout-lead";
import { resolveDeliveryZones, type DeliveryZoneKey } from "@/lib/delivery-zones";
import type { CartLine, LandingProduct, LandingSettings } from "./types";

function digitCount(s: string): number {
  return (s.match(/\d/g) ?? []).length;
}

function unitPrice(p: LandingProduct, variantLabel: string | null): number {
  if (variantLabel) {
    const v = p.variants.find((x) => x.label === variantLabel);
    if (v) return v.price;
  }
  if (p.discountPrice != null && p.discountPrice > 0) return p.discountPrice;
  return p.price;
}

export function CheckoutDrawer({
  open,
  onClose,
  cart,
  setCart,
  products,
  settings,
  landingPageId,
}: {
  open: boolean;
  onClose: () => void;
  cart: CartLine[];
  setCart: React.Dispatch<React.SetStateAction<CartLine[]>>;
  products: LandingProduct[];
  settings: LandingSettings;
  /** When set (e.g. campaign landing), sent with order for attribution */
  landingPageId?: string;
}) {
  const [step, setStep] = useState<"cart" | "details" | "done">("cart");
  const [orderNumber, setOrderNumber] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [customerAddress, setCustomerAddress] = useState("");
  const [notes, setNotes] = useState("");
  const deliveryZones = useMemo(() => resolveDeliveryZones(settings), [settings]);
  const [deliveryZone, setDeliveryZone] = useState<DeliveryZoneKey>("inside");

  const openRef = useRef(open);
  openRef.current = open;

  const orderSucceededRef = useRef(false);
  const detailsSnapshotRef = useRef<{
    name: string;
    phone: string;
    address: string;
    notes: string;
    items: { productName: string; variantName: string | null; quantity: number }[];
  } | null>(null);
  const abandonSentForOpenCycleRef = useRef(false);
  const initiateCheckoutEmittedRef = useRef(false);

  useEffect(() => {
    if (open && step === "details") {
      detailsSnapshotRef.current = {
        name: customerName,
        phone: customerPhone,
        address: customerAddress,
        notes,
        items: cart.map((c) => ({
          productName: c.product.name,
          variantName: c.variantLabel,
          quantity: c.quantity,
        })),
      };
    }
  }, [open, step, customerName, customerPhone, customerAddress, notes, cart]);

  const flushAbandonedCheckoutLead = useCallback(() => {
    if (abandonSentForOpenCycleRef.current) return;
    if (orderSucceededRef.current) return;
    const lpId = landingPageId?.trim();
    if (!lpId) return;
    const snap = detailsSnapshotRef.current;
    if (!snap) return;
    const phone = snap.phone.trim();
    if (digitCount(phone) < 6) return;
    abandonSentForOpenCycleRef.current = true;
    submitAbandonedCheckoutLead({
      landingPageId: lpId,
      phone,
      name: snap.name.trim() || undefined,
      address: snap.address.trim() || undefined,
      notes: snap.notes.trim() || undefined,
      items: snap.items.length > 0 ? snap.items : undefined,
    });
  }, [landingPageId]);

  useEffect(() => {
    if (open) {
      abandonSentForOpenCycleRef.current = false;
      orderSucceededRef.current = false;
      if (!initiateCheckoutEmittedRef.current && cart.length > 0) {
        initiateCheckoutEmittedRef.current = true;
        trackCheckoutFromCart(cart, 0);
      }
      return;
    }
    initiateCheckoutEmittedRef.current = false;
    flushAbandonedCheckoutLead();
    setStep("cart");
    setOrderNumber(null);
    setCustomerName("");
    setCustomerPhone("");
    setCustomerAddress("");
    setNotes("");
  }, [open, flushAbandonedCheckoutLead, cart]);

  useEffect(() => {
    return () => {
      if (openRef.current) flushAbandonedCheckoutLead();
    };
  }, [flushAbandonedCheckoutLead]);

  const subtotal = useMemo(
    () =>
      cart.reduce(
        (sum, line) => sum + unitPrice(line.product, line.variantLabel) * line.quantity,
        0,
      ),
    [cart],
  );
  const delivery = deliveryZones.enabled
    ? deliveryZones.options.find((o) => o.key === deliveryZone)?.charge ??
      deliveryZones.fallbackCharge
    : deliveryZones.fallbackCharge;
  const total = subtotal + delivery;

  function resetAndClose() {
    setStep("cart");
    setOrderNumber(null);
    setCustomerName("");
    setCustomerPhone("");
    setCustomerAddress("");
    setNotes("");
    onClose();
  }

  async function placeOrder() {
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
          ...(deliveryZones.enabled ? { deliveryZone } : {}),
          ...(landingPageId ? { landingPageId } : {}),
          items: cart.map((c) => ({
            productId: c.productId,
            variantLabel: c.variantLabel,
            quantity: c.quantity,
          })),
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Order failed");
      orderSucceededRef.current = true;
      setOrderNumber(data.orderNumber);
      setStep("done");
      const cartSnapshot = cart.map((c) => ({ ...c }));
      setCart([]);
      const purchaseBase = purchasePayloadFromCart(
        cartSnapshot,
        delivery,
        typeof data.orderNumber === "string" ? data.orderNumber : undefined,
      );
      const metaEventId = crypto.randomUUID();
      trackPurchaseFromCart(
        cartSnapshot,
        delivery,
        typeof data.orderNumber === "string" ? data.orderNumber : undefined,
        metaEventId,
      );
      const lpId = landingPageId?.trim();
      if (lpId) {
        void postMetaConversionFromBrowser({
          landingPageId: lpId,
          eventName: "Purchase",
          eventId: metaEventId,
          phone: customerPhone.trim(),
          value: purchaseBase.value,
          currency: purchaseBase.currency,
          contentIds: purchaseBase.content_ids,
          numItems: purchaseBase.num_items,
        });
      }
      toast.success("Order placed!");
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Order failed");
    } finally {
      setLoading(false);
    }
  }

  if (!open) return null;

  const waDigits = settings.whatsappNumber.replace(/\D/g, "");
  const waLink =
    orderNumber && waDigits
      ? `https://wa.me/${waDigits}?text=${encodeURIComponent(
          `Hello Maslama, I placed order ${orderNumber}. Please confirm.`,
        )}`
      : "";

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/40 p-0 sm:p-4">
      <div
        className="flex h-full w-full max-w-md flex-col bg-white shadow-2xl sm:h-[min(100vh-2rem,720px)] sm:rounded-2xl sm:shadow-xl"
        role="dialog"
        aria-modal="true"
      >
        <div className="flex items-center justify-between border-b border-neutral-100 px-4 py-3">
          <h2 className="text-lg font-bold text-neutral-900">
            {step === "done" ? "Thank you!" : "Checkout"}
          </h2>
          <button
            type="button"
            onClick={resetAndClose}
            className="rounded-lg p-2 text-neutral-500 hover:bg-neutral-100"
            aria-label="Close"
          >
            ×
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-4 py-4">
          {step === "cart" && (
            <div className="space-y-4">
              {cart.length === 0 ? (
                <p className="text-neutral-500">Your cart is empty.</p>
              ) : (
                cart.map((line, idx) => (
                  <div
                    key={`${line.productId}-${line.variantLabel}-${idx}`}
                    className="flex gap-3 rounded-xl border border-neutral-100 p-3"
                  >
                    <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-lg bg-neutral-100">
                      {line.product.images[0] ? (
                        <Image
                          src={line.product.images[0]}
                          alt=""
                          fill
                          className="object-cover"
                          sizes="64px"
                        />
                      ) : null}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="font-medium text-neutral-900">{line.product.name}</p>
                      {line.variantLabel ? (
                        <p className="text-xs text-neutral-500">{line.variantLabel}</p>
                      ) : null}
                      {line.product.variants.length > 0 ? (
                        <select
                          className="mt-1 w-full max-w-[200px] rounded border border-neutral-200 px-2 py-1 text-xs"
                          value={line.variantLabel ?? ""}
                          onChange={(e) => {
                            const v = e.target.value || null;
                            setCart((prev) =>
                              prev.map((l, i) =>
                                i === idx ? { ...l, variantLabel: v } : l,
                              ),
                            );
                          }}
                        >
                          {line.product.variants.map((v) => (
                            <option key={v.label} value={v.label}>
                              {v.label} — {v.price} ৳
                            </option>
                          ))}
                        </select>
                      ) : null}
                      <div className="mt-2 flex items-center gap-2">
                        <button
                          type="button"
                          className="rounded border px-2 text-sm"
                          onClick={() =>
                            setCart((prev) =>
                              prev.map((l, i) =>
                                i === idx
                                  ? { ...l, quantity: Math.max(1, l.quantity - 1) }
                                  : l,
                              ),
                            )
                          }
                        >
                          −
                        </button>
                        <span className="text-sm font-medium">{line.quantity}</span>
                        <button
                          type="button"
                          className="rounded border px-2 text-sm"
                          onClick={() =>
                            setCart((prev) =>
                              prev.map((l, i) =>
                                i === idx ? { ...l, quantity: l.quantity + 1 } : l,
                              ),
                            )
                          }
                        >
                          +
                        </button>
                        <button
                          type="button"
                          className="ml-auto text-sm text-red-600 hover:underline"
                          onClick={() => setCart((prev) => prev.filter((_, i) => i !== idx))}
                        >
                          Remove
                        </button>
                      </div>
                    </div>
                    <div className="text-right text-sm font-semibold text-emerald-800">
                      {(unitPrice(line.product, line.variantLabel) * line.quantity).toLocaleString(
                        "en-BD",
                      )}{" "}
                      ৳
                    </div>
                  </div>
                ))
              )}

              {products.length > 0 && (
                <div className="rounded-xl border border-dashed border-emerald-200 bg-emerald-50/50 p-3">
                  <p className="mb-2 text-sm font-medium text-emerald-900">Add another product</p>
                  <select
                    className="w-full rounded-lg border border-emerald-200 px-2 py-2 text-sm"
                    defaultValue=""
                    onChange={(e) => {
                      const id = e.target.value;
                      e.target.value = "";
                      if (!id) return;
                      const p = products.find((x) => x.id === id);
                      if (!p) return;
                      const defaultVariant = p.variants[0]?.label ?? null;
                      setCart((prev) => [
                        ...prev,
                        {
                          productId: p.id,
                          variantLabel: defaultVariant,
                          quantity: 1,
                          product: p,
                        },
                      ]);
                    }}
                  >
                    <option value="">Select product…</option>
                    {products.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {cart.length > 0 && (
                <div className="space-y-1 rounded-xl bg-neutral-50 p-3 text-sm">
                  <div className="flex justify-between">
                    <span>Subtotal</span>
                    <span>{subtotal.toLocaleString("en-BD")} ৳</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Delivery</span>
                    <span>{delivery.toLocaleString("en-BD")} ৳</span>
                  </div>
                  <div className="flex justify-between border-t border-neutral-200 pt-2 font-bold text-emerald-900">
                    <span>Total</span>
                    <span>{total.toLocaleString("en-BD")} ৳</span>
                  </div>
                </div>
              )}
            </div>
          )}

          {step === "details" && (
            <div className="space-y-4">
              <div>
                <label className="mb-1 block text-sm font-medium">Full name</label>
                <input
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  className="w-full rounded-lg border border-neutral-300 px-3 py-2"
                />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium">Phone</label>
                <input
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                  className="w-full rounded-lg border border-neutral-300 px-3 py-2"
                />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium">Full address</label>
                <textarea
                  rows={3}
                  value={customerAddress}
                  onChange={(e) => setCustomerAddress(e.target.value)}
                  className="w-full rounded-lg border border-neutral-300 px-3 py-2"
                />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium">Notes (optional)</label>
                <textarea
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="w-full rounded-lg border border-neutral-300 px-3 py-2"
                />
              </div>
              {deliveryZones.enabled ? (
                <div>
                  <p className="mb-2 text-sm font-medium">Delivery area</p>
                  <div className="space-y-2">
                    {deliveryZones.options.map((zone) => (
                      <label
                        key={zone.key}
                        className={`flex cursor-pointer items-center justify-between gap-2 rounded-lg border px-3 py-2.5 text-sm ${
                          deliveryZone === zone.key
                            ? "border-emerald-500 bg-emerald-50 text-emerald-900"
                            : "border-neutral-300 text-neutral-800"
                        }`}
                      >
                        <span className="flex items-center gap-2">
                          <input
                            type="radio"
                            name="drawer-delivery-zone"
                            value={zone.key}
                            checked={deliveryZone === zone.key}
                            onChange={() => setDeliveryZone(zone.key)}
                            className="accent-emerald-700"
                          />
                          <span>{zone.label}</span>
                        </span>
                        <span className="shrink-0 font-semibold tabular-nums">
                          {zone.charge.toLocaleString("en-BD")} ৳
                        </span>
                      </label>
                    ))}
                  </div>
                </div>
              ) : null}
              <div>
                <p className="mb-2 text-sm font-medium">Payment</p>
                <label className="flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50/50 p-3">
                  <input type="radio" checked readOnly className="accent-emerald-700" />
                  <span className="text-sm font-medium text-emerald-900">Cash on delivery</span>
                </label>
                <p className="mt-2 text-xs text-neutral-500">
                  bKash, Nagad, and card payment can be enabled later from the admin backend.
                </p>
              </div>
            </div>
          )}

          {step === "done" && orderNumber && (
            <div className="space-y-4 text-center">
              <p className="text-neutral-600">Your order number is</p>
              <p className="font-mono text-2xl font-bold text-emerald-800">{orderNumber}</p>
              <p className="text-sm text-neutral-600">
                We will contact you shortly to confirm delivery.
              </p>
              {waLink ? (
                <a
                  href={waLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-block rounded-lg bg-emerald-600 px-4 py-3 font-semibold text-white hover:bg-emerald-700"
                >
                  Message us on WhatsApp
                </a>
              ) : null}
            </div>
          )}
        </div>

        <div className="border-t border-neutral-100 p-4">
          {step === "cart" && (
            <button
              type="button"
              disabled={cart.length === 0}
              onClick={() => setStep("details")}
              className={`w-full ${checkoutPrimaryCtaCoreClassName} disabled:translate-y-0 disabled:opacity-50 disabled:shadow-lg disabled:hover:brightness-100 disabled:hover:saturate-100`}
            >
              Continue
            </button>
          )}
          {step === "details" && (
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setStep("cart")}
                className="flex-1 rounded-xl border border-neutral-300 py-3 font-medium text-neutral-800"
              >
                Back
              </button>
              <button
                type="button"
                disabled={loading}
                onClick={() => void placeOrder()}
                className={`flex-[2] ${checkoutPrimaryCtaCoreClassName} disabled:translate-y-0 disabled:opacity-60 disabled:shadow-lg disabled:hover:brightness-100 disabled:hover:saturate-100`}
              >
                {loading ? "Placing…" : "Place order"}
              </button>
            </div>
          )}
          {step === "done" && (
            <button
              type="button"
              onClick={resetAndClose}
              className={`w-full ${checkoutPrimaryCtaCoreClassName}`}
            >
              Close
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
