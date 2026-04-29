import type { LandingBlock } from "@/lib/landing-blocks";

export function BulletListBlock({
  block,
}: {
  block: Extract<LandingBlock, { type: "bullet-list" }>;
}) {
  return (
    <section className="mx-auto max-w-3xl px-4 py-10">
      {block.heading ? (
        <h2 className="mb-6 font-bengali text-2xl font-bold text-[var(--lp-text)]">{block.heading}</h2>
      ) : null}
      <ul className="list-inside list-disc space-y-3 text-[var(--lp-text)] marker:text-[var(--lp-primary)]">
        {block.items.map((item, i) => (
          <li key={i} className="font-bengali leading-relaxed">
            {item}
          </li>
        ))}
      </ul>
    </section>
  );
}
