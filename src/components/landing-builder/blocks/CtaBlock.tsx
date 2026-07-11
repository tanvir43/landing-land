import type { LandingBlock } from "@/lib/landing-blocks";
import type { LandingProduct } from "@/components/landing/types";
import { blockCtaButtonStyle } from "@/lib/cta-button-style";
import { EditableText } from "@/components/landing-builder/edit/EditableText";
import { LandingProductPrice } from "@/components/landing-builder/LandingProductPrice";

// Brand-colored gradient panel built from theme tokens: primary fades to
// a darker shade for depth, and the CTA button uses the accent color
// with auto-contrast ink.
const PANEL_STYLE: React.CSSProperties = {
  backgroundImage:
    "linear-gradient(135deg, var(--lp-primary) 0%, color-mix(in srgb, var(--lp-primary) 60%, #000) 100%)",
  color: "var(--lp-primary-ink)",
};

export function CtaBlock({
  block,
  checkoutAnchorId,
  product,
}: {
  block: Extract<LandingBlock, { type: "cta" }>;
  checkoutAnchorId: string | null;
  product?: LandingProduct;
}) {
  const href = checkoutAnchorId ? `#checkout-${checkoutAnchorId}` : "#";
  const btnStyle = blockCtaButtonStyle(block);
  return (
    <section className="mx-auto min-w-0 max-w-4xl px-4 py-12 text-center">
      <div className="rounded-3xl px-4 py-10 shadow-xl sm:px-6 sm:py-12" style={PANEL_STYLE}>
        <EditableText
          as="h2"
          blockId={block.id}
          path="heading"
          value={block.heading}
          placeholder="CTA heading"
          ariaLabel="CTA heading"
          className="break-words font-bengali text-2xl font-bold sm:text-3xl"
        />
        <EditableText
          as="p"
          blockId={block.id}
          path="body"
          value={block.body}
          hideWhenEmpty
          multiline
          placeholder="Supporting text"
          ariaLabel="CTA body"
          className="mx-auto mt-4 max-w-xl break-words opacity-90"
        />
        {block.showProductPrice === true && product && product.price > 0 ? (
          <LandingProductPrice
            product={product}
            className="mt-5 font-display text-xl font-bold opacity-95 sm:text-2xl"
            compareClassName="ml-2 text-base font-normal opacity-75 line-through"
          />
        ) : null}
        <a
          href={href}
          className={`mt-8 inline-flex min-h-[44px] w-full max-w-sm items-center justify-center rounded-xl px-6 py-3 text-sm font-bold shadow-lg transition hover:opacity-90 sm:inline-block sm:w-auto sm:max-w-none sm:px-8 ${
            btnStyle ? "" : "bg-[var(--lp-accent)] text-[var(--lp-accent-ink)]"
          }`}
          style={btnStyle}
        >
          <EditableText
            as="span"
            blockId={block.id}
            path="ctaLabel"
            value={block.ctaLabel}
            placeholder="Button label"
            ariaLabel="CTA button label"
          />
        </a>
      </div>
    </section>
  );
}
