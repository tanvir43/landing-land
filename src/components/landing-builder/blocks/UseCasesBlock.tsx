import type { LandingBlock } from "@/lib/landing-blocks";

export function UseCasesBlock({
  block,
}: {
  block: Extract<LandingBlock, { type: "usecases" }>;
}) {
  return (
    <section className="mx-auto max-w-5xl px-4 py-12">
      {block.heading ? (
        <h2 className="mb-8 font-bengali text-2xl font-bold text-[var(--lp-text)]">{block.heading}</h2>
      ) : null}
      <div className="grid gap-6 sm:grid-cols-2">
        {block.items.map((item, i) => (
          <div
            key={i}
            className="rounded-2xl border border-[var(--lp-border)] bg-[var(--lp-surface)] p-5 shadow-sm"
          >
            <h3 className="font-semibold text-[var(--lp-text)]">{item.title}</h3>
            <p className="mt-2 text-sm text-[var(--lp-muted)]">{item.body}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
