"use client";

import type { LandingBlock, LandingThemeLocale } from "@/lib/landing-blocks";
import { EditableText } from "@/components/landing-builder/edit/EditableText";
import { EditableMediaSlot } from "@/components/landing-builder/edit/EditableMediaSlot";
import { useEditController } from "@/components/landing-builder/edit/EditController";
import {
  AddItemButton,
  RemoveItemButton,
} from "@/components/landing-builder/edit/EditableItemControls";
import { fdfContainer } from "./fdf-layout";
import { fdfPreferCompactLayout } from "./fdf-utils";

type TestimonialsBlock = Extract<LandingBlock, { type: "testimonials" }>;

function Stars({ n }: { n: number }) {
  const capped = Math.min(5, Math.max(0, Math.round(n)));
  return (
    <span className="text-xs font-medium tabular-nums text-[var(--lp-muted)]">
      {capped}/5
    </span>
  );
}

function cardShellClass(emphasized: boolean, mobileRail: boolean) {
  const width = mobileRail
    ? "w-[min(88vw,20.5rem)] shrink-0 snap-center"
    : "w-[min(88vw,20.5rem)] shrink-0 snap-center md:w-auto md:shrink";
  return `relative flex min-h-0 ${width} flex-col rounded-[var(--lp-radius-lg)] border bg-[var(--lp-surface)] p-4 shadow-sm sm:p-5 ${
    emphasized
      ? "border-[var(--lp-accent)]/40 ring-1 ring-[var(--lp-accent)]/20"
      : "border-[var(--lp-border)]"
  }`;
}

function ReviewCard({
  block,
  item,
  index,
  emphasized,
  mobileRail,
  editing,
}: {
  block: TestimonialsBlock;
  item: TestimonialsBlock["items"][number];
  index: number;
  emphasized: boolean;
  mobileRail: boolean;
  editing: boolean;
}) {
  const img = item.imageUrl?.trim();
  const hasImage = Boolean(img);

  return (
    <li className={cardShellClass(emphasized, mobileRail)}>
      <RemoveItemButton blockId={block.id} arrayPath="items" index={index} />
      {hasImage ? (
        <>
          <EditableMediaSlot
            blockId={block.id}
            slot="commerce.socialProof"
            label={`Testimonial ${index + 1} image`}
            src={img}
            alt=""
            className="w-full"
            urlPath={`items.${index}.imageUrl`}
            imageIdPath={`items.${index}.imageTenantImageId`}
            currentImageId={item.imageTenantImageId}
          />
          {!hasImage || editing || item.name.trim() ? (
            <EditableText
              as="p"
              blockId={block.id}
              path={`items.${index}.name`}
              value={item.name}
              hideWhenEmpty={!editing}
              placeholder="Name"
              ariaLabel={`Testimonial ${index + 1} name`}
              className="mt-3 text-xs font-medium text-[var(--lp-muted)]"
            />
          ) : null}
        </>
      ) : (
        <>
          <EditableMediaSlot
            blockId={block.id}
            slot="commerce.socialProof"
            label={`Testimonial ${index + 1} image`}
            src={null}
            alt=""
            className="mb-3 w-full"
            urlPath={`items.${index}.imageUrl`}
            imageIdPath={`items.${index}.imageTenantImageId`}
            currentImageId={item.imageTenantImageId}
          />
          {typeof item.rating === "number" && item.rating > 0 ? (
            <div className="mb-2">
              <Stars n={item.rating} />
            </div>
          ) : null}
          <EditableText
            as="p"
            blockId={block.id}
            path={`items.${index}.body`}
            value={item.body}
            multiline
            placeholder="Review text"
            ariaLabel={`Testimonial ${index + 1} body`}
            className="min-w-0 flex-1 break-words text-sm leading-relaxed text-[var(--lp-text)] text-pretty [overflow-wrap:normal] [word-break:normal]"
          />
          <EditableText
            as="p"
            blockId={block.id}
            path={`items.${index}.name`}
            value={item.name}
            placeholder="Name"
            ariaLabel={`Testimonial ${index + 1} name`}
            className="mt-4 text-xs font-medium text-[var(--lp-muted)]"
          />
        </>
      )}
    </li>
  );
}

export function FdfSocialProof({
  block,
  locale = "en",
  previewViewport,
}: {
  block: TestimonialsBlock;
  locale?: LandingThemeLocale;
  previewViewport?: "mobile" | "desktop";
}) {
  const editing = Boolean(useEditController());
  const asideDefault = locale === "bn" ? "ভেরিফায়েড ক্রেতা" : "Verified buyers";
  const mobileRail = fdfPreferCompactLayout(previewViewport);

  const listClass = mobileRail
    ? "mt-8 flex list-none gap-4 overflow-x-auto overscroll-x-contain snap-x snap-mandatory p-0 pb-1 [-webkit-overflow-scrolling:touch] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
    : "mt-8 flex list-none gap-4 overflow-x-auto overscroll-x-contain snap-x snap-mandatory p-0 pb-1 [-webkit-overflow-scrolling:touch] [scrollbar-width:none] md:grid md:grid-cols-3 md:gap-5 md:overflow-visible md:snap-none [&::-webkit-scrollbar]:hidden";

  return (
    <div className={fdfContainer}>
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between sm:gap-6">
        <EditableText
          as="h2"
          blockId={block.id}
          path="heading"
          value={block.heading}
          hideWhenEmpty
          placeholder="Section heading"
          ariaLabel="Social proof heading"
          className="max-w-2xl break-words font-display font-bold tracking-tight text-[var(--lp-text)]"
          style={{ fontSize: "var(--lp-text-2xl)", lineHeight: 1.2 }}
        />
        <EditableText
          as="p"
          blockId={block.id}
          path="asideCaption"
          value={block.asideCaption?.trim() || asideDefault}
          placeholder={asideDefault}
          ariaLabel="Social proof aside"
          className="shrink-0 text-[10px] font-semibold uppercase tracking-[0.16em] text-[var(--lp-muted)]"
        />
      </div>

      <ul className={listClass}>
        {block.items.map((item, i) => (
          <ReviewCard
            key={i}
            block={block}
            item={item}
            index={i}
            emphasized={i === 1}
            mobileRail={mobileRail}
            editing={editing}
          />
        ))}
      </ul>
      <div className="mt-6 flex justify-center">
        <AddItemButton
          blockId={block.id}
          arrayPath="items"
          item={{ name: "Customer", body: "Review text" }}
          label="Add review"
        />
      </div>
    </div>
  );
}
