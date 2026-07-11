"use client";

import type { LandingBlock, LandingThemeLocale } from "@/lib/landing-blocks";
import type { LandingProduct, LandingSettings } from "@/components/landing/types";
import type { CartLine } from "@/components/landing/types";
import type { Dispatch, SetStateAction } from "react";
import { CheckoutBlock } from "@/components/landing-builder/blocks/CheckoutBlock";
import { EditableText } from "@/components/landing-builder/edit/EditableText";
import { fdfCheckoutBottomMobile, fdfPadX } from "./fdf-layout";

type CheckoutBlockT = Extract<LandingBlock, { type: "checkout" }>;

export function FdfCheckoutSection({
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
  const defaultRibbon = locale === "bn" ? "নিরাপদ চেকআউট" : "Secure checkout";

  return (
    <div
      className={`mx-auto w-full min-w-0 max-w-xl ${fdfPadX} ${fdfCheckoutBottomMobile} md:pb-12 md:pt-2`}
    >
      <div className="rounded-[var(--lp-radius-lg)] border border-[var(--lp-border)] bg-[var(--lp-surface)] shadow-md ring-1 ring-black/[0.04] md:shadow-sm">
        <div className="border-b border-[var(--lp-border)] bg-[var(--lp-surface-alt)] px-4 py-2.5 sm:px-5">
          <EditableText
            as="p"
            blockId={block.id}
            path="ribbonHeading"
            value={block.ribbonHeading?.trim() || defaultRibbon}
            placeholder={defaultRibbon}
            ariaLabel="Checkout ribbon heading"
            className="text-center text-[10px] font-semibold uppercase tracking-[0.14em] text-[var(--lp-muted)]"
          />
        </div>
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
