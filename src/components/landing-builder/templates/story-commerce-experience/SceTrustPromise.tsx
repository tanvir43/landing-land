"use client";

import type { LandingBlock, LandingThemeLocale } from "@/lib/landing-blocks";
import { EditableText } from "@/components/landing-builder/edit/EditableText";
import { EditableMediaSlot } from "@/components/landing-builder/edit/EditableMediaSlot";
import { useEditController } from "@/components/landing-builder/edit/EditController";
import {
  AddItemButton,
  RemoveItemButton,
} from "@/components/landing-builder/edit/EditableItemControls";
import { sceEyebrow } from "./sce-layout";
import { SceSectionShell } from "./SceSectionShell";
import { sceLeadingVar, scePreferCompactLayout } from "./sce-utils";

type Block = Extract<LandingBlock, { type: "logo-strip" }>;

/**
 * Trust promise strip — icon + label cells.
 * Uses explicit column counts (not md: breakpoints) so editor mobile preview
 * (360px frame, wide viewport) does not collapse four Bengali labels into one row.
 */
export function SceTrustPromise({
  block,
  locale,
  previewViewport,
}: {
  block: Block;
  locale: LandingThemeLocale;
  previewViewport?: "mobile" | "desktop";
}) {
  const ctrl = useEditController();
  const editing = Boolean(ctrl);
  const items = block.items;
  const leading = sceLeadingVar(locale);
  const compact = scePreferCompactLayout(previewViewport);

  if (!items.length && !editing) return null;

  const gridClass = compact
    ? "grid grid-cols-2 gap-x-4 gap-y-8"
    : "grid grid-cols-2 gap-x-5 gap-y-8 sm:gap-x-8 sm:gap-y-10 lg:grid-cols-4";

  return (
    <SceSectionShell tone="whisper" compact>
      <div className="mx-auto max-w-3xl text-center">
        {block.heading || editing ? (
          <EditableText
            as="h2"
            blockId={block.id}
            path="heading"
            value={block.heading}
            hideWhenEmpty={!editing}
            placeholder="Trust heading"
            ariaLabel="Trust heading"
            className={`${sceEyebrow} normal-case tracking-[0.12em] text-[var(--lp-text)]`}
            style={{ fontSize: "var(--lp-text-sm)", lineHeight: leading }}
          />
        ) : null}
      </div>

      <div className={block.heading || editing ? "mt-8 sm:mt-10" : ""}>
        <div className={gridClass}>
          {items.map((item, i) => {
            const hasLogo = Boolean(item.imageUrl?.trim());
            const inner = (
              <div className="flex min-w-0 w-full flex-col items-center gap-2.5 text-center">
                <EditableMediaSlot
                  blockId={block.id}
                  slot="commerce.trust.logoGrid"
                  label={`Logo ${i + 1}`}
                  src={item.imageUrl?.trim() || null}
                  alt={item.name}
                  loading="lazy"
                  className={`w-full transition-[opacity,filter] duration-[var(--lp-duration-base)] ease-[var(--lp-ease)] ${hasLogo ? "" : "opacity-90"}`}
                  wrapperClassName="w-full max-w-[260px]"
                  urlPath={`items.${i}.imageUrl`}
                  imageIdPath={`items.${i}.imageTenantImageId`}
                  currentImageId={item.imageTenantImageId}
                />
                {item.name.trim() || editing ? (
                  <EditableText
                    as="p"
                    blockId={block.id}
                    path={`items.${i}.name`}
                    value={item.name}
                    hideWhenEmpty={!editing}
                    placeholder="Name"
                    ariaLabel={`Logo ${i + 1} name`}
                    className={`w-full min-w-0 text-pretty font-medium break-words ${hasLogo ? "text-[var(--lp-text)]" : "text-[var(--lp-muted)]"}`}
                    style={{ fontSize: "var(--lp-text-xs)", lineHeight: leading }}
                  />
                ) : null}
              </div>
            );

            return (
              <div key={i} className="relative min-w-0">
                {editing ? (
                  <RemoveItemButton blockId={block.id} arrayPath="items" index={i} />
                ) : null}
                {!editing && item.href ? (
                  <a
                    href={item.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={item.name}
                    className="block min-w-0"
                  >
                    {inner}
                  </a>
                ) : (
                  inner
                )}
              </div>
            );
          })}
        </div>
        {editing ? (
          <div className="mt-8 flex justify-center">
            <AddItemButton
              blockId={block.id}
              arrayPath="items"
              item={{ name: "Brand" }}
              label="Add logo"
            />
          </div>
        ) : null}
      </div>
    </SceSectionShell>
  );
}
