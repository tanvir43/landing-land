import type { LandingBlock } from "@/lib/landing-blocks";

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
  return (
    <section
      className="border-y border-[var(--lp-border)] py-12"
      style={SECTION_BG}
    >
      <div className="mx-auto max-w-5xl px-4">
        {block.heading ? (
          <h2 className="mb-8 text-center font-bengali text-2xl font-bold text-[var(--lp-text)]">
            {block.heading}
          </h2>
        ) : null}
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {block.items.map((item, i) => (
            <blockquote
              key={i}
              className="rounded-2xl border border-[var(--lp-border)] bg-[var(--lp-surface)] p-5 shadow-sm"
            >
              {item.rating != null ? (
                <p className="text-[var(--lp-accent)]">{"★".repeat(Math.round(item.rating))}</p>
              ) : null}
              <p className="mt-2 text-sm text-[var(--lp-text)]">&ldquo;{item.body}&rdquo;</p>
              <footer className="mt-3 text-sm font-semibold text-[var(--lp-muted)]">— {item.name}</footer>
            </blockquote>
          ))}
        </div>
      </div>
    </section>
  );
}
