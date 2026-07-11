"use client";

import type { LandingBlock, LandingThemeLocale } from "@/lib/landing-blocks";
import { EditableText } from "@/components/landing-builder/edit/EditableText";
import { EditableMediaSlot } from "@/components/landing-builder/edit/EditableMediaSlot";
import {
  AddItemButton,
  RemoveItemButton,
} from "@/components/landing-builder/edit/EditableItemControls";
import { SltrSectionShell } from "./SltrSectionShell";

type Block = Extract<LandingBlock, { type: "package-grid" }>;

function slotForIndex(i: number): "sltr.showcase.panorama" | "commerce.packageCard" {
  return i % 2 === 0 ? "sltr.showcase.panorama" : "commerce.packageCard";
}

/**
 * Product showcase — staggered editorial frames; avoids equal-height card grids.
 */
export function SltrEditorialShowcase({
  block,
  locale,
}: {
  block: Block;
  locale: LandingThemeLocale;
}) {
  const items = block.items;
  const leading = locale === "bn" ? "var(--lp-leading-bn)" : "var(--lp-leading-en)";

  return (
    <SltrSectionShell tone="paper">
      <div className="md:flex md:flex-wrap md:items-end md:justify-between md:gap-6">
        <EditableText
          as="h2"
          blockId={block.id}
          path="heading"
          value={block.heading}
          hideWhenEmpty
          placeholder="Section heading"
          ariaLabel="Showcase heading"
          className="max-w-xl font-display text-2xl font-semibold tracking-tight text-[var(--lp-text)] sm:text-3xl"
          style={{ lineHeight: locale === "bn" ? 1.2 : 1.1 }}
        />
        <EditableText
          as="p"
          blockId={block.id}
          path="subheading"
          value={block.subheading}
          hideWhenEmpty
          placeholder="Subheading"
          ariaLabel="Showcase subheading"
          className="mt-3 max-w-md text-[var(--lp-muted)] md:mt-0 md:text-right"
          style={{ fontSize: "var(--lp-text-sm)", lineHeight: leading }}
        />
      </div>

      <div className="mt-12 space-y-14 sm:mt-14 sm:space-y-16 md:space-y-20">
        {items.map((item, i) => {
          const img = item.imageUrl?.trim();
          const isWide = i % 2 === 0;
          const reverse = i % 2 === 1;
          return (
            <article key={i} className="relative grid gap-6 md:grid-cols-12 md:items-center md:gap-10">
              <RemoveItemButton blockId={block.id} arrayPath="items" index={i} />
              <div
                className={
                  reverse
                    ? `min-w-0 md:col-span-7 md:col-start-6 ${isWide ? "" : "md:translate-y-3"}`
                    : `min-w-0 md:col-span-7 md:col-start-1 ${isWide ? "" : "md:translate-y-3"}`
                }
              >
                <EditableMediaSlot
                  blockId={block.id}
                  slot={slotForIndex(i)}
                  label={`Product ${i + 1} image`}
                  src={img || null}
                  alt=""
                  className="w-full"
                  objectFit={item.imageObjectFit}
                  objectPosition={item.imageObjectPosition}
                  urlPath={`items.${i}.imageUrl`}
                  imageIdPath={`items.${i}.imageTenantImageId`}
                  fitPath={`items.${i}.imageObjectFit`}
                  positionPath={`items.${i}.imageObjectPosition`}
                  currentImageId={item.imageTenantImageId}
                />
              </div>
              <div
                className={
                  reverse
                    ? "flex min-w-0 flex-col justify-center md:col-span-5 md:col-start-1 md:row-start-1 md:-translate-y-1"
                    : "flex min-w-0 flex-col justify-center md:col-span-5 md:col-start-8"
                }
              >
                <EditableText
                  as="h3"
                  blockId={block.id}
                  path={`items.${i}.title`}
                  value={item.title}
                  placeholder="Product name"
                  ariaLabel={`Product ${i + 1} name`}
                  className="font-display text-xl font-semibold text-[var(--lp-text)] sm:text-2xl"
                />
                <EditableText
                  as="p"
                  blockId={block.id}
                  path={`items.${i}.body`}
                  value={item.body}
                  multiline
                  placeholder="Price, description (one per line)"
                  ariaLabel={`Product ${i + 1} details`}
                  className="mt-3 max-w-prose whitespace-pre-line text-[var(--lp-muted)]"
                  style={{ fontSize: "var(--lp-text-base)", lineHeight: leading }}
                />
              </div>
            </article>
          );
        })}
      </div>
      <div className="mt-8 flex justify-center">
        <AddItemButton
          blockId={block.id}
          arrayPath="items"
          item={{ title: "New product", body: "Details" }}
          label="Add product"
        />
      </div>
    </SltrSectionShell>
  );
}
