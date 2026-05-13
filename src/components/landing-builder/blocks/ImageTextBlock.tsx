import { LandingMediaSlot } from "@/components/landing-builder/LandingMediaSlot";
import type { LandingBlock } from "@/lib/landing-blocks";

export function ImageTextBlock({
  block,
}: {
  block: Extract<LandingBlock, { type: "image-text" }>;
}) {
  const img = (
    <LandingMediaSlot
      slot="commerce.editorial.split"
      src={block.imageUrl?.trim() || null}
      alt=""
      className="w-full"
      objectFit={block.imageObjectFit}
      objectPosition={block.imageObjectPosition}
    />
  );
  const imageFirst = block.side === "left";
  const text = (
    <div className="min-w-0">
      {block.heading ? (
        <h2 className="break-words font-bengali text-xl font-bold leading-snug text-[var(--lp-text)] sm:text-2xl">
          {block.heading}
        </h2>
      ) : null}
      <div className="mt-4 break-words whitespace-pre-wrap text-[var(--lp-text)]">{block.body}</div>
    </div>
  );
  return (
    <section className="mx-auto min-w-0 max-w-5xl px-3 py-10 sm:px-4 sm:py-12">
      <div className="grid min-w-0 items-center gap-6 sm:gap-8 lg:grid-cols-2">
        <div className={`min-w-0 ${imageFirst ? "" : "lg:order-2"}`}>{img}</div>
        <div className={`min-w-0 ${imageFirst ? "" : "lg:order-1"}`}>{text}</div>
      </div>
    </section>
  );
}
