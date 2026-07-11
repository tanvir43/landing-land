"use client";

import { motion } from "framer-motion";
import { Layers, Sparkles, Zap } from "lucide-react";
import type { LandingBlock, LandingThemeLocale } from "@/lib/landing-blocks";
import { EditableText } from "@/components/landing-builder/edit/EditableText";
import {
  AddItemButton,
  RemoveItemButton,
} from "@/components/landing-builder/edit/EditableItemControls";
import { useViewFadeMotion } from "./_motion";

const FALLBACK_ICONS = [Zap, Layers, Sparkles] as const;

function FeatureIconGlyph({ icon, index }: { icon?: string; index: number }) {
  if (icon && icon.trim().length > 0 && icon.trim().length <= 6) {
    return (
      <span className="text-2xl leading-none" aria-hidden>
        {icon.trim()}
      </span>
    );
  }
  const Ico = FALLBACK_ICONS[index % FALLBACK_ICONS.length]!;
  return <Ico className="h-6 w-6 text-[var(--lp-primary)]" strokeWidth={1.75} aria-hidden />;
}

export function AuroraFeatures({
  block,
  locale,
  animateEntrance = false,
}: {
  block: Extract<LandingBlock, { type: "feature-grid" }>;
  locale: LandingThemeLocale;
  animateEntrance?: boolean;
}) {
  const fade = useViewFadeMotion(0, animateEntrance);
  const leading = locale === "bn" ? "var(--lp-leading-bn)" : "var(--lp-leading-en)";

  return (
    <motion.section
      id="lp-features"
      className="mx-auto min-w-0 max-w-6xl px-3 sm:px-4"
      style={{ paddingTop: "var(--lp-section-y)", paddingBottom: "var(--lp-section-y)" }}
      {...fade}
    >
      <EditableText
        as="h2"
        blockId={block.id}
        path="heading"
        value={block.heading}
        hideWhenEmpty
        placeholder="Section heading"
        ariaLabel="Features heading"
        className="mb-8 break-words px-1 text-center font-bold tracking-tight text-[var(--lp-text)] text-balance sm:mb-12"
        style={{ fontSize: "var(--lp-text-3xl)", lineHeight: leading }}
      />
      <div className="grid min-w-0 gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-3">
        {block.items.map((item, i) => (
          <article
            key={i}
            className="relative flex min-w-0 flex-col rounded-[var(--lp-radius-lg)] border border-[var(--lp-border)] bg-[var(--lp-surface)] p-5 transition-[transform,box-shadow,border-color] duration-[var(--lp-duration-base)] ease-[var(--lp-ease)] hover:-translate-y-1 hover:border-[var(--lp-primary-200)] sm:p-6"
            style={{ boxShadow: "var(--lp-shadow-sm)" }}
          >
            <RemoveItemButton blockId={block.id} arrayPath="items" index={i} />
            <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-[var(--lp-radius-md)] bg-[var(--lp-primary-50)]">
              <FeatureIconGlyph icon={item.icon} index={i} />
            </div>
            <EditableText
              as="h3"
              blockId={block.id}
              path={`items.${i}.title`}
              value={item.title}
              placeholder="Feature title"
              ariaLabel={`Feature ${i + 1} title`}
              className="break-words font-semibold text-[var(--lp-text)]"
              style={{ fontSize: "var(--lp-text-xl)", lineHeight: leading }}
            />
            <EditableText
              as="p"
              blockId={block.id}
              path={`items.${i}.body`}
              value={item.body}
              multiline
              placeholder="Feature description"
              ariaLabel={`Feature ${i + 1} description`}
              className="mt-2 break-words text-[var(--lp-muted)]"
              style={{ fontSize: "var(--lp-text-sm)", lineHeight: leading }}
            />
          </article>
        ))}
      </div>
      <div className="mt-8 flex justify-center">
        <AddItemButton
          blockId={block.id}
          arrayPath="items"
          item={{ title: "New feature", body: "Description" }}
          label="Add feature"
        />
      </div>
    </motion.section>
  );
}
