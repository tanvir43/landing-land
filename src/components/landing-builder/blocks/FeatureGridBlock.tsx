import type { LandingBlock } from "@/lib/landing-blocks";
import { Sparkles } from "lucide-react";

export function FeatureGridBlock({
  block,
}: {
  block: Extract<LandingBlock, { type: "feature-grid" }>;
}) {
  return (
    <section className="mx-auto max-w-5xl px-4 py-12">
      {block.heading ? (
        <h2 className="mb-8 flex items-center gap-2 text-2xl font-bold text-[var(--lp-text)]">
          <Sparkles className="h-6 w-6 text-[var(--lp-accent)]" />
          {block.heading}
        </h2>
      ) : null}
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-2">
        {block.items.map((item, i) => (
          <article
            key={i}
            className="rounded-2xl border border-[var(--lp-border)] bg-[var(--lp-surface)] p-6 shadow-sm"
          >
            <h3 className="font-bengali text-lg font-semibold text-[var(--lp-text)]">{item.title}</h3>
            <p className="mt-2 text-sm leading-relaxed text-[var(--lp-muted)]">{item.body}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
