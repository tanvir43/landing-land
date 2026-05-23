"use client";

import type { LandingBlock, LandingThemeLocale } from "@/lib/landing-blocks";
import type { LandingProduct, LandingSettings } from "@/components/landing/types";
import type { CartLine } from "@/components/landing/types";
import type { Dispatch, SetStateAction } from "react";
import { Lock } from "lucide-react";
import { CheckoutBlock } from "@/components/landing-builder/blocks/CheckoutBlock";
import { stcCheckoutBottomMobile, stcGutter, stcMax } from "./stc-layout";
import { StcSectionShell } from "./StcSectionShell";

type CheckoutBlockT = Extract<LandingBlock, { type: "checkout" }>;

/**
 * Checkout framed with double border and security ribbon.
 */
export function StcSecureCheckout({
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
    (locale === "bn" ? "নিরাপদ চেকআউট · কার্ড সংরক্ষণ করি না" : "Secure checkout · we never store card numbers");

  return (
    <StcSectionShell tone="panel">
      <div className={`${stcMax} ${stcGutter}`} data-maslama-vc="checkout">
        <div className={`mx-auto max-w-xl md:max-w-2xl ${stcCheckoutBottomMobile} md:pb-12`}>
          {block.heading ? (
            <h2 className="text-center font-display text-2xl font-semibold tracking-tight text-[var(--lp-text)] sm:text-3xl">
              {block.heading}
            </h2>
          ) : null}
          <div className="mt-8 overflow-hidden rounded-[var(--lp-radius-lg)] border border-[var(--lp-border)] bg-[var(--lp-surface)]">
            <div className="flex items-center justify-center gap-2 border-b border-[var(--lp-border)]/70 bg-[var(--lp-surface-alt)]/80 px-4 py-2.5">
              <Lock className="h-3.5 w-3.5 shrink-0 text-[var(--lp-accent)]" aria-hidden />
              <p className="font-display text-[10px] font-medium uppercase tracking-[0.18em] text-[var(--lp-muted)] sm:text-[11px]">
                {ribbon}
              </p>
            </div>
            <div className="stc-checkout-inner @container bg-[var(--lp-bg)]/20 px-3 py-4 sm:px-5 [&_section]:max-w-none [&_section]:px-0 [&_section]:py-0">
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
      </div>
    </StcSectionShell>
  );
}
