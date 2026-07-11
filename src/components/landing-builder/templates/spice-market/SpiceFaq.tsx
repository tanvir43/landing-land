"use client";

import { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Minus, Plus } from "lucide-react";
import type { LandingBlock } from "@/lib/landing-blocks";
import { EditableText } from "@/components/landing-builder/edit/EditableText";
import {
  AddItemButton,
  RemoveItemButton,
} from "@/components/landing-builder/edit/EditableItemControls";

function FaqRow({
  blockId,
  index,
  q,
  a,
  open,
  onToggle,
}: {
  blockId: string;
  index: number;
  q: string;
  a: string;
  open: boolean;
  onToggle: () => void;
}) {
  const reduced = useReducedMotion();
  return (
    <div className="relative border-b border-[var(--lp-accent)]/30">
      <RemoveItemButton blockId={blockId} arrayPath="items" index={index} />
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={open}
        className="flex w-full items-center justify-between gap-4 py-6 text-left"
      >
        <EditableText
          as="span"
          blockId={blockId}
          path={`items.${index}.q`}
          value={q}
          placeholder="Question"
          ariaLabel={`FAQ ${index + 1} question`}
          className="font-display text-lg font-semibold text-[var(--lp-text)]"
        />
        <span className="flex h-9 w-9 flex-none items-center justify-center rounded-full border border-[var(--lp-accent)]/40 text-[var(--lp-accent)] transition group-hover:bg-[var(--lp-accent)]/10">
          {open ? (
            <Minus className="h-4 w-4" />
          ) : (
            <Plus className="h-4 w-4" />
          )}
        </span>
      </button>
      <AnimatePresence initial={false}>
        {open ? (
          <motion.div
            key="body"
            initial={reduced ? false : { height: 0, opacity: 0 }}
            animate={reduced ? undefined : { height: "auto", opacity: 1 }}
            exit={reduced ? undefined : { height: 0, opacity: 0 }}
            transition={{ duration: 0.32, ease: "easeInOut" }}
            className="overflow-hidden"
          >
            <EditableText
              as="p"
              blockId={blockId}
              path={`items.${index}.a`}
              value={a}
              multiline
              placeholder="Answer"
              ariaLabel={`FAQ ${index + 1} answer`}
              className="pb-6 pr-12 text-base leading-relaxed text-[var(--lp-muted)]"
            />
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}

export function SpiceFaq({
  block,
}: {
  block: Extract<LandingBlock, { type: "faq" }>;
}) {
  const [openIdx, setOpenIdx] = useState<number | null>(0);
  return (
    <section className="mx-auto max-w-3xl px-5 py-20">
      <div className="mb-12">
        <span className="block h-px w-12 bg-[var(--lp-accent)]" aria-hidden />
        <EditableText
          as="h2"
          blockId={block.id}
          path="heading"
          value={block.heading}
          hideWhenEmpty
          placeholder="FAQ heading"
          ariaLabel="FAQ heading"
          className="mt-3 font-display text-[clamp(1.8rem,3vw,2.75rem)] font-semibold leading-tight text-[var(--lp-text)]"
        />
      </div>
      <div className="border-t border-[var(--lp-accent)]/30">
        {block.items.map((item, i) => (
          <FaqRow
            key={i}
            blockId={block.id}
            index={i}
            q={item.q}
            a={item.a}
            open={openIdx === i}
            onToggle={() => setOpenIdx(openIdx === i ? null : i)}
          />
        ))}
      </div>
      <div className="mt-8 flex justify-center">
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
