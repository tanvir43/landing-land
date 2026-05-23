"use client";

import type { Dispatch, SetStateAction } from "react";
import { Lock, ShieldCheck } from "lucide-react";
import type { LandingBlock, LandingThemeLocale } from "@/lib/landing-blocks";
import type { CartLine, LandingProduct, LandingSettings } from "@/components/landing/types";
import { CheckoutBlock } from "@/components/landing-builder/blocks/CheckoutBlock";
import { csfCheckoutBottomMobile, csfH2 } from "./csf-layout";

type CheckoutBlockT = Extract<LandingBlock, { type: "checkout" }>;

/**
 * High-trust checkout — psychologically calming, simplified, confidence-heavy.
 */
export function CsfSecureCheckout({
  block,
  product,
  settings,
  landingPageId,
  preview,
  cartOpen,
  setCartOpen,
  cart,
  setCart,
  locale = "en",
}: {
  block: CheckoutBlockT;
  product: LandingProduct;
  settings: LandingSettings;
  landingPageId: string;
  preview?: boolean;
  cartOpen: boolean;
  setCartOpen: Dispatch<SetStateAction<boolean>>;
  cart: CartLine[];
  setCart: Dispatch<SetStateAction<CartLine[]>>;
  locale?: LandingThemeLocale;
}) {
  const ribbon =
    block.ribbonHeading?.trim() ||
    (locale === "bn"
      ? "নিরাপদ অর্ডার · কার্ড সংরক্ষণ করি না · COD উপলব্ধ"
      : "Secure order · we never store card numbers · COD where available");

  const reassurances =
    locale === "bn"
      ? ["দ্রুত কনফার্মেশন", "গোপনীয়তা রক্ষা", "মানুষের সাপোর্ট"]
      : ["Fast confirmation", "Privacy protected", "Human support"];

  return (
    <div className={`mx-auto max-w-xl md:max-w-2xl ${csfCheckoutBottomMobile} md:pb-12`} data-maslama-vc="checkout">
      {block.heading ? (
        <h2 className={`${csfH2} text-center`}>{block.heading}</h2>
      ) : null}

      <ul className="mt-6 flex flex-wrap justify-center gap-3">
        {reassurances.map((label) => (
          <li
            key={label}
            className="inline-flex items-center gap-1.5 rounded-full border border-[var(--lp-border)]/80 bg-[var(--lp-surface-alt)]/60 px-3 py-1.5 text-[10px] font-medium uppercase tracking-[0.12em] text-[var(--lp-muted)]"
          >
            <ShieldCheck className="h-3 w-3 text-[var(--lp-accent)]" aria-hidden />
            {label}
          </li>
        ))}
      </ul>

      <div className="mt-8 overflow-hidden rounded-[var(--lp-radius-lg)] border-2 border-[var(--lp-border)] bg-[var(--lp-surface)] shadow-[0_24px_48px_-28px_rgba(0,0,0,0.2)]">
        <div className="flex items-center justify-center gap-2 border-b border-[var(--lp-border)]/70 bg-[var(--lp-highlight,var(--lp-surface-alt))]/80 px-4 py-3">
          <Lock className="h-4 w-4 shrink-0 text-[var(--lp-accent)]" aria-hidden />
          <p className="font-display text-[10px] font-medium uppercase tracking-[0.16em] text-[var(--lp-muted)] sm:text-[11px]">
            {ribbon}
          </p>
        </div>
        <div className="csf-checkout-inner bg-[var(--lp-bg)]/30 px-3 py-4 sm:px-5 [&_section]:max-w-none [&_section]:px-0 [&_section]:py-0">
          <CheckoutBlock
            block={block}
            product={product}
            settings={settings}
            landingPageId={landingPageId}
            preview={preview}
            cartOpen={cartOpen}
            setCartOpen={setCartOpen}
            cart={cart}
            setCart={setCart}
            compactProductSummary
          />
        </div>
      </div>
    </div>
  );
}
