import type { LandingBlock } from "@/lib/landing-blocks";
import { EditableText } from "@/components/landing-builder/edit/EditableText";
import {
  AddItemButton,
  RemoveItemButton,
} from "@/components/landing-builder/edit/EditableItemControls";

/**
 * Big-number stat band. Designed to sit just below a feature grid or
 * hero, each item gets a primary-tinted numeric anchor (`value` +
 * optional `suffix`) and a muted descriptive `label` beneath it.
 *
 * Uses a responsive grid (`auto-fit` + `minmax`) so stat columns never
 * become narrower than readable Bengali numerals—avoids overlap when
 * three metrics sit in one row on tablet/desktop.
 */
export function MetricsBlock({
  block,
}: {
  block: Extract<LandingBlock, { type: "metrics" }>;
}) {
  return (
    <section
      className="mx-auto min-w-0 max-w-6xl px-3 sm:px-4"
      style={{ paddingTop: "var(--lp-section-y)", paddingBottom: "var(--lp-section-y)" }}
    >
      <EditableText
        as="h2"
        blockId={block.id}
        path="heading"
        value={block.heading}
        hideWhenEmpty
        placeholder="Heading"
        ariaLabel="Metrics heading"
        className="mb-6 break-words px-1 text-center font-bold leading-snug text-[var(--lp-text)] text-balance sm:mb-10"
        style={{ fontSize: "var(--lp-text-2xl)" }}
      />
      <div
        className="grid min-w-0 gap-4 rounded-[var(--lp-radius-xl)] border border-[var(--lp-border)] bg-[var(--lp-surface)] p-4 sm:gap-6 sm:p-6 md:p-10 [grid-template-columns:repeat(auto-fit,minmax(min(100%,17rem),1fr))]"
        style={{ boxShadow: "var(--lp-shadow-sm)" }}
      >
        {block.items.map((item, i) => (
          <div
            key={i}
            className="relative flex min-w-0 w-full max-w-full flex-col items-center gap-2 text-center"
          >
            <RemoveItemButton blockId={block.id} arrayPath="items" index={i} />
            <div className="flex min-w-0 w-full max-w-full flex-wrap items-baseline justify-center gap-x-1 gap-y-0 font-bold tracking-tight text-[var(--lp-text)]">
              <EditableText
                as="span"
                blockId={block.id}
                path={`items.${i}.value`}
                value={item.value}
                placeholder="00"
                ariaLabel={`Metric ${i + 1} value`}
                className="break-words [font-size:clamp(1.65rem,5.5vw+0.6rem,3.25rem)] [line-height:1.05]"
              />
              <EditableText
                as="span"
                blockId={block.id}
                path={`items.${i}.suffix`}
                value={item.suffix}
                hideWhenEmpty
                placeholder="+"
                ariaLabel={`Metric ${i + 1} suffix`}
                className="break-words font-semibold text-[var(--lp-muted)] [font-size:clamp(1.1rem,3vw+0.4rem,1.75rem)]"
              />
            </div>
            <EditableText
              as="p"
              blockId={block.id}
              path={`items.${i}.label`}
              value={item.label}
              placeholder="Label"
              ariaLabel={`Metric ${i + 1} label`}
              className="w-full max-w-full break-words font-medium text-[var(--lp-muted)]"
              style={{ fontSize: "var(--lp-text-sm)" }}
            />
          </div>
        ))}
      </div>
      <div className="mt-6 flex justify-center">
        <AddItemButton
          blockId={block.id}
          arrayPath="items"
          item={{ value: "0", label: "Metric", suffix: "+" }}
          label="Add metric"
        />
      </div>
    </section>
  );
}
