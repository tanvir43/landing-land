"use client";

import type { LandingBlock } from "@/lib/landing-blocks";
import type { LandingProduct, LandingSettings } from "@/components/landing/types";
import type { CartLine } from "@/components/landing/types";
import type { Dispatch, SetStateAction } from "react";
import { CheckoutBlock } from "@/components/landing-builder/blocks/CheckoutBlock";
import { EditableText } from "@/components/landing-builder/edit/EditableText";
import { SltrSectionShell } from "./SltrSectionShell";

type CheckoutBlockT = Extract<LandingBlock, { type: "checkout" }>;

/**
 * Checkout framed as a calm desk — light border, generous air, no promo chrome.
 */
export function SltrCalmCheckout({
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
    <SltrSectionShell tone="paper">
      <div className="mx-auto max-w-xl pb-8 md:max-w-2xl md:pb-12">
        <EditableText
          as="p"
          blockId={block.id}
          path="ribbonHeading"
          value={block.ribbonHeading}
          hideWhenEmpty
          placeholder="Checkout ribbon"
          ariaLabel="Checkout ribbon heading"
          className="mb-4 text-center font-display text-[11px] font-medium uppercase tracking-[0.2em] text-[var(--lp-muted)]"
        />
        <div className="rounded-[var(--lp-radius-lg)] border border-[var(--lp-border)]/90 bg-[var(--lp-surface)] px-3 py-2 shadow-sm sm:px-4 sm:py-3">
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
    </SltrSectionShell>
  );
}
