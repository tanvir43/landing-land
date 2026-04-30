"use client";

import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import type { LandingBlock, LandingThemeLocale } from "@/lib/landing-blocks";
import { useViewFadeMotion } from "./_motion";

function CategoryChip({
  label,
  active,
  onClick,
}: {
  label: string;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="max-w-full break-words rounded-full border px-3 py-1.5 text-center font-semibold transition-[background,border-color,color,transform] duration-[var(--lp-duration-fast)] ease-[var(--lp-ease)] sm:px-4"
      style={{
        fontSize: "var(--lp-text-sm)",
        borderColor: active ? "var(--lp-primary)" : "var(--lp-border)",
        background: active ? "var(--lp-primary)" : "var(--lp-surface)",
        color: active ? "var(--lp-primary-ink)" : "var(--lp-text)",
        transform: active ? "scale(1.02)" : undefined,
      }}
    >
      {label}
    </button>
  );
}

export function AuroraIntegrations({
  block,
  locale,
}: {
  block: Extract<LandingBlock, { type: "integrations" }>;
  locale: LandingThemeLocale;
}) {
  const fade = useViewFadeMotion();
  const leading = locale === "bn" ? "var(--lp-leading-bn)" : "var(--lp-leading-en)";
  const allLabel = locale === "bn" ? "সব" : "All";

  const categories = useMemo(() => {
    const authored = block.categories ?? [];
    const derived = new Set<string>();
    for (const it of block.items) {
      if (it.category) derived.add(it.category);
    }
    const ordered: string[] = [];
    const seen = new Set<string>();
    for (const c of authored) {
      if (!seen.has(c) && derived.has(c)) {
        ordered.push(c);
        seen.add(c);
      }
    }
    for (const c of Array.from(derived)) {
      if (!seen.has(c)) {
        ordered.push(c);
        seen.add(c);
      }
    }
    return ordered;
  }, [block.categories, block.items]);

  const [active, setActive] = useState<string | null>(null);
  const visible = active ? block.items.filter((it) => it.category === active) : block.items;

  return (
    <motion.section
      className="mx-auto min-w-0 max-w-6xl px-3 sm:px-4"
      style={{ paddingTop: "var(--lp-section-y)", paddingBottom: "var(--lp-section-y)" }}
      {...fade}
    >
      {block.heading ? (
        <h2
          className="mb-6 break-words px-1 text-center font-bold text-[var(--lp-text)] text-balance sm:mb-8"
          style={{ fontSize: "var(--lp-text-3xl)", lineHeight: leading }}
        >
          {block.heading}
        </h2>
      ) : null}

      {categories.length > 0 ? (
        <div
          role="tablist"
          aria-label="Integration categories"
          className="mb-10 flex flex-wrap justify-center gap-2"
        >
          <CategoryChip label={allLabel} active={active === null} onClick={() => setActive(null)} />
          {categories.map((c) => (
            <CategoryChip key={c} label={c} active={active === c} onClick={() => setActive(c)} />
          ))}
        </div>
      ) : null}

      <div className="grid min-w-0 grid-cols-2 gap-2 sm:grid-cols-3 sm:gap-3 md:grid-cols-4 lg:grid-cols-6">
        {visible.map((item, i) => (
          <div
            key={`${item.name}-${i}`}
            className="flex min-w-0 aspect-square flex-col items-center justify-center gap-1.5 rounded-[var(--lp-radius-md)] border border-[var(--lp-border)] bg-[var(--lp-surface)] p-2 text-center transition-[transform,box-shadow,border-color] duration-[var(--lp-duration-base)] ease-[var(--lp-ease)] hover:-translate-y-1 hover:border-[var(--lp-primary-300)] sm:gap-2 sm:p-4"
            style={{ boxShadow: "var(--lp-shadow-sm)" }}
          >
            {item.imageUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={item.imageUrl} alt={item.name} loading="lazy" className="h-10 w-10 object-contain" />
            ) : (
              <div
                className="flex h-10 w-10 items-center justify-center rounded-[var(--lp-radius-sm)] bg-[var(--lp-primary-50)] font-bold text-[var(--lp-primary-700)]"
                style={{ fontSize: "var(--lp-text-lg)" }}
                aria-hidden
              >
                {item.name.charAt(0).toUpperCase()}
              </div>
            )}
            <div className="line-clamp-2 w-full min-w-0 break-words px-0.5 text-xs font-medium text-[var(--lp-text)] sm:text-sm">
              {item.name}
            </div>
          </div>
        ))}
      </div>
    </motion.section>
  );
}
