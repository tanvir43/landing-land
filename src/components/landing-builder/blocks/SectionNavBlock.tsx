import type { LandingBlock, SectionNavItem } from "@/lib/landing-blocks";

function linkHref(
  item: SectionNavItem,
  checkoutAnchorId: string | null,
): string | null {
  if ("targetCheckout" in item && item.targetCheckout === true) {
    return checkoutAnchorId ? `#checkout-${checkoutAnchorId}` : null;
  }
  if ("targetSourceKey" in item && item.targetSourceKey.trim()) {
    return `#lp-${item.targetSourceKey.trim()}`;
  }
  return null;
}

/**
 * Horizontal in-page section links (anchor strip). Targets use
 * `#lp-{sourceKey}` from scroll-anchor wrapping in `renderGenericBlock`,
 * or `#checkout-{id}` for checkout.
 */
export function SectionNavBlock({
  block,
  checkoutAnchorId,
}: {
  block: Extract<LandingBlock, { type: "section-nav" }>;
  checkoutAnchorId: string | null;
}) {
  if (!block.items.length) return null;

  return (
    <nav
      aria-label="Page sections"
      className="border-b border-[var(--lp-border)] bg-[var(--lp-surface)]/95 backdrop-blur"
    >
      <div className="mx-auto flex max-w-5xl items-center justify-start gap-1 overflow-x-auto px-3 py-2.5 sm:justify-center sm:gap-2 sm:px-4">
        {block.items.map((item, i) => {
          const href = linkHref(item, checkoutAnchorId);
          if (!href) return null;
          return (
            <a
              key={i}
              href={href}
              className="shrink-0 rounded-full border border-transparent px-3 py-1.5 text-xs font-semibold text-[var(--lp-muted)] transition hover:border-[var(--lp-border)] hover:bg-[var(--lp-surface-alt)] hover:text-[var(--lp-text)] sm:text-sm"
            >
              {item.label}
            </a>
          );
        })}
      </div>
    </nav>
  );
}
