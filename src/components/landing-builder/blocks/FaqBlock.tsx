import type { LandingBlock } from "@/lib/landing-blocks";

export function FaqBlock({ block }: { block: Extract<LandingBlock, { type: "faq" }> }) {
  return (
    <section className="mx-auto max-w-3xl px-4 py-12">
      {block.heading ? (
        <h2 className="mb-8 font-bengali text-2xl font-bold text-[var(--lp-text)]">{block.heading}</h2>
      ) : null}
      <div className="space-y-4">
        {block.items.map((item, i) => (
          <details
            key={i}
            className="group rounded-xl border border-[var(--lp-border)] bg-[var(--lp-surface)] p-4 shadow-sm open:shadow-md"
          >
            <summary className="cursor-pointer font-semibold text-[var(--lp-text)]">{item.q}</summary>
            <p className="mt-3 text-sm text-[var(--lp-muted)]">{item.a}</p>
          </details>
        ))}
      </div>
    </section>
  );
}
