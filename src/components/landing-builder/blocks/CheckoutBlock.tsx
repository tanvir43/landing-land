"use client";

import type { LandingBlock } from "@/lib/landing-blocks";
import type { LandingProduct, LandingSettings } from "@/components/landing/types";
import { LandingCheckoutInline } from "@/components/landing-builder/LandingCheckoutInline";
import { checkoutPrimaryCtaCoreClassName } from "@/lib/cta-button-style";
import { mergeCheckoutProductThumbnail } from "@/lib/checkout-product-display";
import { CheckoutDrawer } from "@/components/landing/CheckoutDrawer";
import { useCallback, useMemo, type Dispatch, type SetStateAction } from "react";
import type { CartLine } from "@/components/landing/types";
import { emitMetaPixel } from "@/lib/meta-pixel/emit-meta-pixel";
import { addToCartPayloadForLine } from "@/lib/meta-pixel/product-payload";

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
  compactProductSummary = false,
}: {
  block: Extract<LandingBlock, { type: "checkout" }>;
  product: LandingProduct;
  settings: LandingSettings;
  landingPageId: string;
  preview?: boolean;
  cartOpen: boolean;
  setCartOpen: (open: boolean) => void;
  cart: CartLine[];
  setCart: Dispatch<SetStateAction<CartLine[]>>;
  /** Narrow checkout frame (e.g. STC) — stack product summary for readable titles. */
  compactProductSummary?: boolean;
}) {
  const displayProduct = useMemo(
    () => mergeCheckoutProductThumbnail(product, block.productImageUrl),
    [product, block.productImageUrl],
  );

  const openWithProduct = useCallback(() => {
    const defaultVariant = displayProduct.variants[0]?.label ?? null;
    setCart([
      {
        productId: displayProduct.id,
        variantLabel: defaultVariant,
        quantity: 1,
        product: displayProduct,
      },
    ]);
    setCartOpen(true);
    emitMetaPixel(
      "AddToCart",
      addToCartPayloadForLine({
        productId: displayProduct.id,
        variantLabel: defaultVariant,
        quantity: 1,
        product: displayProduct,
      }),
    );
  }, [displayProduct, setCart, setCartOpen]);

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
          products={[displayProduct]}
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
        product={displayProduct}
        settings={settings}
        landingPageId={landingPageId}
        preview={preview}
        compactProductSummary={compactProductSummary}
      />
    </section>
  );
}
