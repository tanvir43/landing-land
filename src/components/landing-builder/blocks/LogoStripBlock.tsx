import type { LandingBlock } from "@/lib/landing-blocks";

/**
 * "Trusted by" logo row. Renders a muted grayscale rail of partner /
 * customer logos that animate back to full color on hover, giving a
 * premium trust signal without visually competing with the hero above
 * it.
 *
 * Items without an `imageUrl` fall back to a typographic wordmark so
 * templates can ship placeholder names and still render cleanly before
 * a merchant uploads real assets.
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
          const inner = item.imageUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={item.imageUrl}
              alt={item.name}
              loading="lazy"
              className="h-8 w-auto max-w-[140px] object-contain opacity-70 grayscale transition-[opacity,filter] duration-[var(--lp-duration-base)] ease-[var(--lp-ease)] hover:opacity-100 hover:grayscale-0"
            />
          ) : (
            <span
              className="font-semibold tracking-wide text-[var(--lp-muted)] opacity-80 transition-opacity duration-[var(--lp-duration-base)] ease-[var(--lp-ease)] hover:opacity-100"
              style={{ fontSize: "var(--lp-text-base)" }}
            >
              {item.name}
            </span>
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
