import type { LandingBlock } from "@/lib/landing-blocks";
import { blockCtaButtonStyle } from "@/lib/cta-button-style";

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
}: {
  block: Extract<LandingBlock, { type: "cta" }>;
  checkoutAnchorId: string | null;
}) {
  const href = checkoutAnchorId ? `#checkout-${checkoutAnchorId}` : "#";
  const btnStyle = blockCtaButtonStyle(block);
  return (
    <section className="mx-auto min-w-0 max-w-4xl px-4 py-12 text-center">
      <div className="rounded-3xl px-4 py-10 shadow-xl sm:px-6 sm:py-12" style={PANEL_STYLE}>
        <h2 className="break-words font-bengali text-2xl font-bold sm:text-3xl">{block.heading}</h2>
        {block.body ? (
          <p className="mx-auto mt-4 max-w-xl break-words opacity-90">{block.body}</p>
        ) : null}
        <a
          href={href}
          className={`mt-8 inline-flex min-h-[44px] w-full max-w-sm items-center justify-center rounded-xl px-6 py-3 text-sm font-bold shadow-lg transition hover:opacity-90 sm:inline-block sm:w-auto sm:max-w-none sm:px-8 ${
            btnStyle ? "" : "bg-[var(--lp-accent)] text-[var(--lp-accent-ink)]"
          }`}
          style={btnStyle}
        >
          {block.ctaLabel}
        </a>
      </div>
    </section>
  );
}
