"use client";

import { motion } from "framer-motion";
import type { LandingBlock, LandingThemeLocale } from "@/lib/landing-blocks";
import { EditableText } from "@/components/landing-builder/edit/EditableText";
import {
  AddItemButton,
  RemoveItemButton,
} from "@/components/landing-builder/edit/EditableItemControls";
import { useViewFadeMotion } from "./_motion";

export function AuroraMetrics({
  block,
  locale,
  animateEntrance = false,
}: {
  block: Extract<LandingBlock, { type: "metrics" }>;
  locale: LandingThemeLocale;
  animateEntrance?: boolean;
}) {
  const fade = useViewFadeMotion(0, animateEntrance);
  const leading = locale === "bn" ? "var(--lp-leading-bn)" : "var(--lp-leading-en)";

  return (
    <motion.section
      className="relative overflow-hidden border-y border-[var(--lp-border)]"
      style={{
        paddingTop: "var(--lp-section-y)",
        paddingBottom: "var(--lp-section-y)",
        background:
          "linear-gradient(180deg, color-mix(in srgb, var(--lp-primary-50) 65%, var(--lp-bg)) 0%, var(--lp-bg) 100%)",
      }}
      {...fade}
    >
      <div className="mx-auto min-w-0 max-w-6xl px-3 sm:px-4">
        <EditableText
          as="h2"
          blockId={block.id}
          path="heading"
          value={block.heading}
          hideWhenEmpty
          placeholder="Section heading"
          ariaLabel="Metrics heading"
          className="mb-6 break-words px-1 text-center font-bold leading-snug text-[var(--lp-text)] text-balance sm:mb-10"
          style={{ fontSize: "var(--lp-text-2xl)", lineHeight: leading }}
        />
        <div className="grid min-w-0 gap-6 [grid-template-columns:repeat(auto-fit,minmax(min(100%,17rem),1fr))] sm:gap-8">
          {block.items.map((item, i) => (
            <div key={i} className="relative min-w-0 w-full max-w-full text-center">
              <RemoveItemButton blockId={block.id} arrayPath="items" index={i} />
              <p className="flex min-w-0 w-full flex-wrap items-baseline justify-center gap-x-1 font-bold tracking-tight text-[var(--lp-text)]">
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
              </p>
              <EditableText
                as="p"
                blockId={block.id}
                path={`items.${i}.label`}
                value={item.label}
                placeholder="Label"
                ariaLabel={`Metric ${i + 1} label`}
                className="mt-2 break-words font-medium text-[var(--lp-muted)]"
                style={{ fontSize: "var(--lp-text-sm)", lineHeight: leading }}
              />
            </div>
          ))}
        </div>
        <div className="mt-8 flex justify-center">
          <AddItemButton
            blockId={block.id}
            arrayPath="items"
            item={{ value: "0", label: "Metric", suffix: "+" }}
            label="Add metric"
          />
        </div>
      </div>
    </motion.section>
  );
}
