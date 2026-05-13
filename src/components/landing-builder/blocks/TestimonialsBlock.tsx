import type { LandingBlock } from "@/lib/landing-blocks";
import { LandingMediaSlot } from "@/components/landing-builder/LandingMediaSlot";

// 8% tint of the primary brand color — gives the testimonials strip a
// subtle on-brand backdrop without requiring a separate token.
const SECTION_BG: React.CSSProperties = {
  backgroundColor: "color-mix(in srgb, var(--lp-primary) 8%, var(--lp-bg))",
};

export function TestimonialsBlock({
  block,
}: {
  block: Extract<LandingBlock, { type: "testimonials" }>;
}) {
  const n = block.items.length;
  /** Avoid `grid-cols-3` with only 2 items — each would be ~33% wide with empty third column. */
  const gridCols =
    n <= 1
      ? "grid-cols-1"
      : n === 2
        ? "grid-cols-1 md:grid-cols-2"
        : "grid-cols-1 sm:grid-cols-2 xl:grid-cols-3";

  return (
    <section
      className="min-w-0 border-y border-[var(--lp-border)] py-8 sm:py-10"
      style={SECTION_BG}
    >
      <div className="mx-auto min-w-0 max-w-5xl px-3 sm:px-4">
        {block.heading ? (
          <h2 className="mb-5 break-words px-1 text-center font-bengali text-xl font-bold leading-snug text-[var(--lp-text)] text-balance sm:mb-6 sm:text-2xl">
            {block.heading}
          </h2>
        ) : null}
        <div className={`grid min-w-0 gap-4 sm:gap-5 ${gridCols}`}>
          {block.items.map((item, i) => (
            <blockquote
              key={i}
              className="flex min-h-0 min-w-0 flex-col rounded-2xl border border-[var(--lp-border)] bg-[var(--lp-surface)] p-4 shadow-sm sm:p-5"
            >
              {item.imageUrl?.trim() ? (
                <>
                  <LandingMediaSlot
                    slot="commerce.socialProof"
                    src={item.imageUrl.trim()}
                    alt=""
                    className="w-full"
                  />
                  {item.name.trim() ? (
                    <footer className="mt-3 min-w-0 text-sm font-semibold leading-snug text-[var(--lp-muted)] [overflow-wrap:anywhere]">
                      — {item.name}
                    </footer>
                  ) : null}
                </>
              ) : (
                <>
                  <LandingMediaSlot slot="commerce.socialProof" src={null} alt="" className="mb-3 w-full" />
                  {item.rating != null ? (
                    <p
                      className="flex flex-nowrap gap-0.5 text-[0.95rem] leading-none text-[var(--lp-accent)] sm:text-base"
                      aria-label={`Rating ${Math.round(item.rating)} of 5`}
                    >
                      {Array.from({ length: Math.round(item.rating) }, (_, j) => (
                        <span key={j} aria-hidden>
                          ★
                        </span>
                      ))}
                    </p>
                  ) : null}
                  <p className="mt-2 min-w-0 flex-1 text-sm leading-snug text-[var(--lp-text)] [overflow-wrap:anywhere] sm:leading-relaxed">
                    &ldquo;{item.body}&rdquo;
                  </p>
                  <footer className="mt-2 min-w-0 text-sm font-semibold leading-snug text-[var(--lp-muted)] [overflow-wrap:anywhere]">
                    — {item.name}
                  </footer>
                </>
              )}
            </blockquote>
          ))}
        </div>
      </div>
    </section>
  );
}
