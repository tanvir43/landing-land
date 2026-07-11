"use client";

import { motion, useReducedMotion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import type { LandingBlock } from "@/lib/landing-blocks";
import { blockCtaButtonStyle } from "@/lib/cta-button-style";
import { EditableText } from "@/components/landing-builder/edit/EditableText";

/**
 * Full-bleed closing CTA band with a warm primary→darker-primary→accent
 * gradient, optional paper texture wash, and a pill CTA that mirrors
 * the hero's styling for visual continuity.
 */
export function SpiceCta({
  block,
  checkoutAnchorId,
}: {
  block: Extract<LandingBlock, { type: "cta" }>;
  checkoutAnchorId: string | null;
}) {
  const reduced = useReducedMotion();
  const href = checkoutAnchorId ? `#checkout-${checkoutAnchorId}` : "#";
  const btnColors = blockCtaButtonStyle(block);

  return (
    <section
      className="relative overflow-hidden py-24 text-center"
      style={{
        backgroundImage:
          "linear-gradient(135deg, var(--lp-primary) 0%, color-mix(in srgb, var(--lp-primary) 55%, #1a0a05) 60%, color-mix(in srgb, var(--lp-accent) 35%, var(--lp-primary)) 100%)",
        color: "var(--lp-primary-ink)",
      }}
    >
      <div
        className="pointer-events-none absolute inset-0 opacity-25"
        style={{
          backgroundImage:
            "url('/templates/food-spice-market/texture.svg')",
          backgroundRepeat: "repeat",
          backgroundSize: "260px 260px",
        }}
        aria-hidden
      />
      <motion.div
        className="relative mx-auto min-w-0 max-w-3xl px-4 sm:px-5"
        initial={reduced ? false : { opacity: 0, y: 24 }}
        whileInView={reduced ? undefined : { opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-15%" }}
        transition={{ duration: 0.6 }}
      >
        <EditableText
          as="h2"
          blockId={block.id}
          path="heading"
          value={block.heading}
          placeholder="CTA heading"
          ariaLabel="CTA heading"
          className="break-words font-display text-[clamp(1.5rem,4vw+0.5rem,3.5rem)] font-semibold leading-[1.05]"
        />
        <EditableText
          as="p"
          blockId={block.id}
          path="body"
          value={block.body}
          hideWhenEmpty
          multiline
          placeholder="Supporting text"
          ariaLabel="CTA body"
          className="mx-auto mt-5 max-w-xl break-words text-lg opacity-90"
        />
        <div className="mt-10 flex w-full justify-center">
          <a
            href={href}
            className={`group inline-flex w-full max-w-sm items-center justify-center gap-2 rounded-full px-6 py-3.5 text-sm font-semibold uppercase tracking-wider shadow-[0_24px_48px_-20px_rgba(0,0,0,0.5)] transition hover:-translate-y-0.5 sm:w-auto sm:max-w-none sm:px-8 ${
              btnColors ? "" : "bg-[var(--lp-accent)] text-[var(--lp-accent-ink)]"
            }`}
            style={btnColors}
          >
            <EditableText
              as="span"
              blockId={block.id}
              path="ctaLabel"
              value={block.ctaLabel}
              placeholder="Button label"
              ariaLabel="CTA button label"
            />
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
          </a>
        </div>
      </motion.div>
    </section>
  );
}
