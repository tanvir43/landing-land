"use client";

import { motion, useReducedMotion } from "framer-motion";
import type { LandingThemeLocale } from "@/lib/landing-blocks";

/**
 * Three-column "Sourced from / Packed in / Trusted since" strip shown
 * right below the hero. The copy is hardcoded per-locale for this PoC —
 * the template itself doesn't expose editable story-strip fields yet.
 */
type Item = { label: string; value: string };

const CONTENT: Record<LandingThemeLocale, Item[]> = {
  en: [
    { label: "Sourced from", value: "Bangladesh highlands" },
    { label: "Packed in", value: "Small hand-sealed batches" },
    { label: "Trusted since", value: "2018" },
  ],
  bn: [
    { label: "সংগ্রহ", value: "বাংলার পাহাড়ি অঞ্চল" },
    { label: "প্যাকেজিং", value: "ছোট ব্যাচে হাতে সিল করা" },
    { label: "বিশ্বস্ত", value: "২০১৮ সাল থেকে" },
  ],
};

function HandDrawnSeparator() {
  return (
    <svg
      className="hidden h-16 w-6 text-[var(--lp-accent)]/60 sm:block"
      viewBox="0 0 24 64"
      fill="none"
      aria-hidden
    >
      <path
        d="M12 2 C 9 18, 15 30, 12 46 C 11 52, 13 56, 12 62"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      <circle cx="12" cy="32" r="1.6" fill="currentColor" />
    </svg>
  );
}

export function StoryStrip({ locale }: { locale: LandingThemeLocale }) {
  const reduced = useReducedMotion();
  const items = CONTENT[locale];

  return (
    <section className="border-y border-[var(--lp-border)] bg-[var(--lp-surface)]">
      <div className="mx-auto flex max-w-5xl flex-col items-center gap-8 px-5 py-10 sm:flex-row sm:justify-between sm:gap-4 sm:py-12">
        {items.map((item, i) => (
          <div
            key={item.label}
            className="flex items-center gap-6 sm:flex-1 sm:justify-between"
          >
            <motion.div
              className="flex-1 text-center sm:text-left"
              initial={reduced ? false : { opacity: 0, y: 12 }}
              whileInView={reduced ? undefined : { opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-10%" }}
              transition={{ duration: 0.5, delay: i * 0.08 }}
            >
              <p className="font-display text-[0.7rem] uppercase tracking-[0.32em] text-[var(--lp-accent)]">
                {item.label}
              </p>
              <p className="mt-1.5 font-display text-xl font-semibold text-[var(--lp-text)]">
                {item.value}
              </p>
            </motion.div>
            {i < items.length - 1 ? <HandDrawnSeparator /> : null}
          </div>
        ))}
      </div>
    </section>
  );
}
