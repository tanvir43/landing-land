"use client";

import { useMemo } from "react";
import type { LandingProduct, LandingSettings } from "@/components/landing/types";
import type { LandingThemeLocale } from "@/lib/landing-blocks";
import {
  computeLiveOrderTotals,
  formatUpsellPrice,
  type UpsellOffer,
  type UpsellSelection,
} from "@/lib/upsell-pricing";

export type OrderSummaryLiveProps = {
  product: LandingProduct;
  mainQuantity: number;
  variantLabel?: string | null;
  upsellOffers: UpsellOffer[];
  upsellSelections: UpsellSelection[];
  settings: Pick<LandingSettings, "deliveryChargeDefault">;
  /** Overrides the delivery charge (e.g. selected delivery zone) when provided. */
  deliveryChargeOverride?: number | null;
  locale?: LandingThemeLocale;
  className?: string;
};

function summaryLabels(locale: LandingThemeLocale) {
  if (locale === "bn") {
    return { subtotal: "সাবটোটাল", delivery: "ডেলিভারি", grandTotal: "মোট" };
  }
  return { subtotal: "Subtotal", delivery: "Delivery", grandTotal: "Total" };
}

/**
 * Live order summary: main line, selected upsells, subtotal, delivery, grand total.
 * Recomputes synchronously on qty/selection change (well under 300ms).
 */
export function OrderSummaryLive({
  product,
  mainQuantity,
  variantLabel = null,
  upsellOffers,
  upsellSelections,
  settings,
  deliveryChargeOverride = null,
  locale = "bn",
  className = "",
}: OrderSummaryLiveProps) {
  const labels = summaryLabels(locale);

  const deliveryCharge =
    deliveryChargeOverride != null ? deliveryChargeOverride : settings.deliveryChargeDefault;

  const totals = useMemo(
    () =>
      computeLiveOrderTotals({
        product,
        mainQuantity,
        variantLabel,
        upsellOffers,
        upsellSelections,
        deliveryCharge,
        locale,
      }),
    [
      product,
      mainQuantity,
      variantLabel,
      upsellOffers,
      upsellSelections,
      deliveryCharge,
      locale,
    ],
  );

  return (
    <div
      className={`rounded-xl border border-[var(--lp-border)] bg-[var(--lp-surface-alt)] p-4 text-sm text-[var(--lp-text)] ${className}`.trim()}
      data-maslama-vc="order-summary"
      aria-live="polite"
      aria-atomic="false"
    >
      <div className="space-y-2">
        {totals.lines.map((line) => (
          <div
            key={line.key}
            className="flex items-start justify-between gap-3"
          >
            <span
              className={
                line.kind === "main"
                  ? "font-medium text-[var(--lp-text)]"
                  : "min-w-0 text-pretty font-bengali text-[var(--lp-muted)] [overflow-wrap:normal] [word-break:normal]"
              }
            >
              {line.label}
            </span>
            <span className="shrink-0 tabular-nums text-[var(--lp-text)]">
              {formatUpsellPrice(line.amount)}
            </span>
          </div>
        ))}
      </div>

      <div className="mt-3 space-y-2 border-t border-[var(--lp-border)] pt-3">
        <div className="flex justify-between gap-3">
          <span className="text-[var(--lp-muted)]">{labels.subtotal}</span>
          <span className="tabular-nums">{formatUpsellPrice(totals.subtotal)}</span>
        </div>
        <div className="flex justify-between gap-3">
          <span className="text-[var(--lp-muted)]">{labels.delivery}</span>
          <span className="tabular-nums">{formatUpsellPrice(totals.deliveryCharge)}</span>
        </div>
        <div className="flex justify-between gap-3 border-t border-[var(--lp-border)] pt-2 font-bold text-[var(--lp-primary)]">
          <span>{labels.grandTotal}</span>
          <span className="tabular-nums">{formatUpsellPrice(totals.grandTotal)}</span>
        </div>
      </div>
    </div>
  );
}
