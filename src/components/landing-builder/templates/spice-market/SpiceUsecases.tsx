"use client";

import { useRef } from "react";
import {
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from "framer-motion";
import type { LandingBlock } from "@/lib/landing-blocks";
import { useHeavyMotionEnabled } from "./_motion";

const IMAGE_FILES = [
  "usecase-daily.jpg",
  "usecase-festive.jpg",
  "usecase-gift.jpg",
];

/**
 * Single editorial row in the use-cases section. Alternates image-left /
 * image-right based on index, clips the photo with a subtle ragged
 * polygon, and applies a vertical parallax via `useScroll` — disabled
 * when the user prefers reduced motion.
 */
function UsecaseRow({
  item,
  index,
  imageFile,
}: {
  item: { title: string; body: string };
  index: number;
  imageFile: string;
}) {
  const reduced = useReducedMotion();
  // Parallax is desktop-only — on mobile it competes with native scroll
  // and frequently introduces stutter on lower-end devices.
  const parallax = useHeavyMotionEnabled();
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });
  const y = useTransform(
    scrollYProgress,
    [0, 1],
    parallax ? [-40, 40] : [0, 0],
  );
  const isRight = index % 2 === 1;

  return (
    <div
      ref={ref}
      className="grid items-center gap-10 md:grid-cols-2 md:gap-16"
    >
      <motion.div
        className={isRight ? "md:order-2" : ""}
        initial={reduced ? false : { opacity: 0, x: isRight ? 40 : -40 }}
        whileInView={reduced ? undefined : { opacity: 1, x: 0 }}
        viewport={{ once: true, margin: "-10%" }}
        transition={{ duration: 0.7 }}
      >
        <div
          className="relative overflow-hidden"
          style={{
            aspectRatio: "4 / 5",
            borderRadius: "var(--lp-radius-lg)",
            clipPath: "polygon(2% 6%, 98% 2%, 100% 94%, 4% 98%)",
            boxShadow: "var(--lp-shadow-soft)",
            backgroundColor:
              "color-mix(in srgb, var(--lp-primary) 14%, var(--lp-surface-alt))",
          }}
        >
          <motion.div
            className="absolute inset-[-12%]"
            style={{
              y,
              backgroundImage: `url('/templates/food-spice-market/${imageFile}')`,
              backgroundSize: "cover",
              backgroundPosition: "center",
            }}
          />
        </div>
      </motion.div>
      <motion.div
        className={isRight ? "md:order-1" : ""}
        initial={reduced ? false : { opacity: 0, y: 24 }}
        whileInView={reduced ? undefined : { opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-10%" }}
        transition={{ duration: 0.7, delay: 0.1 }}
      >
        <p className="font-display text-xs uppercase tracking-[0.32em] text-[var(--lp-accent)]">
          {String(index + 1).padStart(2, "0")}
        </p>
        <h3 className="mt-3 font-display text-[clamp(1.75rem,2.5vw,2.5rem)] font-semibold leading-[1.1] text-[var(--lp-text)]">
          {item.title}
        </h3>
        <p className="mt-5 max-w-md text-base leading-relaxed text-[var(--lp-muted)]">
          {item.body}
        </p>
      </motion.div>
    </div>
  );
}

export function SpiceUsecases({
  block,
}: {
  block: Extract<LandingBlock, { type: "usecases" }>;
}) {
  return (
    <section className="mx-auto max-w-5xl px-5 py-20">
      {block.heading ? (
        <div className="mb-16 max-w-2xl">
          <span className="block h-px w-12 bg-[var(--lp-accent)]" aria-hidden />
          <h2 className="mt-3 font-display text-[clamp(1.8rem,3vw,2.75rem)] font-semibold leading-tight text-[var(--lp-text)]">
            {block.heading}
          </h2>
        </div>
      ) : null}
      <div className="space-y-24">
        {block.items.map((item, i) => (
          <UsecaseRow
            key={`${item.title}-${i}`}
            item={item}
            index={i}
            imageFile={IMAGE_FILES[i % IMAGE_FILES.length]}
          />
        ))}
      </div>
    </section>
  );
}
