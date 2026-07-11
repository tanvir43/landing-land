"use client";

import type { LandingBlock, LandingThemeLocale } from "@/lib/landing-blocks";
import { Check } from "lucide-react";
import { EditableText } from "@/components/landing-builder/edit/EditableText";
import { EditableMediaSlot } from "@/components/landing-builder/edit/EditableMediaSlot";
import { useEditController } from "@/components/landing-builder/edit/EditController";
import {
  AddItemButton,
  RemoveItemButton,
} from "@/components/landing-builder/edit/EditableItemControls";
import { stcFrame, stcGutter, stcImageFrame, stcMax } from "./stc-layout";
import { StcSectionShell } from "./StcSectionShell";
import { stcCommercialIndex, stcProofSectionEyebrow, stcSpecLines } from "./stc-utils";

type Block = Extract<LandingBlock, { type: "package-grid" }>;

/**
 * Proof-focused product showcase — alternating spec / figure rows, spec bullets per SKU.
 */
export function StcProofProductShowcase({
  block,
  locale,
}: {
  block: Block;
  locale: LandingThemeLocale;
}) {
  const leading = locale === "bn" ? "var(--lp-leading-bn)" : "var(--lp-leading-en)";
  const items = block.items;
  const ctrl = useEditController();
  const editing = Boolean(ctrl);

  if (!items.length && !editing) return null;

  return (
    <StcSectionShell tone="panel">
      <div className={`${stcMax} ${stcGutter} @container`}>
        <header className="@md:flex @md:flex-wrap @md:items-end @md:justify-between @md:gap-6">
          <div className="min-w-0">
            <p className="font-display text-[11px] font-medium uppercase tracking-[0.18em] text-[var(--lp-accent)]">
              <span className="text-[var(--lp-muted)]">{stcCommercialIndex(locale, 0)}</span>
              <span className="mx-2 text-[var(--lp-border)]" aria-hidden>
                /
              </span>
              <EditableText
                as="span"
                blockId={block.id}
                path="sectionEyebrow"
                value={block.sectionEyebrow?.trim() || stcProofSectionEyebrow(locale)}
                placeholder={stcProofSectionEyebrow(locale)}
                ariaLabel="Section tag"
              />
            </p>
            <EditableText
              as="h2"
              blockId={block.id}
              path="heading"
              value={block.heading}
              hideWhenEmpty
              placeholder="Section heading"
              ariaLabel="Proof heading"
              className="mt-3 max-w-2xl font-display text-2xl font-semibold tracking-tight text-[var(--lp-text)] sm:text-3xl"
              style={{ lineHeight: locale === "bn" ? 1.22 : 1.12 }}
            />
          </div>
          <EditableText
            as="p"
            blockId={block.id}
            path="subheading"
            value={block.subheading}
            hideWhenEmpty
            placeholder="Subheading"
            ariaLabel="Proof subheading"
            className="mt-3 max-w-md text-[var(--lp-muted)] @md:mt-0 @md:text-right"
            style={{ fontSize: "var(--lp-text-sm)", lineHeight: leading }}
          />
        </header>

        <div className="mt-10 space-y-8 sm:mt-12 sm:space-y-10 md:space-y-14">
          {items.map((item, i) => {
            const img = item.imageUrl?.trim();
            const reverse = i % 2 === 1;
            const specs = stcSpecLines(item.body);
            const indexLabel = item.icon?.trim() || stcCommercialIndex(locale, i);

            return (
              <article
                key={i}
                className={`relative ${stcFrame} overflow-hidden @md:border-0 @md:bg-transparent`}
              >
                <RemoveItemButton blockId={block.id} arrayPath="items" index={i} />
                <div className="flex flex-col @md:grid @md:grid-cols-12 @md:items-center @md:gap-10">
                  <div
                    className={
                      reverse
                        ? "min-w-0 px-5 py-5 @md:col-span-5 @md:col-start-8 @md:px-0 @md:py-0 @md:row-start-1"
                        : "min-w-0 px-5 py-5 @md:col-span-5 @md:col-start-1 @md:px-0 @md:py-0"
                    }
                  >
                    <EditableText
                      as="p"
                      blockId={block.id}
                      path={`items.${i}.icon`}
                      value={indexLabel}
                      placeholder={stcCommercialIndex(locale, i)}
                      ariaLabel={`Product ${i + 1} index`}
                      className="font-display text-[11px] font-medium uppercase tracking-[0.18em] text-[var(--lp-muted)]"
                    />
                    <EditableText
                      as="h3"
                      blockId={block.id}
                      path={`items.${i}.title`}
                      value={item.title}
                      placeholder="Product name"
                      ariaLabel={`Product ${i + 1} name`}
                      className="mt-2 font-display text-lg font-semibold text-[var(--lp-text)] sm:text-xl"
                    />
                    {editing ? (
                      <EditableText
                        as="p"
                        blockId={block.id}
                        path={`items.${i}.body`}
                        value={item.body}
                        multiline
                        placeholder="Specs (one per line)"
                        ariaLabel={`Product ${i + 1} specs`}
                        className="mt-4 whitespace-pre-wrap text-[var(--lp-muted)]"
                        style={{ fontSize: "var(--lp-text-sm)", lineHeight: leading }}
                      />
                    ) : specs.length > 0 ? (
                      <ul className="mt-4 space-y-2.5">
                        {specs.map((line, si) => (
                          <li key={si} className="flex gap-2.5 text-[var(--lp-muted)]">
                            <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-[var(--lp-accent)]/35 bg-[var(--lp-surface-alt)] text-[var(--lp-accent)]">
                              <Check className="h-3 w-3" strokeWidth={2.5} aria-hidden />
                            </span>
                            <span
                              className="min-w-0 flex-1"
                              style={{ fontSize: "var(--lp-text-sm)", lineHeight: leading }}
                            >
                              {line}
                            </span>
                          </li>
                        ))}
                      </ul>
                    ) : null}
                  </div>

                  <div
                    className={
                      reverse
                        ? `mx-5 mb-5 min-h-0 @md:col-span-6 @md:col-start-1 @md:row-start-1 @md:mx-0 @md:mb-0 ${stcImageFrame}`
                        : `mx-5 mb-5 min-h-0 @md:col-span-6 @md:col-start-7 @md:mx-0 @md:mb-0 ${stcImageFrame}`
                    }
                  >
                    <EditableMediaSlot
                      blockId={block.id}
                      slot="stc.proof.figure"
                      label={`Product ${i + 1} image`}
                      src={img || null}
                      alt=""
                      className="h-full w-full"
                      objectFit={item.imageObjectFit}
                      objectPosition={item.imageObjectPosition}
                      urlPath={`items.${i}.imageUrl`}
                      imageIdPath={`items.${i}.imageTenantImageId`}
                      fitPath={`items.${i}.imageObjectFit`}
                      positionPath={`items.${i}.imageObjectPosition`}
                      currentImageId={item.imageTenantImageId}
                    />
                  </div>
                </div>
              </article>
            );
          })}
        </div>
        {editing ? (
          <div className="mt-8 flex justify-center">
            <AddItemButton
              blockId={block.id}
              arrayPath="items"
              item={{ title: "New product", body: "Spec line 1\nSpec line 2" }}
              label="Add product"
            />
          </div>
        ) : null}
      </div>
    </StcSectionShell>
  );
}
