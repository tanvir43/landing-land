"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import toast from "react-hot-toast";
import type { LandingProduct, LandingSettings } from "@/components/landing/types";
import type { LandingBlock, LandingThemeLocale } from "@/lib/landing-blocks";
import { checkoutPrimaryCtaCoreClassName } from "@/lib/cta-button-style";
import { trackCheckoutFromProduct, trackPurchaseSingleProduct } from "@/lib/tracking";
import { postMetaConversionFromBrowser } from "@/lib/meta-capi/post-conversion-from-browser";
import { purchasePayloadSingleProduct } from "@/lib/meta-pixel/product-payload";
import { submitAbandonedCheckoutLead } from "@/lib/submit-abandoned-checkout-lead";
import {
  checkoutFieldInputClassName,
  checkoutPhoneDigitCount,
  isValidBdMobilePhone,
} from "@/lib/checkout-form";
import { OrderSummaryLive } from "@/components/landing/OrderSummaryLive";
import { UpsellPanel, type UpsellOffer, type UpsellSelection } from "@/components/landing/UpsellPanel";
import { EditableText } from "@/components/landing-builder/edit/EditableText";
import { EditableMediaSlot } from "@/components/landing-builder/edit/EditableMediaSlot";
import { EditableProductText } from "@/components/landing-builder/edit/EditableProductText";
import { useEditController } from "@/components/landing-builder/edit/EditController";
import {
  AddItemButton,
  RemoveItemButton,
} from "@/components/landing-builder/edit/EditableItemControls";
import { mergeCheckoutProductThumbnail } from "@/lib/checkout-product-display";
import {
  computeLiveOrderTotals,
  mainProductUnitPrice,
} from "@/lib/upsell-pricing";
import { resolveDeliveryZones, type DeliveryZoneKey } from "@/lib/delivery-zones";
import { EbcSectionShell } from "./EbcSectionShell";
import {
  ebcDefaultCheckoutTrustChips,
  ebcLeadingVar,
  ebcResolveStringList,
} from "./ebc-utils";

type CheckoutBlock = Extract<LandingBlock, { type: "checkout" }>;

export type EbcCheckoutBandProps = {
  block: CheckoutBlock;
  product: LandingProduct;
  settings: LandingSettings;
  landingPageId: string;
  locale: LandingThemeLocale;
  toneIndex: number;
  preview?: boolean;
};

function formLabels(locale: LandingThemeLocale) {
  if (locale === "bn") {
    return {
      name: "আপনার নাম",
      phone: "মোবাইল নম্বর",
      address: "ডেলিভারি ঠিকানা",
      deliveryArea: "ডেলিভারি এলাকা",
      quantity: "পরিমাণ",
      placeOrder: "অর্ডার কনফার্ম করুন",
      placing: "অর্ডার হচ্ছে…",
      previewNote: "প্রিভিউ — লাইভ পেজে গিয়ে অর্ডার করুন।",
      orderNumber: "আপনার অর্ডার নম্বর",
      orderThanks: "শীঘ্রই আমরা যোগাযোগ করব।",
      fillRequired: "নাম, ফোন ও ঠিকানা পূরণ করুন",
      invalidPhone: "সঠিক বাংলাদেশি মোবাইল নম্বর দিন (01XXXXXXXXX)",
    };
  }
  return {
    name: "Full name",
    phone: "Mobile number",
    address: "Delivery address",
    deliveryArea: "Delivery area",
    quantity: "Quantity",
    placeOrder: "Place order",
    placing: "Placing…",
    previewNote: "Preview — open the live page to place an order.",
    orderNumber: "Your order number",
    orderThanks: "We will contact you shortly.",
    fillRequired: "Please fill name, phone, and address",
    invalidPhone: "Enter a valid Bangladesh mobile number (01XXXXXXXXX)",
  };
}

/**
 * Educational commerce checkout terminal: COD fields, upsell panel, live summary, submit.
 */
