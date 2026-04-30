import type { LandingBlock } from "@/lib/landing-blocks";

/**
 * Big-number stat band. Designed to sit just below a feature grid or
 * hero, each item gets a primary-tinted numeric anchor (`value` +
 * optional `suffix`) and a muted descriptive `label` beneath it.
 *
 * Uses a responsive grid (`auto-fit` + `minmax`) so stat columns never
 * become narrower than readable Bengali numerals—avoids overlap when
 * three metrics sit in one row on tablet/desktop.
 */
export function MetricsBlock({
  block,
}: {
  block: Extract<LandingBlock, { type: "metrics" }>;
}) {
  return (
    <section
      className="mx-auto min-w-0 max-w-6xl px-3 sm:px-4"
      style={{ paddingTop: "var(--lp-section-y)", paddingBottom: "var(--lp-section-y)" }}
    >
      {block.heading ? (
        <h2
          className="mb-6 break-words px-1 text-center font-bold leading-snug text-[var(--lp-text)] text-balance sm:mb-10"
          style={{ fontSize: "var(--lp-text-2xl)" }}
        >
          {block.heading}
        </h2>
      ) : null}
      <div
        className="grid min-w-0 gap-4 rounded-[var(--lp-radius-xl)] border border-[var(--lp-border)] bg-[var(--lp-surface)] p-4 sm:gap-6 sm:p-6 md:p-10 [grid-template-columns:repeat(auto-fit,minmax(min(100%,17rem),1fr))]"
        style={{ boxShadow: "var(--lp-shadow-sm)" }}
      >
        {block.items.map((item, i) => (
          <div
            key={i}
            className="flex min-w-0 w-full max-w-full flex-col items-center gap-2 text-center"
          >
            <div className="flex min-w-0 w-full max-w-full flex-wrap items-baseline justify-center gap-x-1 gap-y-0 font-bold tracking-tight text-[var(--lp-text)]">
              <span
                className="break-words [font-size:clamp(1.65rem,5.5vw+0.6rem,3.25rem)] [line-height:1.05]"
              >
                {item.value}
              </span>
              {item.suffix ? (
                <span className="break-words font-semibold text-[var(--lp-muted)] [font-size:clamp(1.1rem,3vw+0.4rem,1.75rem)]">
                  {item.suffix}
                </span>
              ) : null}
            </div>
            <p
              className="w-full max-w-full break-words font-medium text-[var(--lp-muted)]"
              style={{ fontSize: "var(--lp-text-sm)" }}
            >
              {item.label}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}
