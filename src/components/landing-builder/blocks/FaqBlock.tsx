import type { LandingBlock } from "@/lib/landing-blocks";

export function FaqBlock({ block }: { block: Extract<LandingBlock, { type: "faq" }> }) {
  return (
    <section className="mx-auto min-w-0 max-w-3xl px-3 py-10 sm:px-4 sm:py-12">
      {block.heading ? (
        <h2 className="mb-6 break-words font-bengali text-xl font-bold leading-snug text-[var(--lp-text)] sm:mb-8 sm:text-2xl">
          {block.heading}
        </h2>
      ) : null}
      <div className="space-y-4">
        {block.items.map((item, i) => (
          <details
            key={i}
            className="group min-w-0 rounded-xl border border-[var(--lp-border)] bg-[var(--lp-surface)] p-4 shadow-sm open:shadow-md"
          >
            <summary className="cursor-pointer list-none break-words font-semibold text-[var(--lp-text)] [&::-webkit-details-marker]:hidden">
              {item.q}
            </summary>
            <p className="mt-3 break-words text-sm leading-relaxed text-[var(--lp-muted)]">{item.a}</p>
          </details>
        ))}
      </div>
    </section>
  );
}
