import type { LandingBlock } from "@/lib/landing-blocks";
import { EditableText } from "@/components/landing-builder/edit/EditableText";
import {
  AddItemButton,
  RemoveItemButton,
} from "@/components/landing-builder/edit/EditableItemControls";

export function BulletListBlock({
  block,
}: {
  block: Extract<LandingBlock, { type: "bullet-list" }>;
}) {
  return (
    <section className="mx-auto min-w-0 max-w-3xl px-3 py-10 sm:px-4">
      <EditableText
        as="h2"
        blockId={block.id}
        path="heading"
        value={block.heading}
        hideWhenEmpty
        placeholder="Heading"
        ariaLabel="List heading"
        className="mb-6 break-words font-bengali text-xl font-bold leading-snug text-[var(--lp-text)] sm:text-2xl"
      />
      <ul className="list-outside space-y-3 pl-5 text-[var(--lp-text)] marker:text-[var(--lp-primary)]">
        {block.items.map((item, i) => (
          <li key={i} className="relative break-words font-bengali leading-relaxed">
            <RemoveItemButton
              blockId={block.id}
              arrayPath="items"
              index={i}
              className="absolute -left-8 top-0 z-[8] inline-flex h-6 w-6 items-center justify-center rounded-full bg-red-600 text-white shadow-md transition hover:bg-red-700"
            />
            <EditableText
              as="span"
              blockId={block.id}
              path={`items.${i}`}
              value={item}
              multiline
              placeholder="List item"
              ariaLabel={`List item ${i + 1}`}
            />
          </li>
        ))}
      </ul>
      <div className="mt-6">
        <AddItemButton
          blockId={block.id}
          arrayPath="items"
          item="New point"
          label="Add point"
        />
      </div>
    </section>
  );
}
