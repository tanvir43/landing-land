import type { LandingBlock } from "@/lib/landing-blocks";

export function BulletListBlock({
  block,
}: {
  block: Extract<LandingBlock, { type: "bullet-list" }>;
}) {
  return (
    <section className="mx-auto min-w-0 max-w-3xl px-3 py-10 sm:px-4">
      {block.heading ? (
        <h2 className="mb-6 break-words font-bengali text-xl font-bold leading-snug text-[var(--lp-text)] sm:text-2xl">
          {block.heading}
        </h2>
      ) : null}
      <ul className="list-outside space-y-3 pl-5 text-[var(--lp-text)] marker:text-[var(--lp-primary)]">
        {block.items.map((item, i) => (
          <li key={i} className="break-words font-bengali leading-relaxed">
            {item}
          </li>
        ))}
      </ul>
    </section>
  );
}
