import type { LandingBlock } from "@/lib/landing-blocks";
import { LandingMediaSlot } from "@/components/landing-builder/LandingMediaSlot";

/**
 * "Trusted by" logo row. Renders a muted grayscale rail of partner /
 * customer logos that animate back to full color on hover, giving a
 * premium trust signal without visually competing with the hero above
 * it.
 *
 * Items without an `imageUrl` show the shared media placeholder under the
 * partner name until a merchant uploads a real logo.
 */
export function LogoStripBlock({
  block,
}: {
  block: Extract<LandingBlock, { type: "logo-strip" }>;
}) {
  return (
    <section
      className="mx-auto min-w-0 max-w-6xl px-3 sm:px-4"
      style={{ paddingTop: "var(--lp-section-y)", paddingBottom: "var(--lp-section-y)" }}
    >
      {block.heading ? (
        <p
          className="mb-6 break-words px-2 text-center font-semibold uppercase leading-snug tracking-[0.18em] text-[var(--lp-muted)] sm:mb-8"
          style={{ fontSize: "var(--lp-text-sm)" }}
        >
          {block.heading}
        </p>
      ) : null}
      <div className="grid min-w-0 grid-cols-2 items-center gap-x-6 gap-y-5 sm:grid-cols-3 sm:gap-x-8 sm:gap-y-6 md:grid-cols-4 lg:grid-cols-6">
        {block.items.map((item, i) => {
          const hasLogo = Boolean(item.imageUrl?.trim());
          const inner = (
            <div className="flex flex-col items-center gap-2">
              <LandingMediaSlot
                slot="commerce.trust.logoGrid"
                src={item.imageUrl?.trim() || null}
                alt={item.name}
                loading="lazy"
                className={`opacity-70 grayscale transition-[opacity,filter] duration-[var(--lp-duration-base)] ease-[var(--lp-ease)] hover:opacity-100 hover:grayscale-0 ${hasLogo ? "" : "opacity-90"}`}
              />
              {!hasLogo && item.name.trim() ? (
                <span
                  className="max-w-[140px] text-center font-semibold tracking-wide text-[var(--lp-muted)] transition-opacity duration-[var(--lp-duration-base)] ease-[var(--lp-ease)] hover:opacity-100"
                  style={{ fontSize: "var(--lp-text-xs)" }}
                >
                  {item.name}
                </span>
              ) : null}
            </div>
          );
          return (
            <div key={i} className="flex items-center justify-center">
              {item.href ? (
                <a
                  href={item.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={item.name}
                  className="inline-flex"
                >
                  {inner}
                </a>
              ) : (
                inner
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}
