"use client";

import { Plus, X } from "lucide-react";
import type { LandingBlock } from "@/lib/landing-blocks";
import type { LandingProduct } from "@/components/landing/types";
import { EditableText } from "@/components/landing-builder/edit/EditableText";
import { EditableMediaSlot } from "@/components/landing-builder/edit/EditableMediaSlot";
import { useEditController } from "@/components/landing-builder/edit/EditController";
import {
  packBlockItemAt,
  packDisplayBody,
  packDisplayIndices,
  packDisplayTitle,
  productDrivesPackVariants,
} from "@/lib/pack-variant-sync";

function defaultNewPackVariant(
  product: LandingProduct,
  locale: "bn" | "en",
): { label: string; price: number } {
  const n = product.variants.length + 1;
  const lastPrice =
    product.variants[product.variants.length - 1]?.price ??
    product.discountPrice ??
    product.price;
  if (locale === "bn") {
    return { label: `${n}টি`, price: lastPrice };
  }
  return { label: n === 1 ? "1 pack" : `${n} packs`, price: lastPrice };
}

/**
 * Pricing / package cards. Title + multiline body + image per card, all
 * inline-editable; cards can be added/removed inline (they lay out side by
 * side and wrap).
 */
export function PackageGridBlock({
  block,
  product,
  locale = "bn",
}: {
  block: Extract<LandingBlock, { type: "package-grid" }>;
  product?: LandingProduct;
  locale?: "bn" | "en";
}) {
  const ctrl = useEditController();
  const editing = Boolean(ctrl);
  const items = block.items;
  const packRows = product ? packDisplayIndices(product, items) : items.map((_, i) => i);
  const variantDriven = Boolean(product && productDrivesPackVariants(product));
  const variantCount = product?.variants.length ?? 0;

  const addPackCard = () => {
    if (!ctrl) return;
    const newItem = { title: "New card", body: "Details\n৳0 / unit\n• Point A" };
    ctrl.addArrayItem(block.id, "items", newItem);
    if (variantDriven && product && ctrl.patchProduct) {
      const nextVariant = defaultNewPackVariant(product, locale);
      ctrl.patchProduct("variants", [...product.variants, nextVariant]);
    }
  };

  const removePackCard = (index: number) => {
    if (!ctrl) return;
    ctrl.removeArrayItem(block.id, "items", index);
    if (variantDriven && product && ctrl.patchProduct && index < product.variants.length) {
      ctrl.patchProduct(
        "variants",
        product.variants.filter((_, i) => i !== index),
      );
    }
  };

  return (
    <section className="mx-auto min-w-0 max-w-6xl px-4 py-12 sm:py-14">
      <EditableText
        as="h2"
        blockId={block.id}
        path="heading"
        value={block.heading}
        hideWhenEmpty
        placeholder="Section heading"
        ariaLabel="Packages heading"
        className={`break-words text-center font-bengali text-2xl font-bold tracking-tight text-[var(--lp-text)] sm:text-3xl ${block.subheading?.trim() ? "mb-2" : "mb-8"}`}
      />
      <EditableText
        as="p"
        blockId={block.id}
        path="subheading"
        value={block.subheading}
        hideWhenEmpty
        placeholder="Sub heading"
        ariaLabel="Packages sub heading"
        className="mb-8 text-center text-sm text-[var(--lp-muted)]"
      />
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-2 lg:gap-6">
        {packRows.map((i) => {
          const blockItem = items[i];
          const synced = product
            ? packBlockItemAt(items, i, product, locale)
            : { title: blockItem?.title ?? "", body: blockItem?.body ?? "" };
          const displayTitle = product
            ? packDisplayTitle(product, i, synced.title)
            : synced.title;
          const displayBody = product
            ? packDisplayBody(synced, i, product, locale)
            : synced.body;
          const isVirtualVariantRow = variantDriven && i >= items.length;
          const titleEditable = editing && (!variantDriven || i >= variantCount);

          return (
            <article
              key={i}
              className="relative flex flex-col rounded-2xl border border-[var(--lp-border)] bg-[var(--lp-surface)] p-5 shadow-sm sm:p-6"
            >
              {!isVirtualVariantRow && editing ? (
                <button
                  type="button"
                  title="Remove"
                  aria-label="Remove item"
                  onClick={(e) => {
                    e.stopPropagation();
                    removePackCard(i);
                  }}
                  className="absolute right-1.5 top-1.5 z-[10] inline-flex h-6 w-6 items-center justify-center rounded-full bg-red-600 text-white shadow-md transition hover:bg-red-700"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              ) : null}
              <EditableMediaSlot
                blockId={block.id}
                slot="commerce.packageCard"
                label={`Card ${i + 1} image`}
                src={blockItem?.imageUrl?.trim() || null}
                alt=""
                loading="lazy"
                className="w-full"
                objectFit={blockItem?.imageObjectFit}
                objectPosition={blockItem?.imageObjectPosition}
                urlPath={`items.${i}.imageUrl`}
                imageIdPath={`items.${i}.imageTenantImageId`}
                fitPath={`items.${i}.imageObjectFit`}
                positionPath={`items.${i}.imageObjectPosition`}
                currentImageId={blockItem?.imageTenantImageId}
              />
              {titleEditable ? (
                <EditableText
                  as="h3"
                  blockId={block.id}
                  path={`items.${i}.title`}
                  value={blockItem?.title ?? ""}
                  placeholder="Card title"
                  ariaLabel={`Card ${i + 1} title`}
                  className="mt-4 break-words font-bengali text-lg font-semibold leading-snug text-[var(--lp-text)] sm:text-xl"
                />
              ) : (
                <h3 className="mt-4 break-words font-bengali text-lg font-semibold leading-snug text-[var(--lp-text)] sm:text-xl">
                  {displayTitle}
                </h3>
              )}
              {editing ? (
                <EditableText
                  as="div"
                  blockId={block.id}
                  path={`items.${i}.body`}
                  value={blockItem?.body ?? ""}
                  multiline
                  placeholder={"Details\n৳0 / unit\n• Point A"}
                  ariaLabel={`Card ${i + 1} details`}
                  className="mt-2 whitespace-pre-wrap break-words text-sm leading-relaxed text-[var(--lp-muted)]"
                />
              ) : (
                <div className="mt-2 whitespace-pre-wrap break-words text-sm leading-relaxed text-[var(--lp-muted)]">
                  {displayBody}
                </div>
              )}
            </article>
          );
        })}
      </div>
      {editing ? (
        <div className="mt-6 flex justify-center">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              addPackCard();
            }}
            className="inline-flex items-center gap-1.5 rounded-lg border border-dashed border-emerald-400 bg-emerald-50/60 px-3 py-2 text-xs font-semibold text-emerald-700 transition hover:bg-emerald-100"
          >
            <Plus className="h-3.5 w-3.5" />
            Add card
          </button>
        </div>
      ) : null}
    </section>
  );
}
