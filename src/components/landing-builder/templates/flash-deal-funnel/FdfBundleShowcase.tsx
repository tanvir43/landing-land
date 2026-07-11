"use client";

import type { LandingBlock, LandingThemeLocale } from "@/lib/landing-blocks";
import { EditableText } from "@/components/landing-builder/edit/EditableText";
import { EditableMediaSlot } from "@/components/landing-builder/edit/EditableMediaSlot";
import {
  AddItemButton,
  RemoveItemButton,
} from "@/components/landing-builder/edit/EditableItemControls";
import { fdfBundleCardW, fdfContainer } from "./fdf-layout";

type PackageGridBlock = Extract<LandingBlock, { type: "package-grid" }>;

export function FdfBundleShowcase({
  block,
  locale = "en",
}: {
  block: PackageGridBlock;
  locale?: LandingThemeLocale;
}) {
  const scrollHint =
    locale === "bn" ? "স্ক্রল করে আরও প্যাক দেখুন" : "Scroll for more picks";

  return (
    <div className="w-full min-w-0 overflow-x-hidden">
      <div className={fdfContainer}>
        <EditableText
          as="h2"
          blockId={block.id}
          path="heading"
          value={block.heading}
          hideWhenEmpty
          placeholder="Bundles heading"
          ariaLabel="Bundles heading"
          className="break-words font-display font-bold tracking-tight text-[var(--lp-text)]"
          style={{ fontSize: "var(--lp-text-2xl)", lineHeight: 1.2 }}
        />
        <EditableText
          as="p"
          blockId={block.id}
          path="subheading"
          value={block.subheading?.trim() || scrollHint}
          placeholder={scrollHint}
          ariaLabel="Bundles subheading"
          className="mt-2 max-w-xl text-sm text-[var(--lp-muted)]"
        />

        <div className="mt-6 flex min-w-0 w-full snap-x snap-mandatory gap-3 overflow-x-auto overscroll-x-contain pb-2 pt-1 [-webkit-overflow-scrolling:touch] sm:gap-4 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {block.items.map((item, i) => (
            <article
              key={i}
              className={`relative snap-start shrink-0 ${fdfBundleCardW} rounded-[var(--lp-radius-lg)] border border-[var(--lp-border)] bg-[var(--lp-surface)] p-3 shadow-sm sm:w-[15.5rem]`}
            >
              <RemoveItemButton blockId={block.id} arrayPath="items" index={i} />
              <EditableMediaSlot
                blockId={block.id}
                slot="commerce.packageCard"
                label={`Bundle ${i + 1} image`}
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
                ariaLabel={`Bundle ${i + 1} title`}
                className="mt-2 line-clamp-3 break-words font-display text-sm font-semibold leading-snug text-[var(--lp-text)] sm:text-base"
              />
              <EditableText
                as="p"
                blockId={block.id}
                path={`items.${i}.body`}
                value={item.body}
                multiline
                placeholder={"Price line\nDetails (one per line)"}
                ariaLabel={`Bundle ${i + 1} details`}
                className="mt-3 whitespace-pre-line text-xs leading-relaxed text-[var(--lp-muted)]"
              />
            </article>
          ))}
        </div>
        <div className="mt-4 flex justify-center">
          <AddItemButton
            blockId={block.id}
            arrayPath="items"
            item={{ title: "New bundle", body: "৳0\nDetails" }}
            label="Add bundle"
          />
        </div>
      </div>
    </div>
  );
}
