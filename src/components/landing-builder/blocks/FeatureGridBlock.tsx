import type { LandingBlock } from "@/lib/landing-blocks";
import { Sparkles } from "lucide-react";

export function FeatureGridBlock({
  block,
}: {
  block: Extract<LandingBlock, { type: "feature-grid" }>;
}) {
  return (
    <section className="mx-auto min-w-0 max-w-5xl px-3 py-10 sm:px-4 sm:py-12">
      {block.heading ? (
        <h2 className="mb-6 flex flex-wrap items-start gap-2 text-xl font-bold leading-snug text-[var(--lp-text)] sm:mb-8 sm:items-center sm:text-2xl">
          <Sparkles className="mt-0.5 h-6 w-6 shrink-0 text-[var(--lp-accent)]" aria-hidden />
          <span className="min-w-0 flex-1 break-words">{block.heading}</span>
        </h2>
      ) : null}
      <div className="grid min-w-0 gap-4 sm:grid-cols-2 sm:gap-6 lg:grid-cols-2">
        {block.items.map((item, i) => (
          <article
            key={i}
            className="min-w-0 rounded-2xl border border-[var(--lp-border)] bg-[var(--lp-surface)] p-5 shadow-sm sm:p-6"
          >
            <h3 className="break-words font-bengali text-lg font-semibold text-[var(--lp-text)]">
              {item.title}
            </h3>
            <p className="mt-2 break-words text-sm leading-relaxed text-[var(--lp-muted)]">{item.body}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
