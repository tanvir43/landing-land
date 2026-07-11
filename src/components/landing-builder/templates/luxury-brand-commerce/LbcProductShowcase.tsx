"use client";

import { motion, useReducedMotion } from "framer-motion";
import type { LandingBlock, LandingThemeLocale } from "@/lib/landing-blocks";
import { EditableText } from "@/components/landing-builder/edit/EditableText";
import { EditableMediaSlot } from "@/components/landing-builder/edit/EditableMediaSlot";
import {
  AddItemButton,
  RemoveItemButton,
} from "@/components/landing-builder/edit/EditableItemControls";
import { lbcChapter, lbcH2, lbcShowcaseCardW } from "./lbc-layout";
import { LbcSectionShell } from "./LbcSectionShell";
import { lbcChapterLabel } from "./lbc-utils";

type Block = Extract<LandingBlock, { type: "package-grid" }>;

export function LbcProductShowcase({
  block,
  locale,
}: {
  block: Block;
  locale: LandingThemeLocale;
}) {
  const reduced = useReducedMotion();

  return (
    <LbcSectionShell tone="canvas" breath bleed>
      <div className="px-4 sm:px-6 lg:px-8" data-maslama-vc="product-showcase">
        <p className={lbcChapter}>{lbcChapterLabel(locale, 2)}</p>
        <EditableText
          as="h2"
          blockId={block.id}
          path="heading"
          value={block.heading}
          hideWhenEmpty
          placeholder="Section heading"
          ariaLabel="Product showcase heading"
          className={`${lbcH2} mt-4`}
        />
        <EditableText
          as="p"
          blockId={block.id}
          path="subheading"
          value={block.subheading}
          hideWhenEmpty
          placeholder="Subheading"
          ariaLabel="Product showcase subheading"
          className="mt-3 max-w-xl text-sm font-light text-[var(--lp-muted)]"
        />

        <div className="mt-12 flex min-w-0 snap-x snap-mandatory gap-6 overflow-x-auto overscroll-x-contain pb-4 [-webkit-overflow-scrolling:touch] [scrollbar-width:none] md:gap-8 [&::-webkit-scrollbar]:hidden">
          {block.items.map((item, i) => (
            <motion.article
              key={i}
              className={`relative ${lbcShowcaseCardW} shrink-0 snap-center`}
              initial={reduced ? false : { opacity: 0, y: 16 }}
              whileInView={reduced ? undefined : { opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-8%" }}
              transition={{ delay: i * 0.08, duration: 0.45, ease: "easeOut" }}
            >
              <RemoveItemButton blockId={block.id} arrayPath="items" index={i} />
              <div className="group relative overflow-hidden border border-[var(--lp-border)]/50 bg-[var(--lp-surface)]/40">
                <EditableMediaSlot
                  blockId={block.id}
                  slot="commerce.packageCard"
                  label={`Product ${i + 1} image`}
                  src={item.imageUrl?.trim() || null}
                  alt=""
                  loading="lazy"
                  className="w-full !aspect-[3/4] transition duration-700 group-hover:scale-[1.02]"
                  objectFit={item.imageObjectFit}
                  objectPosition={item.imageObjectPosition}
                  urlPath={`items.${i}.imageUrl`}
                  imageIdPath={`items.${i}.imageTenantImageId`}
                  fitPath={`items.${i}.imageObjectFit`}
                  positionPath={`items.${i}.imageObjectPosition`}
                  currentImageId={item.imageTenantImageId}
                />
                <div
                  className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[var(--lp-bg)]/90 via-transparent to-transparent"
                  aria-hidden
                />
                <div className="absolute bottom-0 left-0 right-0 p-5 sm:p-6">
                  <p className="text-[10px] font-medium uppercase tracking-[0.2em] text-[var(--lp-accent)]">
                    {String(i + 1).padStart(2, "0")}
                  </p>
                  <EditableText
                    as="h3"
                    blockId={block.id}
                    path={`items.${i}.title`}
                    value={item.title}
                    placeholder="Product name"
                    ariaLabel={`Product ${i + 1} title`}
                    className="mt-2 font-display text-lg font-semibold leading-snug text-[var(--lp-text)]"
                  />
                  <EditableText
                    as="p"
                    blockId={block.id}
                    path={`items.${i}.body`}
                    value={item.body}
                    multiline
                    placeholder="Description"
                    ariaLabel={`Product ${i + 1} description`}
                    className="mt-2 whitespace-pre-wrap text-sm font-light leading-relaxed text-[var(--lp-muted)]"
                  />
                </div>
              </div>
            </motion.article>
          ))}
        </div>
        <div className="mt-6 flex justify-center">
          <AddItemButton
            blockId={block.id}
            arrayPath="items"
            item={{ title: "New product", body: "Description" }}
            label="Add product"
          />
        </div>
      </div>
    </LbcSectionShell>
  );
}
