import type { LandingBlock } from "@/lib/landing-blocks";
import { EditableText } from "@/components/landing-builder/edit/EditableText";
import {
  AddItemButton,
  RemoveItemButton,
} from "@/components/landing-builder/edit/EditableItemControls";

export function FaqBlock({ block }: { block: Extract<LandingBlock, { type: "faq" }> }) {
  return (
    <section className="mx-auto min-w-0 max-w-3xl px-3 py-10 sm:px-4 sm:py-12">
      <EditableText
        as="h2"
        blockId={block.id}
        path="heading"
        value={block.heading}
        hideWhenEmpty
        placeholder="FAQ heading"
        ariaLabel="FAQ heading"
        className="mb-6 break-words font-bengali text-xl font-bold leading-snug text-[var(--lp-text)] sm:mb-8 sm:text-2xl"
      />
      <div className="space-y-4">
        {block.items.map((item, i) => (
          <details
            key={i}
            className="group relative min-w-0 rounded-xl border border-[var(--lp-border)] bg-[var(--lp-surface)] p-4 shadow-sm open:shadow-md"
          >
            <RemoveItemButton blockId={block.id} arrayPath="items" index={i} />
            <summary className="cursor-pointer list-none break-words font-semibold text-[var(--lp-text)] [&::-webkit-details-marker]:hidden">
              <EditableText
                as="span"
                blockId={block.id}
                path={`items.${i}.q`}
                value={item.q}
                placeholder="Question"
                ariaLabel={`FAQ ${i + 1} question`}
              />
            </summary>
            <EditableText
              as="p"
              blockId={block.id}
              path={`items.${i}.a`}
              value={item.a}
              multiline
              placeholder="Answer"
              ariaLabel={`FAQ ${i + 1} answer`}
              className="mt-3 break-words text-sm leading-relaxed text-[var(--lp-muted)]"
            />
          </details>
        ))}
      </div>
      <div className="mt-6 flex justify-center">
        <AddItemButton
          blockId={block.id}
          arrayPath="items"
          item={{ q: "New question?", a: "Answer." }}
          label="Add question"
        />
      </div>
    </section>
  );
}
