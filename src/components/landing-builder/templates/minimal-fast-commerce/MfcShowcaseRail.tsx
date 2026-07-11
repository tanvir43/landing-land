"use client";

import type { LandingBlock } from "@/lib/landing-blocks";
import { EditableText } from "@/components/landing-builder/edit/EditableText";
import { EditableMediaSlot } from "@/components/landing-builder/edit/EditableMediaSlot";
import {
  AddItemButton,
  RemoveItemButton,
} from "@/components/landing-builder/edit/EditableItemControls";

type PackageGridBlock = Extract<LandingBlock, { type: "package-grid" }>;

/**
 * Horizontal snap rail — shelf scan, not a centered card grid.
 */
export function MfcShowcaseRail({ block }: { block: PackageGridBlock }) {
  return (
    <div className="w-full min-w-0 max-w-full">
      <div className="mx-auto min-w-0 max-w-6xl px-3 sm:px-6">
        <div className="flex min-w-0 items-end justify-between gap-4">
          <div className="min-w-0 flex-1">
            <EditableText
              as="h2"
              blockId={block.id}
              path="heading"
              value={block.heading}
              hideWhenEmpty
              placeholder="Section heading"
              ariaLabel="Showcase heading"
              className="min-w-0 break-words font-display font-bold tracking-tight text-[var(--lp-text)]"
              style={{ fontSize: "var(--lp-text-xl)" }}
            />
            {!block.heading?.trim() ? <span className="sr-only">Products</span> : null}
            <EditableText
              as="p"
              blockId={block.id}
              path="subheading"
              value={block.subheading}
              hideWhenEmpty
              placeholder="Subheading"
              ariaLabel="Showcase subheading"
              className="mt-1 text-sm text-[var(--lp-muted)]"
            />
          </div>
        </div>
        <div className="mt-4 flex min-w-0 w-full snap-x snap-mandatory gap-3 overflow-x-auto overscroll-x-contain pb-2 pt-1 touch-pan-x [-webkit-overflow-scrolling:touch] sm:gap-4 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {block.items.map((item, i) => (
              <article
                key={i}
                className={`relative snap-start shrink-0 ${i % 2 === 1 ? "md:translate-y-3" : ""} w-[min(17.5rem,85%)] rounded-[var(--lp-radius-lg)] border border-[var(--lp-border)] bg-[var(--lp-surface)] p-3 shadow-sm sm:w-[15.5rem]`}
              >
              <RemoveItemButton blockId={block.id} arrayPath="items" index={i} />
              <EditableMediaSlot
                blockId={block.id}
                slot="commerce.packageCard"
                label={`Product card ${i + 1} image`}
                src={item.imageUrl?.trim() || null}
                alt=""
                loading="lazy"
                className="w-full"
                objectFit={item.imageObjectFit}
                objectPosition={item.imageObjectPosition}
                urlPath={`items.${i}.imageUrl`}
                imageIdPath={`items.${i}.imageTenantImageId`}
                fitPath={`items.${i}.imageObjectFit`}
                positionPath={`items.${i}.imageObjectPosition`}
                currentImageId={item.imageTenantImageId}
              />
              <EditableText
                as="h3"
                blockId={block.id}
                path={`items.${i}.title`}
                value={item.title}
                placeholder="Product name"
                ariaLabel={`Product card ${i + 1} name`}
                className="mt-2 line-clamp-2 break-words font-display text-sm font-semibold leading-snug text-[var(--lp-text)] sm:text-base"
              />
              <EditableText
                as="p"
                blockId={block.id}
                path={`items.${i}.body`}
                value={item.body}
                multiline
                placeholder="Price, description, bullets (one per line)"
                ariaLabel={`Product card ${i + 1} details`}
                className="mt-2 min-h-[2.75rem] whitespace-pre-wrap break-words text-xs leading-relaxed text-[var(--lp-muted)]"
              />
              </article>
            ))}
        </div>
        <div className="mt-4 flex justify-center">
          <AddItemButton
            blockId={block.id}
            arrayPath="items"
            item={{ title: "New product", body: "৳0\nDetails" }}
            label="Add bundle"
          />
        </div>
      </div>
    </div>
  );
}
