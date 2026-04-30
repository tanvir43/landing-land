"use client";

import type { LandingBlock } from "@/lib/landing-blocks";
import type { LandingProduct, LandingSettings } from "@/components/landing/types";
import { LandingCheckoutInline } from "@/components/landing-builder/LandingCheckoutInline";
import { checkoutPrimaryCtaCoreClassName } from "@/lib/cta-button-style";
import { CheckoutDrawer } from "@/components/landing/CheckoutDrawer";
import { useCallback } from "react";
import type { CartLine } from "@/components/landing/types";

export function CheckoutBlock({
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
  block: Extract<LandingBlock, { type: "checkout" }>;
  product: LandingProduct;
  settings: LandingSettings;
  landingPageId: string;
  preview?: boolean;
  cartOpen: boolean;
  setCartOpen: (open: boolean) => void;
  cart: CartLine[];
  setCart: React.Dispatch<React.SetStateAction<CartLine[]>>;
}) {
  const openWithProduct = useCallback(() => {
    const defaultVariant = product.variants[0]?.label ?? null;
    setCart([
      {
        productId: product.id,
        variantLabel: defaultVariant,
        quantity: 1,
        product,
      },
    ]);
    setCartOpen(true);
  }, [product, setCart, setCartOpen]);

  if (block.layout === "drawer") {
    return (
      <section id={`checkout-${block.id}`} className="mx-auto min-w-0 max-w-3xl px-3 py-10 sm:px-4 sm:py-12">
        {block.heading ? (
          <h2 className="mb-4 break-words font-bengali text-xl font-bold leading-snug text-[var(--lp-text)] sm:text-2xl">
            {block.heading}
          </h2>
        ) : null}
        <p className="mb-4 text-[var(--lp-muted)]">Open the cart to complete your order.</p>
        <button
          type="button"
          onClick={openWithProduct}
          className={`px-6 ${checkoutPrimaryCtaCoreClassName}`}
        >
          Order now
        </button>
        <CheckoutDrawer
          open={cartOpen}
          onClose={() => setCartOpen(false)}
          cart={cart}
          setCart={setCart}
          products={[product]}
          settings={settings}
          landingPageId={preview ? undefined : landingPageId}
        />
      </section>
    );
  }

  return (
    <section id={`checkout-${block.id}`} className="mx-auto min-w-0 max-w-xl px-3 py-10 sm:px-4 sm:py-12">
      {block.heading ? (
        <h2 className="mb-6 break-words font-bengali text-xl font-bold leading-snug text-[var(--lp-text)] sm:text-2xl">
          {block.heading}
        </h2>
      ) : null}
      <LandingCheckoutInline
        product={product}
        settings={settings}
        landingPageId={landingPageId}
        preview={preview}
      />
    </section>
  );
}
