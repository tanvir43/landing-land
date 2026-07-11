import type { LandingBlock } from "@/lib/landing-blocks";
import { EditableText } from "@/components/landing-builder/edit/EditableText";
import { EditableMediaSlot } from "@/components/landing-builder/edit/EditableMediaSlot";
import {
  AddItemButton,
  RemoveItemButton,
} from "@/components/landing-builder/edit/EditableItemControls";

// 8% tint of the primary brand color — gives the testimonials strip a
// subtle on-brand backdrop without requiring a separate token.
const SECTION_BG: React.CSSProperties = {
  backgroundColor: "color-mix(in srgb, var(--lp-primary) 8%, var(--lp-bg))",
};

export function TestimonialsBlock({
  block,
}: {
  block: Extract<LandingBlock, { type: "testimonials" }>;
}) {
  const n = block.items.length;
  /** Avoid `grid-cols-3` with only 2 items — each would be ~33% wide with empty third column. */
  const gridCols =
    n <= 1
      ? "grid-cols-1"
      : n === 2
        ? "grid-cols-1 md:grid-cols-2"
        : "grid-cols-1 sm:grid-cols-2 xl:grid-cols-3";

  return (
    <section
      className="min-w-0 border-y border-[var(--lp-border)] py-8 sm:py-10"
      style={SECTION_BG}
    >
      <div className="mx-auto min-w-0 max-w-5xl px-3 sm:px-4">
        <EditableText
          as="h2"
          blockId={block.id}
          path="heading"
          value={block.heading}
          hideWhenEmpty
          placeholder="Testimonials heading"
          ariaLabel="Testimonials heading"
          className="mb-5 break-words px-1 text-center font-bengali text-xl font-bold leading-snug text-[var(--lp-text)] text-balance sm:mb-6 sm:text-2xl"
        />
        <div className={`grid min-w-0 gap-4 sm:gap-5 ${gridCols}`}>
          {block.items.map((item, i) => {
            const hasImage = Boolean(item.imageUrl?.trim());
            return (
              <blockquote
                key={i}
                className="relative flex min-h-0 min-w-0 flex-col rounded-2xl border border-[var(--lp-border)] bg-[var(--lp-surface)] p-4 shadow-sm sm:p-5"
              >
                <RemoveItemButton blockId={block.id} arrayPath="items" index={i} />
                {hasImage ? (
                  <>
                    <EditableMediaSlot
                      blockId={block.id}
                      slot="commerce.socialProof"
                      label={`Testimonial ${i + 1} image`}
                      src={item.imageUrl!.trim()}
                      alt=""
                      className="w-full"
                      urlPath={`items.${i}.imageUrl`}
                      imageIdPath={`items.${i}.imageTenantImageId`}
                      currentImageId={item.imageTenantImageId}
                    />
                    <footer className="mt-3 min-w-0 text-sm font-semibold leading-snug text-[var(--lp-muted)] [overflow-wrap:anywhere]">
                      —{" "}
                      <EditableText
                        as="span"
                        blockId={block.id}
                        path={`items.${i}.name`}
                        value={item.name}
                        hideWhenEmpty
                        placeholder="Name"
                        ariaLabel={`Testimonial ${i + 1} name`}
                      />
                    </footer>
                  </>
                ) : (
                  <>
                    <EditableMediaSlot
                      blockId={block.id}
                      slot="commerce.socialProof"
                      label={`Testimonial ${i + 1} image`}
                      src={null}
                      alt=""
                      className="mb-3 w-full"
                      urlPath={`items.${i}.imageUrl`}
                      imageIdPath={`items.${i}.imageTenantImageId`}
                      currentImageId={item.imageTenantImageId}
                    />
                    {item.rating != null ? (
                      <p
                        className="flex flex-nowrap gap-0.5 text-[0.95rem] leading-none text-[var(--lp-accent)] sm:text-base"
                        aria-label={`Rating ${Math.round(item.rating)} of 5`}
                      >
                        {Array.from({ length: Math.round(item.rating) }, (_, j) => (
                          <span key={j} aria-hidden>
                            ★
                          </span>
                        ))}
                      </p>
                    ) : null}
                    <p className="mt-2 min-w-0 flex-1 text-sm leading-snug text-[var(--lp-text)] [overflow-wrap:anywhere] sm:leading-relaxed">
                      &ldquo;
                      <EditableText
                        as="span"
                        blockId={block.id}
                        path={`items.${i}.body`}
                        value={item.body}
                        multiline
                        placeholder="Quote"
                        ariaLabel={`Testimonial ${i + 1} quote`}
                      />
                      &rdquo;
                    </p>
                    <footer className="mt-2 min-w-0 text-sm font-semibold leading-snug text-[var(--lp-muted)] [overflow-wrap:anywhere]">
                      —{" "}
                      <EditableText
                        as="span"
                        blockId={block.id}
                        path={`items.${i}.name`}
                        value={item.name}
                        placeholder="Name"
                        ariaLabel={`Testimonial ${i + 1} name`}
                      />
                    </footer>
                  </>
                )}
              </blockquote>
            );
          })}
        </div>
        <div className="mt-6 flex justify-center">
          <AddItemButton
            blockId={block.id}
            arrayPath="items"
            item={{ name: "Customer", body: "Great product!" }}
            label="Add review"
          />
        </div>
      </div>
    </section>
  );
}
