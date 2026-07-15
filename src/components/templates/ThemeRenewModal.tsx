"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { CalendarClock, Loader2, Sparkles, X } from "lucide-react";

import { formatBdtPrice } from "@/lib/template-pricing";
import type { LandingTemplateProductPlan } from "@/lib/landing-templates/types";
import type { CatalogItem } from "@/components/templates/TemplateCatalog";
import type { ThemeBillingCopy } from "@/lib/template-billing-copy";
import { DEFAULT_THEME_BILLING_COPY } from "@/lib/template-billing-copy";
import {
  DEFAULT_THEME_PAYMENT_SETTINGS,
  defaultThemePaymentMethod,
  listEnabledThemePaymentMethods,
  type ThemePaymentMethod,
  type ThemePaymentSettings,
} from "@/lib/theme-payment-settings";
import { ThemeManualPaymentCheckout } from "@/components/templates/ThemeManualPaymentCheckout";

export function ThemeRenewModal({
  open,
  item,
  billingCopy = DEFAULT_THEME_BILLING_COPY,
  paymentSettings = DEFAULT_THEME_PAYMENT_SETTINGS,
  onClose,
  onRenewed,
}: {
  open: boolean;
  item: CatalogItem | null;
  billingCopy?: ThemeBillingCopy;
  paymentSettings?: ThemePaymentSettings;
  onClose: () => void;
  onRenewed?: () => void;
}) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<ThemePaymentMethod | null>(null);
  const [transactionId, setTransactionId] = useState("");

  useEffect(() => {
    if (!open) return;
    setPaymentMethod(defaultThemePaymentMethod(paymentSettings));
    setTransactionId("");
    setBusy(false);
  }, [open, paymentSettings, item?.id]);

  if (!open || !item) return null;

  const renewPlan: LandingTemplateProductPlan | null =
    item.entitlementPlan ?? item.plan;
  const displayPrice = item.price ?? 0;
  const paymentRequired =
    displayPrice > 0 && listEnabledThemePaymentMethods(paymentSettings).length > 0;

  const planLabel =
    renewPlan === "premium"
      ? "প্রিমিয়াম"
      : renewPlan === "standard"
        ? "স্ট্যান্ডার্ড"
        : renewPlan === "regular"
          ? "রেগুলার"
          : null;

  async function handleRenew() {
    if (busy || !item) return;
    if (paymentRequired) {
      if (!paymentMethod) {
        toast.error("পেমেন্ট মেথড বেছে নিন");
        return;
      }
      if (transactionId.trim().length < 4) {
        toast.error("ট্রানজেকশন আইডি দিন");
        return;
      }
    }

    setBusy(true);
    try {
      const res = await fetch(`/api/templates/${encodeURIComponent(item.id)}/purchase`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          confirmed: true,
          renew: true,
          productPlan: renewPlan,
          ...(paymentRequired
            ? { paymentMethod, transactionId: transactionId.trim() }
            : {}),
        }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) throw new Error(data.error || "Renew failed");
      toast.success(billingCopy.renewSuccessToast);
      onClose();
      onRenewed?.();
      router.refresh();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "রিনিউ ব্যর্থ হয়েছে");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-[120] flex items-end justify-center bg-neutral-900/50 p-0 sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label="থিম রিনিউ"
      onClick={() => {
        if (!busy) onClose();
      }}
    >
      <div
        className="flex max-h-[92vh] w-full max-w-lg flex-col overflow-hidden rounded-t-3xl bg-white shadow-2xl sm:max-w-2xl sm:rounded-3xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-neutral-100 px-5 py-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-red-600">
              {billingCopy.renewModalEyebrow}
            </p>
            <h2 className="text-lg font-bold text-neutral-900">{item.name}</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={busy}
            className="rounded-full p-2 text-neutral-500 hover:bg-neutral-100"
            aria-label="বন্ধ করুন"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="min-h-0 flex-1 space-y-5 overflow-y-auto p-5">
          <div className="rounded-2xl border border-red-100 bg-red-50/70 px-4 py-3 text-sm text-red-900">
            <p className="font-medium">{billingCopy.renewModalExpiredTitle}</p>
            <p className="mt-1 text-red-800/90">{billingCopy.renewModalExpiredBody}</p>
          </div>

          <div className="grid gap-5 sm:grid-cols-[1fr_1.1fr]">
            <div className="rounded-2xl border border-emerald-100 bg-gradient-to-b from-emerald-50/90 to-white p-5">
              {planLabel ? (
                <span className="inline-flex items-center gap-1 rounded-full bg-white px-2.5 py-0.5 text-xs font-semibold text-emerald-800 ring-1 ring-emerald-200">
                  <Sparkles className="h-3 w-3" />
                  {planLabel}
                </span>
              ) : null}
              <div className="mt-4 flex items-baseline gap-2">
                <span className="text-3xl font-extrabold text-neutral-900">
                  {displayPrice > 0 ? formatBdtPrice(displayPrice) : "ফ্রি"}
                </span>
                {displayPrice > 0 ? (
                  <span className="text-sm font-medium text-neutral-500">
                    /{billingCopy.subscriptionPeriodLabel}
                  </span>
                ) : null}
              </div>
              {item.compareAtPrice != null && item.compareAtPrice > displayPrice ? (
                <p className="mt-1 text-sm text-neutral-400 line-through">
                  {formatBdtPrice(item.compareAtPrice)}
                </p>
              ) : null}
              <ul className="mt-4 space-y-1.5 text-sm text-neutral-600">
                <li className="flex items-center gap-2">
                  <CalendarClock className="h-4 w-4 shrink-0 text-emerald-600" />
                  {billingCopy.renewModalAccessLine}
                </li>
                <li>• লাইভ প্রিভিউ ও ইনলাইন এডিটর</li>
                <li>• আগের কাস্টমাইজেশন সংরক্ষিত থাকবে</li>
              </ul>
            </div>

            {paymentRequired ? (
              <ThemeManualPaymentCheckout
                settings={paymentSettings}
                paymentMethod={paymentMethod}
                onPaymentMethodChange={setPaymentMethod}
                transactionId={transactionId}
                onTransactionIdChange={setTransactionId}
                confirmLabel={paymentSettings.confirmRenewCta}
                busy={busy}
                onConfirm={() => void handleRenew()}
              />
            ) : (
              <div className="flex flex-col justify-end">
                <button
                  type="button"
                  onClick={() => void handleRenew()}
                  disabled={busy}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 py-3.5 text-base font-bold text-white shadow-lg shadow-emerald-600/25 transition hover:brightness-105 disabled:opacity-60"
                >
                  {busy ? (
                    <>
                      <Loader2 className="h-5 w-5 animate-spin" />
                      {billingCopy.renewModalBusy}
                    </>
                  ) : (
                    billingCopy.renewModalCta
                  )}
                </button>
                <p className="mt-3 text-center text-xs text-neutral-500">
                  {billingCopy.renewStubNote}
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