export function EbcCheckoutBand({
  block,
  product,
  settings,
  landingPageId,
  locale,
  toneIndex,
  preview = false,
}: EbcCheckoutBandProps) {
  const labels = formLabels(locale);
  const leading = ebcLeadingVar(locale);
  const editing = Boolean(useEditController());
  const defaultVariant = product.variants[0]?.label ?? null;
  const displayProduct = useMemo(
    () => mergeCheckoutProductThumbnail(product, block.productImageUrl),
    [product, block.productImageUrl],
  );
  const productName =
    locale === "bn" ? displayProduct.name : displayProduct.nameEn || displayProduct.name;
  const productNamePath = locale === "bn" ? "name" : "nameEn";
  const trustDefaults = ebcDefaultCheckoutTrustChips(locale);
  const trustChips = ebcResolveStringList(block.trustChips, trustDefaults, editing);
  const headingDefault = locale === "bn" ? "অর্ডার কনফার্ম করুন" : "Place your order";
  const ribbonDefault =
    locale === "bn" ? "নিরাপদ চেকআউট · ক্যাশ অন ডেলিভারি" : "Secure checkout · Cash on delivery";
  const previewNoteDefault = labels.previewNote;
  const submitDefault = labels.placeOrder;

  const [variantLabel] = useState<string | null>(defaultVariant);
  const [quantity, setQuantity] = useState(1);
  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [customerAddress, setCustomerAddress] = useState("");
  const deliveryZones = useMemo(() => resolveDeliveryZones(settings), [settings]);
  const [deliveryZone, setDeliveryZone] = useState<DeliveryZoneKey>("inside");
  const delivery = deliveryZones.enabled
    ? deliveryZones.options.find((o) => o.key === deliveryZone)?.charge ??
      deliveryZones.fallbackCharge
    : deliveryZones.fallbackCharge;
  const [upsellSelections, setUpsellSelections] = useState<UpsellSelection[]>([]);
  const [upsellOffers, setUpsellOffers] = useState<UpsellOffer[]>([]);
  const [loading, setLoading] = useState(false);
  const [orderNumber, setOrderNumber] = useState<string | null>(null);

  const previewRef = useRef(preview);
  previewRef.current = preview;
  const orderSucceededRef = useRef(false);
  const abandonSentRef = useRef(false);
  const initiateCheckoutTrackedRef = useRef(false);
  const formRef = useRef({
    customerName,
    customerPhone,
    customerAddress,
    variantLabel,
    quantity,
    upsellSelections,
  });
  formRef.current = {
    customerName,
    customerPhone,
    customerAddress,
    variantLabel,
    quantity,
    upsellSelections,
  };

  useEffect(() => {
    let cancelled = false;
    void (async () => {
      try {
        const res = await fetch(`/api/public/upsells/${encodeURIComponent(product.id)}`, {
          cache: "no-store",
        });
        if (!res.ok) {
          if (!cancelled) setUpsellOffers([]);
          return;
        }
        const data = (await res.json()) as UpsellOffer[];
        if (!cancelled) setUpsellOffers(Array.isArray(data) ? data : []);
      } catch {
        if (!cancelled) setUpsellOffers([]);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [product.id]);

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
      items: [
        {
          productName: product.name,
          variantName: f.variantLabel,
          quantity: f.quantity,
        },
        ...f.upsellSelections.map((s) => {
          const offer = upsellOffers.find((o) => o.id === s.ruleId);
          return {
            productName: offer?.product.name ?? "Upsell",
            variantName: null,
            quantity: s.quantity,
          };
        }),
      ],
    });
  }, [landingPageId, product.name, upsellOffers]);

  useEffect(() => {
    const onPageHide = () => flushAbandonedCheckoutLead();
    window.addEventListener("pagehide", onPageHide);
    return () => {
      window.removeEventListener("pagehide", onPageHide);
      flushAbandonedCheckoutLead();
    };
  }, [flushAbandonedCheckoutLead]);

  const checkoutSubtotal = useMemo(
    () =>
      computeLiveOrderTotals({
        product,
        mainQuantity: quantity,
        variantLabel,
        upsellOffers,
        upsellSelections,
        deliveryCharge: settings.deliveryChargeDefault,
        locale,
      }).subtotal,
    [
      product,
      quantity,
      variantLabel,
      upsellOffers,
      upsellSelections,
      settings.deliveryChargeDefault,
      locale,
    ],
  );

  const onPhoneFocus = useCallback(() => {
    if (previewRef.current) return;
    if (initiateCheckoutTrackedRef.current) return;
    initiateCheckoutTrackedRef.current = true;
    trackCheckoutFromProduct(product, checkoutSubtotal, quantity);
  }, [product, checkoutSubtotal, quantity]);

  async function placeOrder() {
    if (preview) {
      toast(labels.previewNote);
      return;
    }
    if (!customerName.trim() || !customerPhone.trim() || !customerAddress.trim()) {
      toast.error(labels.fillRequired);
      return;
    }
    if (!isValidBdMobilePhone(customerPhone)) {
      toast.error(labels.invalidPhone);
      return;
    }

    setLoading(true);
    try {
      const items: Array<{
        productId: string;
        variantLabel?: string | null;
        quantity: number;
        itemType: "main" | "upsell";
        upsellRuleId?: string;
      }> = [
        {
          productId: product.id,
          variantLabel,
          quantity,
          itemType: "main",
        },
        ...upsellSelections.map((s) => ({
          productId: s.productId,
          quantity: s.quantity,
          itemType: "upsell" as const,
          upsellRuleId: s.ruleId,
        })),
      ];

      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerName: customerName.trim(),
          customerPhone: customerPhone.trim(),
          customerAddress: customerAddress.trim(),
          paymentMethod: "cod",
          landingPageId,
          ...(deliveryZones.enabled ? { deliveryZone } : {}),
          items,
        }),
      });
      const data = (await res.json()) as { orderNumber?: string; error?: string };
      if (!res.ok) throw new Error(data.error || "Order failed");

      orderSucceededRef.current = true;
      setOrderNumber(data.orderNumber ?? null);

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
      toast.success(locale === "bn" ? "অর্ডার সম্পন্ন!" : "Order placed!");
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Order failed");
    } finally {
      setLoading(false);
    }
  }

  const heading = block.heading?.trim() || headingDefault;
  const unitPrice = mainProductUnitPrice(displayProduct, variantLabel);
  const ctaInert = Boolean(preview);

  if (orderNumber) {
    return (
      <EbcSectionShell toneIndex={toneIndex}>
        <div className="mx-auto w-full max-w-lg px-4 sm:px-6">
          <div className="rounded-2xl border border-[var(--lp-primary-300)] bg-[var(--lp-primary-50)] p-6 text-center text-[var(--lp-primary-900)]">
            <p className="text-[var(--lp-primary-800)] opacity-90">{labels.orderNumber}</p>
            <p className="mt-2 font-mono text-2xl font-bold text-[var(--lp-primary)]">{orderNumber}</p>
            <p className="mt-2 text-sm text-[var(--lp-primary-800)] opacity-90">{labels.orderThanks}</p>
          </div>
        </div>
      </EbcSectionShell>
    );
  }

  return (
    <EbcSectionShell toneIndex={toneIndex}>
      <div
        className="mx-auto w-full max-w-lg px-4 sm:px-6"
        style={{ lineHeight: leading }}
        data-maslama-vc="ebc-checkout-band"
      >
        {block.subheading?.trim() || editing ? (
          <EditableText
            as="p"
            blockId={block.id}
            path="subheading"
            value={block.subheading}
            hideWhenEmpty={!editing}
            placeholder={locale === "bn" ? "সীমিত স্টক" : "Limited stock"}
            ariaLabel="Checkout badge"
            className="text-center text-xs font-semibold uppercase tracking-[0.14em] text-[var(--lp-primary)]"
          />
        ) : null}
        <EditableText
          as="h2"
          blockId={block.id}
          path="heading"
          value={heading}
          placeholder={headingDefault}
          ariaLabel="Checkout heading"
          className={`text-center text-xl font-semibold text-[var(--lp-text)] sm:text-2xl ${block.subheading?.trim() || editing ? "mt-2" : ""}`}
        />

        {trustChips.length > 0 || editing ? (
          <ul className="mt-4 flex flex-wrap justify-center gap-2">
            {trustChips.map(({ value, pathIndex }) => (
              <li
                key={pathIndex}
                className="relative mr-1 rounded-full border border-[var(--lp-border)] bg-[var(--lp-surface-alt)] px-3 py-1 text-[11px] font-semibold text-[var(--lp-muted)]"
              >
                <RemoveItemButton
                  blockId={block.id}
                  arrayPath="trustChips"
                  index={pathIndex}
                  variant="chip"
                />
                <EditableText
                  as="span"
                  blockId={block.id}
                  path={`trustChips.${pathIndex}`}
                  value={value}
                  placeholder="Reassurance"
                  ariaLabel={`Checkout reassurance ${pathIndex + 1}`}
                  removable={false}
                />
              </li>
            ))}
          </ul>
        ) : null}
        {editing ? (
          <div className="mt-3 flex justify-center">
            <AddItemButton
              blockId={block.id}
              arrayPath="trustChips"
              item="Reassurance"
              label="Add reassurance"
            />
          </div>
        ) : null}

        <div className="mt-6 space-y-6 text-[var(--lp-text)]">
          <div className="overflow-hidden rounded-xl border border-[var(--lp-border)] bg-[var(--lp-surface)]">
            <div className="border-b border-[var(--lp-border)] bg-[color-mix(in_srgb,var(--lp-primary)_6%,var(--lp-surface-alt))] px-4 py-2.5 text-center">
              <EditableText
                as="p"
                blockId={block.id}
                path="ribbonHeading"
                value={block.ribbonHeading?.trim() || ribbonDefault}
                placeholder={ribbonDefault}
                ariaLabel="Checkout ribbon"
                className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[var(--lp-text)]"
              />
            </div>
            <div className="p-4">
            <div className="flex gap-4">
              <EditableMediaSlot
                blockId={block.id}
                slot="checkout.productThumb"
                label="Checkout product image"
                src={displayProduct.images[0] ?? null}
                alt=""
                className="h-20 w-16 shrink-0"
                urlPath="productImageUrl"
                imageIdPath="productImageTenantImageId"
                currentImageId={block.productImageTenantImageId}
              />
              <div className="min-w-0 flex-1">
                <EditableProductText
                  as="p"
                  path={productNamePath}
                  value={productName}
                  placeholder="Product name"
                  ariaLabel="Checkout product name"
                  className="text-pretty font-bengali text-base font-semibold leading-relaxed text-[var(--lp-text)]"
                />
                <p className="mt-1 text-sm font-semibold tabular-nums text-[var(--lp-primary)]">
                  {unitPrice.toLocaleString("en-BD")} ৳
                </p>
                <div className="mt-3 flex items-center gap-2">
                  <span className="text-sm font-medium text-[var(--lp-muted)]">{labels.quantity}</span>
                  <button
                    type="button"
                    className="flex h-8 w-8 items-center justify-center rounded border border-[var(--lp-border)] bg-[var(--lp-surface-alt)] text-[var(--lp-text)] hover:bg-[var(--lp-surface)]"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    aria-label={locale === "bn" ? "পরিমাণ কমান" : "Decrease quantity"}
                  >
                    −
                  </button>
                  <span className="min-w-[1.5rem] text-center text-sm font-semibold tabular-nums">
                    {quantity}
                  </span>
                  <button
                    type="button"
                    className="flex h-8 w-8 items-center justify-center rounded border border-[var(--lp-border)] bg-[var(--lp-surface-alt)] text-[var(--lp-text)] hover:bg-[var(--lp-surface)]"
                    onClick={() => setQuantity((q) => Math.min(999, q + 1))}
                    aria-label={locale === "bn" ? "পরিমাণ বাড়ান" : "Increase quantity"}
                  >
                    +
                  </button>
                </div>
              </div>
            </div>
            </div>
          </div>

          <div className="space-y-4">
            <div>
              <label className="mb-1 block text-sm font-medium text-[var(--lp-text)]">
                {labels.name}
              </label>
              <input
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                className={checkoutFieldInputClassName}
                autoComplete="name"
              />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-[var(--lp-text)]">
                {labels.phone}
              </label>
              <input
                value={customerPhone}
                onChange={(e) => setCustomerPhone(e.target.value)}
                onFocus={onPhoneFocus}
                className={checkoutFieldInputClassName}
                inputMode="tel"
                autoComplete="tel"
              />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-[var(--lp-text)]">
                {labels.address}
              </label>
              <textarea
                rows={3}
                value={customerAddress}
                onChange={(e) => setCustomerAddress(e.target.value)}
                className={checkoutFieldInputClassName}
                autoComplete="street-address"
              />
            </div>
            {deliveryZones.enabled ? (
              <div>
                <label className="mb-1 block text-sm font-medium text-[var(--lp-text)]">
                  {labels.deliveryArea}
                </label>
                <div className="grid gap-2 sm:grid-cols-2">
                  {deliveryZones.options.map((zone) => (
                    <label
                      key={zone.key}
                      className={`flex cursor-pointer items-center justify-between gap-2 rounded-xl border px-3 py-2.5 text-sm transition ${
                        deliveryZone === zone.key
                          ? "border-[var(--lp-primary)] bg-[var(--lp-primary-50)] text-[var(--lp-primary-900)]"
                          : "border-[var(--lp-border)] bg-[var(--lp-surface)] text-[var(--lp-text)]"
                      }`}
                    >
                      <span className="flex items-center gap-2">
                        <input
                          type="radio"
                          name="ebc-delivery-zone"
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
          </div>

          <UpsellPanel
            mainProductId={product.id}
            locale={locale}
            value={upsellSelections}
            onChange={setUpsellSelections}
            initialOffers={upsellOffers}
          />

          <OrderSummaryLive
            product={displayProduct}
            mainQuantity={quantity}
            variantLabel={variantLabel}
            upsellOffers={upsellOffers}
            upsellSelections={upsellSelections}
            settings={settings}
            deliveryChargeOverride={deliveryZones.enabled ? delivery : null}
            locale={locale}
          />

          {preview ? (
            <EditableText
              as="p"
              blockId={block.id}
              path="footerNote"
              value={block.footerNote?.trim() || previewNoteDefault}
              placeholder={previewNoteDefault}
              ariaLabel="Checkout preview note"
              className="rounded-lg border border-[var(--lp-border)] bg-[var(--lp-surface)] px-3 py-2 text-center text-sm text-[var(--lp-muted)]"
            />
          ) : block.footerNote?.trim() ? (
            <EditableText
              as="p"
              blockId={block.id}
              path="footerNote"
              value={block.footerNote}
              hideWhenEmpty
              multiline
              placeholder="Footer note"
              ariaLabel="Checkout footer note"
              className="text-center text-sm text-[var(--lp-muted)]"
            />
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
            {loading ? (
              labels.placing
            ) : (
              <EditableText
                as="span"
                blockId={block.id}
                path="ctaLabel"
                value={block.ctaLabel?.trim() || submitDefault}
                placeholder={submitDefault}
                ariaLabel="Checkout submit button"
                removable={false}
              />
            )}
          </button>
        </div>
      </div>
    </EbcSectionShell>
  );
}
