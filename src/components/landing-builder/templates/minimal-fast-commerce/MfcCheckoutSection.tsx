"use client";

import type { LandingBlock } from "@/lib/landing-blocks";
import type { LandingProduct, LandingSettings } from "@/components/landing/types";
import type { CartLine } from "@/components/landing/types";
import type { Dispatch, SetStateAction } from "react";
import { CheckoutBlock } from "@/components/landing-builder/blocks/CheckoutBlock";

type CheckoutBlockT = Extract<LandingBlock, { type: "checkout" }>;

/**
 * Checkout as a framed "terminal" — composes shared CheckoutBlock for cart parity.
 */
export function MfcCheckoutSection({
  block,
  product,
  settings,
  landingPageId,
  preview,
  cartOpen,
  setCartOpen,
  cart,
  setCart,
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
}) {
  return (
    <div className="mx-auto w-full max-w-xl px-4 pb-24 sm:px-6 md:pb-10">
      <div className="rounded-[var(--lp-radius-lg)] border border-[var(--lp-border)] bg-[var(--lp-surface)] shadow-sm ring-1 ring-[var(--lp-border)]/40">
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
        />
      </div>
    </div>
  );
}
