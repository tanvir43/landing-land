import type { LandingBlock } from "@/lib/landing-blocks";

export function UseCasesBlock({
  block,
}: {
  block: Extract<LandingBlock, { type: "usecases" }>;
}) {
  return (
    <section className="mx-auto min-w-0 max-w-5xl px-3 py-10 sm:px-4 sm:py-12">
      {block.heading ? (
        <h2 className="mb-6 break-words font-bengali text-xl font-bold leading-snug text-[var(--lp-text)] sm:mb-8 sm:text-2xl">
          {block.heading}
        </h2>
      ) : null}
      <div className="grid min-w-0 gap-4 sm:grid-cols-2 sm:gap-6">
        {block.items.map((item, i) => (
          <div
            key={i}
            className="min-w-0 rounded-2xl border border-[var(--lp-border)] bg-[var(--lp-surface)] p-5 shadow-sm"
          >
            <h3 className="break-words font-semibold text-[var(--lp-text)]">{item.title}</h3>
            <p className="mt-2 break-words text-sm leading-relaxed text-[var(--lp-muted)]">{item.body}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
