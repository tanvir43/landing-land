"use client";

import type { ImageTextItem, LandingBlock } from "@/lib/landing-blocks";
import { EditableText } from "@/components/landing-builder/edit/EditableText";
import { EditableMediaSlot } from "@/components/landing-builder/edit/EditableMediaSlot";
import { useEditController } from "@/components/landing-builder/edit/EditController";
import {
  AddItemButton,
  RemoveItemButton,
} from "@/components/landing-builder/edit/EditableItemControls";

type Block = Extract<LandingBlock, { type: "image-text" }>;
type GridBlock = Extract<Block, { items: ImageTextItem[] }>;
type SplitBlock = Extract<Block, { body: string; side: "left" | "right" }>;

export function imageTextUsesMultiColumn(block: Block): block is GridBlock {
  return "items" in block && Array.isArray(block.items) && block.items.length > 0;
}

function legacyItemFromBlock(block: SplitBlock): ImageTextItem {
  return {
    heading: block.heading,
    body: block.body ?? "",
    imageUrl: block.imageUrl,
    imageTenantImageId: block.imageTenantImageId,
    imageObjectFit: block.imageObjectFit,
    imageObjectPosition: block.imageObjectPosition,
  };
}

function emptyImageTextItem(): ImageTextItem {
  return { heading: "", body: "" };
}

function AddImageTextColumnButton({ blockId, block }: { blockId: string; block: SplitBlock }) {
  const ctrl = useEditController();
  if (!ctrl) return null;

  return (
    <button
      type="button"
      onClick={(e) => {
        e.stopPropagation();
        ctrl.patchField(blockId, "items", [legacyItemFromBlock(block), emptyImageTextItem()]);
      }}
      className="inline-flex items-center gap-1.5 rounded-lg border border-dashed border-emerald-400 bg-emerald-50/60 px-3 py-2 text-xs font-semibold text-emerald-700 transition hover:bg-emerald-100"
    >
      Add image + text column
    </button>
  );
}

function ImageTextSplit({ block }: { block: SplitBlock }) {
  const img = (
    <EditableMediaSlot
      blockId={block.id}
      slot="commerce.editorial.split"
      label="Section image"
      src={block.imageUrl?.trim() || null}
      alt=""
      className="w-full"
      objectFit={block.imageObjectFit}
      objectPosition={block.imageObjectPosition}
      urlPath="imageUrl"
      imageIdPath="imageTenantImageId"
      fitPath="imageObjectFit"
      positionPath="imageObjectPosition"
      currentImageId={block.imageTenantImageId}
    />
  );
  const imageFirst = block.side !== "right";
  const text = (
    <div className="min-w-0">
      <EditableText
        as="h2"
        blockId={block.id}
        path="heading"
        value={block.heading}
        hideWhenEmpty
        placeholder="Heading"
        ariaLabel="Section heading"
        className="break-words font-bengali text-xl font-bold leading-snug text-[var(--lp-text)] sm:text-2xl"
      />
      <EditableText
        as="div"
        blockId={block.id}
        path="body"
        value={block.body}
        multiline
        placeholder="Body text"
        ariaLabel="Section body"
        className="mt-4 break-words whitespace-pre-wrap text-[var(--lp-text)]"
      />
    </div>
  );

  return (
    <div className="grid min-w-0 items-center gap-6 sm:gap-8 lg:grid-cols-2">
      <div className={`min-w-0 ${imageFirst ? "" : "lg:order-2"}`}>{img}</div>
      <div className={`min-w-0 ${imageFirst ? "" : "lg:order-1"}`}>{text}</div>
    </div>
  );
}

function ImageTextGrid({ block }: { block: GridBlock }) {
  const n = block.items.length;
  const gridCols =
    n <= 1 ? "grid-cols-1" : n === 2 ? "grid-cols-1 sm:grid-cols-2" : "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3";

  return (
    <>
      <EditableText
        as="h2"
        blockId={block.id}
        path="heading"
        value={block.heading}
        hideWhenEmpty
        placeholder="Section heading"
        ariaLabel="Section heading"
        className="mb-6 break-words text-center font-bengali text-xl font-bold leading-snug text-[var(--lp-text)] sm:mb-8 sm:text-2xl"
      />
      <div className={`grid min-w-0 gap-5 sm:gap-6 ${gridCols}`}>
        {block.items.map((item, i) => (
          <article
            key={i}
            className="relative flex min-w-0 flex-col rounded-2xl border border-[var(--lp-border)] bg-[var(--lp-surface)] p-4 shadow-sm sm:p-5"
          >
            <RemoveItemButton blockId={block.id} arrayPath="items" index={i} />
            <EditableMediaSlot
              blockId={block.id}
              slot="commerce.editorial.split"
              label={`Column ${i + 1} image`}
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
              path={`items.${i}.heading`}
              value={item.heading}
              hideWhenEmpty
              placeholder="Heading"
              ariaLabel={`Column ${i + 1} heading`}
              className="mt-4 break-words font-bengali text-lg font-semibold leading-snug text-[var(--lp-text)]"
            />
            <EditableText
              as="div"
              blockId={block.id}
              path={`items.${i}.body`}
              value={item.body}
              multiline
              placeholder="Body text"
              ariaLabel={`Column ${i + 1} body`}
              className="mt-2 break-words whitespace-pre-wrap text-sm leading-relaxed text-[var(--lp-muted)]"
            />
          </article>
        ))}
      </div>
    </>
  );
}

export function ImageTextBlock({ block }: { block: Block }) {
  const ctrl = useEditController();
  const multi = imageTextUsesMultiColumn(block);

  return (
    <section className="mx-auto min-w-0 max-w-6xl px-3 py-10 sm:px-4 sm:py-12">
      {multi ? (
        <ImageTextGrid block={block} />
      ) : (
        <ImageTextSplit block={block as SplitBlock} />
      )}
      {ctrl ? (
        <div className="mt-6 flex justify-center">
          {multi ? (
            <AddItemButton
              blockId={block.id}
              arrayPath="items"
              item={emptyImageTextItem()}
              label="Add image + text column"
            />
          ) : (
            <AddImageTextColumnButton blockId={block.id} block={block as SplitBlock} />
          )}
        </div>
      ) : null}
    </section>
  );
}
