import type { LandingBlock } from "@/lib/landing-blocks";
import { EditableText } from "@/components/landing-builder/edit/EditableText";
import {
  AddItemButton,
  RemoveItemButton,
} from "@/components/landing-builder/edit/EditableItemControls";

export function UseCasesBlock({
  block,
}: {
  block: Extract<LandingBlock, { type: "usecases" }>;
}) {
  return (
    <section className="mx-auto min-w-0 max-w-5xl px-3 py-10 sm:px-4 sm:py-12">
      <EditableText
        as="h2"
        blockId={block.id}
        path="heading"
        value={block.heading}
        hideWhenEmpty
        placeholder="Heading"
        ariaLabel="Use cases heading"
        className="mb-6 break-words font-bengali text-xl font-bold leading-snug text-[var(--lp-text)] sm:mb-8 sm:text-2xl"
      />
      <div className="grid min-w-0 gap-4 sm:grid-cols-2 sm:gap-6">
        {block.items.map((item, i) => (
          <div
            key={i}
            className="relative min-w-0 rounded-2xl border border-[var(--lp-border)] bg-[var(--lp-surface)] p-5 shadow-sm"
          >
            <RemoveItemButton blockId={block.id} arrayPath="items" index={i} />
            <EditableText
              as="h3"
              blockId={block.id}
              path={`items.${i}.title`}
              value={item.title}
              placeholder="Title"
              ariaLabel={`Use case ${i + 1} title`}
              className="break-words font-semibold text-[var(--lp-text)]"
            />
            <EditableText
              as="p"
              blockId={block.id}
              path={`items.${i}.body`}
              value={item.body}
              multiline
              placeholder="Details"
              ariaLabel={`Use case ${i + 1} details`}
              className="mt-2 break-words text-sm leading-relaxed text-[var(--lp-muted)]"
            />
          </div>
        ))}
      </div>
      <div className="mt-6 flex justify-center">
        <AddItemButton
          blockId={block.id}
          arrayPath="items"
          item={{ title: "New use case", body: "Details" }}
          label="Add use case"
        />
      </div>
    </section>
  );
}
