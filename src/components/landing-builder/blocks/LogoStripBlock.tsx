"use client";

import type { LandingBlock } from "@/lib/landing-blocks";
import { EditableText } from "@/components/landing-builder/edit/EditableText";
import { EditableMediaSlot } from "@/components/landing-builder/edit/EditableMediaSlot";
import { useEditController } from "@/components/landing-builder/edit/EditController";
import {
  AddItemButton,
  RemoveItemButton,
} from "@/components/landing-builder/edit/EditableItemControls";

/**
 * "Trusted by" logo row. Renders a muted grayscale rail of partner /
 * customer logos that animate back to full color on hover, giving a
 * premium trust signal without visually competing with the hero above
 * it.
 *
 * Items without an `imageUrl` show the shared media placeholder under the
 * partner name until a merchant uploads a real logo. In the visual editor
 * each empty tile becomes a comfortably-sized click-to-upload target.
 */
export function LogoStripBlock({
  block,
}: {
  block: Extract<LandingBlock, { type: "logo-strip" }>;
}) {
  const ctrl = useEditController();
  const editing = Boolean(ctrl);

  return (
    <section
      className="mx-auto min-w-0 max-w-6xl px-3 sm:px-4"
      style={{ paddingTop: "var(--lp-section-y)", paddingBottom: "var(--lp-section-y)" }}
    >
      <EditableText
        as="p"
        blockId={block.id}
        path="heading"
        value={block.heading}
        hideWhenEmpty
        placeholder="Trusted by…"
        ariaLabel="Logo strip heading"
        className="mb-6 break-words px-2 text-center font-semibold uppercase leading-snug tracking-[0.18em] text-[var(--lp-muted)] sm:mb-8"
        style={{ fontSize: "var(--lp-text-sm)" }}
      />
      <div className="grid min-w-0 grid-cols-2 items-start gap-x-8 gap-y-8 sm:grid-cols-3 lg:grid-cols-4">
        {block.items.map((item, i) => (
          <div key={i} className="relative flex w-full flex-col items-center justify-center gap-3">
            <RemoveItemButton blockId={block.id} arrayPath="items" index={i} />
            <EditableMediaSlot
              blockId={block.id}
              slot="commerce.trust.logoGrid"
              label={`Logo ${i + 1}`}
              src={item.imageUrl?.trim() || null}
              alt={item.name}
              loading="lazy"
              className="w-full transition-[opacity,filter] duration-[var(--lp-duration-base)] ease-[var(--lp-ease)]"
              wrapperClassName="w-full max-w-[260px]"
              urlPath={`items.${i}.imageUrl`}
              imageIdPath={`items.${i}.imageTenantImageId`}
              currentImageId={item.imageTenantImageId}
            />
            <EditableText
              as="span"
              blockId={block.id}
              path={`items.${i}.name`}
              value={item.name}
              hideWhenEmpty={!editing}
              placeholder="Name"
              ariaLabel={`Logo ${i + 1} name`}
              className="max-w-[260px] text-center font-semibold tracking-wide text-[var(--lp-muted)]"
              style={{ fontSize: "var(--lp-text-xs)" }}
            />
          </div>
        ))}
      </div>
      <div className="mt-6 flex justify-center">
        <AddItemButton
          blockId={block.id}
          arrayPath="items"
          item={{ name: "Brand" }}
          label="Add logo"
        />
      </div>
    </section>
  );
}
