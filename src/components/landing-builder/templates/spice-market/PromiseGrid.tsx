"use client";

import { motion, useReducedMotion } from "framer-motion";
import type { LandingBlock } from "@/lib/landing-blocks";
import { EditableText } from "@/components/landing-builder/edit/EditableText";
import {
  AddItemButton,
  RemoveItemButton,
} from "@/components/landing-builder/edit/EditableItemControls";

/**
 * "Our promise" feature grid for the spice-market template.
 *
 * Asymmetric 3-card layout:
 * - First card is tall + photo-led, with the feature title reversed-out
 *   over a dark image.
 * - The next two render as numbered tiles (01 / 02) on a light surface,
 *   with `whileInView` fade+slide and a 4px hover lift.
 * - Any additional items fall back to a single-row card so the grid is
 *   resilient to template edits that go beyond three features.
 *
 * The background image on the first card uses a CSS `background-image`
 * with a brand-colored fallback behind it, so a missing asset gracefully
 * degrades to a solid primary-tinted tile instead of a broken `<Image>`.
 */
export function PromiseGrid({
  block,
}: {
  block: Extract<LandingBlock, { type: "feature-grid" }>;
}) {
  const reduced = useReducedMotion();
  const [first, ...rest] = block.items;
  if (!first) return null;

  return (
    <section className="mx-auto max-w-5xl px-4 py-16 sm:px-5 sm:py-20">
      <div className="mb-12">
        <span className="block h-px w-12 bg-[var(--lp-accent)]" aria-hidden />
        <EditableText
          as="h2"
          blockId={block.id}
          path="heading"
          value={block.heading}
          hideWhenEmpty
          placeholder="Section heading"
          ariaLabel="Features heading"
          className="mt-3 font-display text-[clamp(1.8rem,3vw,2.75rem)] font-semibold leading-tight text-[var(--lp-text)]"
        />
      </div>

      <div className="grid gap-5 md:grid-cols-5 md:grid-rows-2">
        <motion.article
          className="relative min-h-[min(22rem,70dvh)] overflow-hidden md:min-h-[26rem] md:col-span-2 md:row-span-2"
          style={{
            borderRadius: "var(--lp-radius-lg)",
            backgroundColor: "color-mix(in srgb, var(--lp-primary) 88%, #000)",
            backgroundImage:
              "linear-gradient(180deg, rgba(10,4,2,0.05) 0%, rgba(10,4,2,0.78) 100%), url('/templates/food-spice-market/promise-1.jpg')",
            backgroundSize: "cover",
            backgroundPosition: "center",
            boxShadow: "var(--lp-shadow-soft)",
          }}
          initial={reduced ? false : { opacity: 0, y: 24 }}
          whileInView={reduced ? undefined : { opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-10%" }}
          transition={{ duration: 0.6 }}
        >
          <RemoveItemButton blockId={block.id} arrayPath="items" index={0} />
          <div className="absolute inset-x-0 bottom-0 p-5 text-white sm:p-7">
            <p className="font-display text-xs uppercase tracking-[0.3em] text-[var(--lp-accent)]">
              01
            </p>
            <EditableText
              as="h3"
              blockId={block.id}
              path="items.0.title"
              value={first.title}
              placeholder="Feature title"
              ariaLabel="Feature 1 title"
              className="mt-3 font-display text-2xl font-semibold leading-snug"
            />
            <EditableText
              as="p"
              blockId={block.id}
              path="items.0.body"
              value={first.body}
              multiline
              placeholder="Feature description"
              ariaLabel="Feature 1 description"
              className="mt-3 max-w-md text-sm leading-relaxed text-white/85"
            />
          </div>
        </motion.article>

        {rest.slice(0, 2).map((item, i) => {
          const itemIndex = i + 1;
          return (
            <motion.article
              key={itemIndex}
              className="relative flex flex-col justify-between rounded-[var(--lp-radius-lg)] border border-[var(--lp-border)] bg-[var(--lp-surface)] p-6 sm:p-7 md:col-span-3"
              style={{ boxShadow: "var(--lp-shadow-soft)" }}
              initial={reduced ? false : { opacity: 0, y: 24 }}
              whileInView={reduced ? undefined : { opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-10%" }}
              transition={{ duration: 0.6, delay: 0.08 * (i + 1) }}
              whileHover={reduced ? undefined : { y: -4 }}
            >
              <RemoveItemButton blockId={block.id} arrayPath="items" index={itemIndex} />
              <p className="font-display text-xs uppercase tracking-[0.3em] text-[var(--lp-accent)]">
                {String(itemIndex + 1).padStart(2, "0")}
              </p>
              <div className="mt-4">
                <EditableText
                  as="h3"
                  blockId={block.id}
                  path={`items.${itemIndex}.title`}
                  value={item.title}
                  placeholder="Feature title"
                  ariaLabel={`Feature ${itemIndex + 1} title`}
                  className="font-display text-2xl font-semibold leading-snug text-[var(--lp-text)]"
                />
                <EditableText
                  as="p"
                  blockId={block.id}
                  path={`items.${itemIndex}.body`}
                  value={item.body}
                  multiline
                  placeholder="Feature description"
                  ariaLabel={`Feature ${itemIndex + 1} description`}
                  className="mt-3 text-sm leading-relaxed text-[var(--lp-muted)]"
                />
              </div>
            </motion.article>
          );
        })}

        {rest.slice(2).map((item, i) => {
          const itemIndex = i + 3;
          return (
            <article
              key={itemIndex}
              className="relative rounded-[var(--lp-radius-lg)] border border-[var(--lp-border)] bg-[var(--lp-surface)] p-6 md:col-span-5"
            >
              <RemoveItemButton blockId={block.id} arrayPath="items" index={itemIndex} />
              <EditableText
                as="h3"
                blockId={block.id}
                path={`items.${itemIndex}.title`}
                value={item.title}
                placeholder="Feature title"
                ariaLabel={`Feature ${itemIndex + 1} title`}
                className="font-display text-lg font-semibold text-[var(--lp-text)]"
              />
              <EditableText
                as="p"
                blockId={block.id}
                path={`items.${itemIndex}.body`}
                value={item.body}
                multiline
                placeholder="Feature description"
                ariaLabel={`Feature ${itemIndex + 1} description`}
                className="mt-2 text-sm leading-relaxed text-[var(--lp-muted)]"
              />
            </article>
          );
        })}
      </div>

      <div className="mt-8 flex justify-center">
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
