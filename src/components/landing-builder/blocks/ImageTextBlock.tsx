import Image from "next/image";
import type { LandingBlock } from "@/lib/landing-blocks";

export function ImageTextBlock({
  block,
}: {
  block: Extract<LandingBlock, { type: "image-text" }>;
}) {
  const img = block.imageUrl ? (
    <div className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl bg-[var(--lp-surface-alt)]">
      <Image src={block.imageUrl} alt="" fill className="object-cover" sizes="(max-width:768px) 100vw, 50vw" />
    </div>
  ) : (
    <div className="flex aspect-[4/3] items-center justify-center rounded-2xl bg-[var(--lp-surface-alt)] text-[var(--lp-muted)]">
      No image
    </div>
  );
  const imageFirst = block.side === "left";
  const text = (
    <div>
      {block.heading ? (
        <h2 className="font-bengali text-2xl font-bold text-[var(--lp-text)]">{block.heading}</h2>
      ) : null}
      <div className="mt-4 whitespace-pre-wrap text-[var(--lp-text)]">{block.body}</div>
    </div>
  );
  return (
    <section className="mx-auto max-w-5xl px-4 py-12">
      <div className="grid items-center gap-8 lg:grid-cols-2">
        <div className={imageFirst ? "" : "lg:order-2"}>{img}</div>
        <div className={imageFirst ? "" : "lg:order-1"}>{text}</div>
      </div>
    </section>
  );
}
