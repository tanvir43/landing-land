"use client";

import type { LandingBlock } from "@/lib/landing-blocks";
import type { LandingProduct } from "@/components/landing/types";
import { EditableText } from "@/components/landing-builder/edit/EditableText";
import { useEditController } from "@/components/landing-builder/edit/EditController";
import { LandingProductPrice } from "@/components/landing-builder/LandingProductPrice";

/**
 * Standalone product price band — sale price with optional struck-through compare
 * from the linked catalog product.
 */
export function ProductPriceBlock({
  block,
  product,
}: {
  block: Extract<LandingBlock, { type: "product-price" }>;
  product: LandingProduct;
}) {
  const editing = Boolean(useEditController());
  const hasPrice = product.price > 0;

  return (
    <section
      className="mx-auto min-w-0 max-w-4xl px-4 text-center"
      style={{ paddingTop: "var(--lp-section-y)", paddingBottom: "var(--lp-section-y)" }}
    >
      <EditableText
        as="h2"
        blockId={block.id}
        path="heading"
        value={block.heading}
        hideWhenEmpty
        placeholder="Section heading"
        ariaLabel="Price section heading"
        className="mb-4 break-words font-display font-bold leading-snug text-[var(--lp-text)] text-balance"
        style={{ fontSize: "var(--lp-text-2xl)" }}
      />
      {hasPrice ? (
        <LandingProductPrice
          product={product}
          className="font-display text-3xl font-bold text-[var(--lp-primary)] sm:text-4xl"
          compareClassName="ml-3 text-xl font-normal text-[var(--lp-muted)] line-through sm:text-2xl"
        />
      ) : editing ? (
        <p className="rounded-lg border border-dashed border-[var(--lp-border)] bg-[var(--lp-surface-alt)] px-4 py-6 text-sm text-[var(--lp-muted)]">
          Set the linked product price in the product editor — compare price appears struck-through when
          configured.
        </p>
      ) : null}
      <EditableText
        as="p"
        blockId={block.id}
        path="caption"
        value={block.caption}
        hideWhenEmpty
        placeholder="Optional caption under price"
        ariaLabel="Price section caption"
        className="mx-auto mt-4 max-w-lg break-words text-sm text-[var(--lp-muted)]"
      />
    </section>
  );
}
