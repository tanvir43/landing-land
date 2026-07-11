"use client";

import type { LandingBlock, LandingThemeLocale } from "@/lib/landing-blocks";
import { EditableText } from "@/components/landing-builder/edit/EditableText";
import { EditableMediaSlot } from "@/components/landing-builder/edit/EditableMediaSlot";
import { useEditController } from "@/components/landing-builder/edit/EditController";
import {
  AddItemButton,
  RemoveItemButton,
} from "@/components/landing-builder/edit/EditableItemControls";
import { lbcChapter, lbcH2, lbcOfferFeaturedW } from "./lbc-layout";
import { LbcSectionShell } from "./LbcSectionShell";
import { lbcChapterLabel, lbcParseOfferBody } from "./lbc-utils";

type Block = Extract<LandingBlock, { type: "package-grid" }>;

export function LbcCollectionOffer({
  block,
  locale,
}: {
  block: Block;
  locale: LandingThemeLocale;
}) {
  const editing = Boolean(useEditController());

  return (
    <LbcSectionShell tone="veil" breath>
      <div data-maslama-vc="collection-offer">
        <p className={lbcChapter}>{lbcChapterLabel(locale, 6)}</p>
        <EditableText
          as="h2"
          blockId={block.id}
          path="heading"
          value={block.heading}
          hideWhenEmpty
          placeholder="Section heading"
          ariaLabel="Collection offer heading"
          className={`${lbcH2} mt-4`}
        />
        <EditableText
          as="p"
          blockId={block.id}
          path="subheading"
          value={block.subheading}
          hideWhenEmpty
          placeholder="Subheading"
          ariaLabel="Collection offer subheading"
          className="mt-3 max-w-lg text-sm font-light text-[var(--lp-muted)]"
        />

        <div className="mt-14 grid gap-8 lg:grid-cols-2 lg:gap-12">
          {block.items.map((item, i) => {
            const { detail, price, note } = lbcParseOfferBody(item.body);
            const featured = i === 0;
            return (
              <article
                key={i}
                className={`relative ${featured ? lbcOfferFeaturedW : ""} ${
                  featured ? "lg:col-span-1" : ""
                } flex flex-col border p-8 sm:p-10 ${
                  featured
                    ? "border-[var(--lp-accent)]/40 bg-[var(--lp-surface)]"
                    : "border-[var(--lp-border)]/50 bg-[var(--lp-surface)]/40"
                }`}
              >
                <RemoveItemButton blockId={block.id} arrayPath="items" index={i} />
                {featured ? (
                  <p className="mb-4 text-[10px] font-semibold uppercase tracking-[0.22em] text-[var(--lp-accent)]">
                    {locale === "bn" ? "সিগনেচার" : "Signature"}
                  </p>
                ) : null}
                <EditableMediaSlot
                  blockId={block.id}
                  slot="commerce.packageCard"
                  label={`Offer ${i + 1} image`}
                  src={item.imageUrl?.trim() || null}
                  alt=""
                  loading="lazy"
                  className="w-full !aspect-[16/10] max-h-48 object-cover"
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
                  placeholder="Offer title"
                  ariaLabel={`Offer ${i + 1} title`}
                  className="mt-6 font-display text-xl font-semibold text-[var(--lp-text)]"
                />
                {editing ? (
                  <EditableText
                    as="p"
                    blockId={block.id}
                    path={`items.${i}.body`}
                    value={item.body}
                    multiline
                    placeholder="Detail, price, note (one per line)"
                    ariaLabel={`Offer ${i + 1} details`}
                    className="mt-3 whitespace-pre-wrap text-sm font-light text-[var(--lp-muted)]"
                  />
                ) : (
                  <>
                    {detail ? (
                      <p className="mt-3 text-sm font-light text-[var(--lp-muted)]">{detail}</p>
                    ) : null}
                    {price ? (
                      <p className="mt-4 font-display text-lg tracking-wide text-[var(--lp-accent)]">
                        {price}
                      </p>
                    ) : null}
                    {note ? <p className="mt-2 text-xs text-[var(--lp-muted)]">{note}</p> : null}
                  </>
                )}
              </article>
            );
          })}
        </div>
        {editing ? (
          <div className="mt-6 flex justify-center">
            <AddItemButton
              blockId={block.id}
              arrayPath="items"
              item={{ title: "New offer", body: "Details\n৳0" }}
              label="Add offer"
            />
          </div>
        ) : null}
      </div>
    </LbcSectionShell>
  );
}
