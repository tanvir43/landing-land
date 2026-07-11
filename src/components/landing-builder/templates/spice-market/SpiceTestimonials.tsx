"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Star } from "lucide-react";
import type { LandingBlock } from "@/lib/landing-blocks";
import { EditableText } from "@/components/landing-builder/edit/EditableText";
import { EditableMediaSlot } from "@/components/landing-builder/edit/EditableMediaSlot";
import {
  AddItemButton,
  RemoveItemButton,
} from "@/components/landing-builder/edit/EditableItemControls";

/**
 * Single centered pull-quote rotator. Auto-advances every 7s (unless
 * the user prefers reduced motion or there's only one item), with
 * manual dot navigation. Background uses a subtle spice-dust texture at
 * low opacity over a tinted primary wash.
 */
export function SpiceTestimonials({
  block,
}: {
  block: Extract<LandingBlock, { type: "testimonials" }>;
}) {
  const reduced = useReducedMotion();
  const items = block.items;
  const [idx, setIdx] = useState(0);

  useEffect(() => {
    if (items.length < 2 || reduced) return;
    const id = setInterval(
      () => setIdx((v) => (v + 1) % items.length),
      7000,
    );
    return () => clearInterval(id);
  }, [items.length, reduced]);

  if (items.length === 0) return null;
  const current = items[Math.min(idx, items.length - 1)];
  const rating = Math.max(0, Math.min(5, Math.round(current.rating ?? 5)));
  const hasImage = Boolean(current.imageUrl?.trim());

  return (
    <section
      className="relative overflow-hidden border-y border-[var(--lp-border)] py-24"
      style={{
        backgroundColor:
          "color-mix(in srgb, var(--lp-primary) 6%, var(--lp-bg))",
        backgroundImage:
          "url('/templates/food-spice-market/texture.svg')",
        backgroundRepeat: "repeat",
        backgroundSize: "220px 220px",
      }}
    >
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          backgroundColor:
            "color-mix(in srgb, var(--lp-primary) 4%, transparent)",
        }}
        aria-hidden
      />
      <div className="relative mx-auto min-w-0 max-w-3xl px-4 text-center sm:px-5">
        <EditableText
          as="p"
          blockId={block.id}
          path="heading"
          value={block.heading}
          hideWhenEmpty
          placeholder="Testimonials heading"
          ariaLabel="Testimonials heading"
          className="font-display text-xs uppercase tracking-[0.32em] text-[var(--lp-accent)]"
        />
        <div
          className="pointer-events-none mx-auto mt-4 max-w-full font-display text-[clamp(3.5rem,16vw,9rem)] leading-none text-[var(--lp-accent)]/30 sm:text-[9rem]"
          aria-hidden
        >
          &ldquo;
        </div>
        <div className="relative -mt-8 min-h-[220px]">
          <AnimatePresence mode="wait">
            <motion.blockquote
              key={idx}
              initial={reduced ? false : { opacity: 0, y: 12 }}
              animate={reduced ? undefined : { opacity: 1, y: 0 }}
              exit={reduced ? undefined : { opacity: 0, y: -12 }}
              transition={{ duration: 0.5 }}
              className="relative break-words px-1 font-display text-[clamp(1.25rem,2vw,1.75rem)] font-medium leading-snug text-[var(--lp-text)]"
            >
              <RemoveItemButton blockId={block.id} arrayPath="items" index={idx} />
              <EditableMediaSlot
                blockId={block.id}
                slot="commerce.socialProof"
                label={`Testimonial ${idx + 1} image`}
                src={current.imageUrl?.trim() || null}
                alt=""
                loading="lazy"
                className="mx-auto w-full max-w-2xl shadow-inner"
                urlPath={`items.${idx}.imageUrl`}
                imageIdPath={`items.${idx}.imageTenantImageId`}
                currentImageId={current.imageTenantImageId}
              />
              <EditableText
                as="p"
                blockId={block.id}
                path={`items.${idx}.body`}
                value={current.body}
                hideWhenEmpty
                multiline
                placeholder="Quote"
                ariaLabel={`Testimonial ${idx + 1} quote`}
                className="mt-6 px-1 font-display text-[clamp(1.05rem,1.6vw,1.35rem)] font-medium leading-snug text-[var(--lp-text)]"
              />
              <footer
                className={
                  hasImage && !current.name.trim()
                    ? "hidden"
                    : "mt-8 flex flex-col items-center gap-3"
                }
              >
                <span className="inline-flex items-center gap-3 rounded-full border border-[var(--lp-accent)]/40 bg-[var(--lp-surface)] px-4 py-2 text-sm font-semibold text-[var(--lp-text)] shadow-sm">
                  {!hasImage ? (
                    <span className="flex text-[var(--lp-accent)]">
                      {Array.from({ length: rating }).map((_, i) => (
                        <Star key={i} className="h-3.5 w-3.5 fill-current" />
                      ))}
                    </span>
                  ) : null}
                  <EditableText
                    as="span"
                    blockId={block.id}
                    path={`items.${idx}.name`}
                    value={current.name}
                    hideWhenEmpty
                    placeholder="Name"
                    ariaLabel={`Testimonial ${idx + 1} name`}
                  />
                </span>
              </footer>
            </motion.blockquote>
          </AnimatePresence>
        </div>
        {items.length > 1 ? (
          <div className="mt-10 flex justify-center gap-2">
            {items.map((_, i) => (
              <button
                key={i}
                type="button"
                onClick={() => setIdx(i)}
                aria-label={`Show testimonial ${i + 1}`}
                className={`h-2 rounded-full transition-all ${
                  i === idx
                    ? "w-8 bg-[var(--lp-accent)]"
                    : "w-2 bg-[var(--lp-border)] hover:bg-[var(--lp-accent)]/50"
                }`}
              />
            ))}
          </div>
        ) : null}
        <div className="mt-8 flex justify-center">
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
