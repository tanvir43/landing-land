"use client";

import { useState } from "react";
import toast from "react-hot-toast";

import { TemplateCatalog, type CatalogItem } from "@/components/templates/TemplateCatalog";
import { ThemeRenewModal } from "@/components/templates/ThemeRenewModal";
import type { ThemeBillingCopy } from "@/lib/template-billing-copy";
import { DEFAULT_THEME_BILLING_COPY } from "@/lib/template-billing-copy";
import {
  DEFAULT_THEME_PAYMENT_SETTINGS,
  type ThemePaymentSettings,
} from "@/lib/theme-payment-settings";

export function YourThemesCatalog({
  items,
  billingCopy = DEFAULT_THEME_BILLING_COPY,
  paymentSettings = DEFAULT_THEME_PAYMENT_SETTINGS,
}: {
  items: CatalogItem[];
  billingCopy?: ThemeBillingCopy;
  paymentSettings?: ThemePaymentSettings;
}) {
  const [renewItem, setRenewItem] = useState<CatalogItem | null>(null);

  return (
    <>
      <TemplateCatalog
        items={items}
        billingCopy={billingCopy}
        onExpiredClick={(item) => setRenewItem(item)}
        onInactiveClick={() => {
          toast.error(
            "এই থিম প্ল্যাটফর্ম অ্যাডমিন দ্বারা নিষ্ক্রিয় করা হয়েছে। প্ল্যাটফর্মের সাথে যোগাযোগ করুন।",
          );
        }}
      />
      <ThemeRenewModal
        open={renewItem != null}
        item={renewItem}
        billingCopy={billingCopy}
        paymentSettings={paymentSettings}
        onClose={() => setRenewItem(null)}
      />
    </>
  );
}
