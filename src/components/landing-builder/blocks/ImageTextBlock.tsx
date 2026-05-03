import { OptimizedImage } from "@/components/landing-builder/OptimizedImage";
import type { LandingBlock } from "@/lib/landing-blocks";
import { landingImageObjectClassName } from "@/lib/landing-image-display";

export function ImageTextBlock({
  block,
}: {
  block: Extract<LandingBlock, { type: "image-text" }>;
}) {
  const imgClass = landingImageObjectClassName(block.imageObjectFit, block.imageObjectPosition);
  const img = block.imageUrl ? (
    <div className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl bg-[var(--lp-surface-alt)]">
      <OptimizedImage
        src={block.imageUrl}
        alt=""
        fill
        className={imgClass}
        sizes="(max-width:768px) 100vw, 50vw"
        loading="lazy"
      />
    </div>
  ) : (
    <div className="flex aspect-[4/3] items-center justify-center rounded-2xl bg-[var(--lp-surface-alt)] text-[var(--lp-muted)]">
      No image
    </div>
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
