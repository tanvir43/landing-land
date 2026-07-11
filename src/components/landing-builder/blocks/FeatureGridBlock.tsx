import type { LandingBlock } from "@/lib/landing-blocks";
import { Sparkles } from "lucide-react";
import { EditableText } from "@/components/landing-builder/edit/EditableText";
import {
  AddItemButton,
  RemoveItemButton,
} from "@/components/landing-builder/edit/EditableItemControls";

export function FeatureGridBlock({
  block,
}: {
  block: Extract<LandingBlock, { type: "feature-grid" }>;
}) {
  return (
    <section className="mx-auto min-w-0 max-w-5xl px-3 py-10 sm:px-4 sm:py-12">
      <h2 className="mb-6 flex flex-wrap items-start gap-2 text-xl font-bold leading-snug text-[var(--lp-text)] sm:mb-8 sm:items-center sm:text-2xl">
        <Sparkles className="mt-0.5 h-6 w-6 shrink-0 text-[var(--lp-accent)]" aria-hidden />
        <EditableText
          as="span"
          blockId={block.id}
          path="heading"
          value={block.heading}
          hideWhenEmpty
          placeholder="Section heading"
          ariaLabel="Features heading"
          className="min-w-0 flex-1 break-words"
        />
      </h2>
      <div className="grid min-w-0 gap-4 sm:grid-cols-2 sm:gap-6 lg:grid-cols-2">
        {block.items.map((item, i) => (
          <article
            key={i}
            className="relative min-w-0 rounded-2xl border border-[var(--lp-border)] bg-[var(--lp-surface)] p-5 shadow-sm sm:p-6"
          >
            <RemoveItemButton blockId={block.id} arrayPath="items" index={i} />
            <EditableText
              as="h3"
              blockId={block.id}
              path={`items.${i}.title`}
              value={item.title}
              placeholder="Feature title"
              ariaLabel={`Feature ${i + 1} title`}
              className="break-words font-bengali text-lg font-semibold text-[var(--lp-text)]"
            />
            <EditableText
              as="p"
              blockId={block.id}
              path={`items.${i}.body`}
              value={item.body}
              multiline
              placeholder="Feature description"
              ariaLabel={`Feature ${i + 1} description`}
              className="mt-2 break-words text-sm leading-relaxed text-[var(--lp-muted)]"
            />
          </article>
        ))}
      </div>
      <div className="mt-6 flex justify-center">
        <AddItemButton
          blockId={block.id}
          arrayPath="items"
          item={{ title: "New feature", body: "Description" }}
          label="Add feature"
        />
      </div>
    </section>
  );
}
