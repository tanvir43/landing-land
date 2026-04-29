import type { LandingBlock } from "@/lib/landing-blocks";

/**
 * Big-number stat band. Designed to sit just below a feature grid or
 * hero, each item gets a primary-tinted numeric anchor (`value` +
 * optional `suffix`) and a muted descriptive `label` beneath it.
 *
 * Uses the fluid `--lp-text-*` scale so the numbers scale gracefully
 * from a 4-up desktop row down to a 2-up mobile stack without layout
 * shift.
 */
export function MetricsBlock({
  block,
}: {
  block: Extract<LandingBlock, { type: "metrics" }>;
}) {
  return (
    <section
      className="mx-auto max-w-6xl px-4"
      style={{ paddingTop: "var(--lp-section-y)", paddingBottom: "var(--lp-section-y)" }}
    >
      {block.heading ? (
        <h2
          className="mb-10 text-center font-bold text-[var(--lp-text)]"
          style={{ fontSize: "var(--lp-text-2xl)" }}
        >
          {block.heading}
        </h2>
      ) : null}
      <div
        className="grid gap-6 rounded-[var(--lp-radius-xl)] border border-[var(--lp-border)] bg-[var(--lp-surface)] p-8 sm:grid-cols-2 sm:p-10 lg:grid-cols-4"
        style={{ boxShadow: "var(--lp-shadow-sm)" }}
      >
        {block.items.map((item, i) => (
          <div
            key={i}
            className="flex flex-col items-start gap-2 text-left sm:items-center sm:text-center"
          >
            <div
              className="flex items-baseline gap-0.5 font-bold tracking-tight text-[var(--lp-text)]"
              style={{ fontSize: "var(--lp-text-4xl)", lineHeight: 1 }}
            >
              <span>{item.value}</span>
              {item.suffix ? (
                <span
                  className="font-semibold text-[var(--lp-muted)]"
                  style={{ fontSize: "var(--lp-text-2xl)" }}
                >
                  {item.suffix}
                </span>
              ) : null}
            </div>
            <p
              className="font-medium text-[var(--lp-muted)]"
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
