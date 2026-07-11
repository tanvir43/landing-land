"use client";

import type { LandingBlock, LandingThemeLocale } from "@/lib/landing-blocks";
import { EditableText } from "@/components/landing-builder/edit/EditableText";
import { EditableMediaSlot } from "@/components/landing-builder/edit/EditableMediaSlot";
import {
  AddItemButton,
  RemoveItemButton,
} from "@/components/landing-builder/edit/EditableItemControls";
import { csfChapter, csfH2 } from "./csf-layout";
import { csfChapterLabel, csfLeadingVar, csfPreferCompactLayout } from "./csf-utils";

type Block = Extract<LandingBlock, { type: "testimonials" }>;

const cardBodyClass =
  "min-w-0 flex-1 text-left text-sm leading-relaxed text-[var(--lp-text)] text-pretty font-bengali [overflow-wrap:normal] [word-break:normal] sm:text-[0.9375rem]";

function cardShellClass(emphasized: boolean, mobileRail: boolean) {
  const width = mobileRail
    ? "w-[min(88vw,20.5rem)] shrink-0 snap-center"
    : "w-[min(88vw,20.5rem)] shrink-0 snap-center md:w-auto md:shrink";
  return `relative flex min-h-0 ${width} flex-col rounded-[var(--lp-radius-lg)] border p-5 sm:p-6 ${
    emphasized
      ? "border-[var(--lp-accent)]/40 bg-[var(--lp-surface)] shadow-[0_16px_40px_-20px_rgba(0,0,0,0.15)]"
      : "border-[var(--lp-border)] bg-[var(--lp-surface-alt)]/50"
  }`;
}

function Stars({ n }: { n: number }) {
  const capped = Math.min(5, Math.max(0, Math.round(n)));
  return (
    <p
      className="mb-3 flex flex-nowrap gap-0.5 text-[0.95rem] leading-none text-[var(--lp-accent)]"
      aria-label={`${capped} of 5 stars`}
    >
      {Array.from({ length: capped }, (_, j) => (
        <span key={j} aria-hidden>
          ★
        </span>
      ))}
      {Array.from({ length: 5 - capped }, (_, j) => (
        <span key={`e-${j}`} className="text-[var(--lp-border)]" aria-hidden>
          ★
        </span>
      ))}
    </p>
  );
}

function TestimonialCard({
  blockId,
  item,
  index,
  emphasized,
  mobileRail,
}: {
  blockId: string;
  item: Block["items"][number];
  index: number;
  emphasized: boolean;
  mobileRail: boolean;
}) {
  const img = item.imageUrl?.trim();
  return (
    <li className={cardShellClass(emphasized, mobileRail)}>
      <RemoveItemButton blockId={blockId} arrayPath="items" index={index} />
      {img ? (
        <EditableMediaSlot
          blockId={blockId}
          slot="commerce.socialProof"
          label={`Testimonial ${index + 1} image`}
          src={img}
          alt=""
          className="mb-4 w-full"
          urlPath={`items.${index}.imageUrl`}
          imageIdPath={`items.${index}.imageTenantImageId`}
          currentImageId={item.imageTenantImageId}
        />
      ) : (
        <EditableMediaSlot
          blockId={blockId}
          slot="commerce.socialProof"
          label={`Testimonial ${index + 1} image`}
          src={null}
          alt=""
          className="mb-4 w-full"
          urlPath={`items.${index}.imageUrl`}
          imageIdPath={`items.${index}.imageTenantImageId`}
          currentImageId={item.imageTenantImageId}
        />
      )}
      {typeof item.rating === "number" ? <Stars n={item.rating} /> : null}
      <EditableText
        as="p"
        blockId={blockId}
        path={`items.${index}.body`}
        value={item.body}
        multiline
        placeholder="Review text"
        ariaLabel={`Testimonial ${index + 1} body`}
        className={cardBodyClass}
      />
      <EditableText
        as="p"
        blockId={blockId}
        path={`items.${index}.name`}
        value={item.name}
        placeholder="Name"
        ariaLabel={`Testimonial ${index + 1} name`}
        className="mt-4 text-left text-xs font-medium text-[var(--lp-muted)]"
      />
    </li>
  );
}

/**
 * Social proof — readable Bengali body copy; mobile snap rail (not three crushed columns).
 */
export function CsfSocialProofLayer({
  block,
  locale,
  previewViewport,
}: {
  block: Block;
  locale: LandingThemeLocale;
  previewViewport?: "mobile" | "desktop";
}) {
  const leading = csfLeadingVar(locale);
  const editorMobile = csfPreferCompactLayout(previewViewport);
  const headingClass = locale === "bn" ? `${csfH2} font-bengali` : csfH2;

  const listClass = editorMobile
    ? "mt-8 flex list-none gap-4 overflow-x-auto overscroll-x-contain snap-x snap-mandatory p-0 pb-1 [-webkit-overflow-scrolling:touch] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
    : "mt-8 flex list-none gap-4 overflow-x-auto overscroll-x-contain snap-x snap-mandatory p-0 pb-1 [-webkit-overflow-scrolling:touch] [scrollbar-width:none] md:mt-10 md:grid md:grid-cols-2 md:gap-6 md:overflow-visible md:snap-none xl:grid-cols-3 [&::-webkit-scrollbar]:hidden";

  return (
    <div className="min-w-0">
      <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between md:gap-6">
        <div className="min-w-0">
          <EditableText
            as="p"
            blockId={block.id}
            path="sectionLabel"
            value={block.sectionLabel?.trim() || csfChapterLabel(locale, 6)}
            placeholder={csfChapterLabel(locale, 6)}
            ariaLabel="Section step label"
            className={csfChapter}
          />
          <EditableText
            as="h2"
            blockId={block.id}
            path="heading"
            value={block.heading}
            hideWhenEmpty
            placeholder="Section heading"
            ariaLabel="Social proof heading"
            className={`${headingClass} mt-3 max-w-2xl text-balance`}
            style={{ lineHeight: locale === "bn" ? 1.35 : 1.15 }}
          />
        </div>
        <EditableText
          as="p"
          blockId={block.id}
          path="asideCaption"
          value={block.asideCaption?.trim() || (locale === "bn" ? "গ্রাহকের মেসেজ" : "Buyer messages")}
          placeholder={locale === "bn" ? "গ্রাহকের মেসেজ" : "Buyer messages"}
          ariaLabel="Social proof aside caption"
          className="shrink-0 text-left text-[10px] font-semibold uppercase tracking-[0.14em] text-[var(--lp-muted)] md:max-w-[11rem] md:text-right"
        />
      </div>

      <ul className={listClass} style={{ lineHeight: leading }}>
        {block.items.map((item, i) => (
          <TestimonialCard
            key={i}
            blockId={block.id}
            item={item}
            index={i}
            emphasized={i === 1}
            mobileRail={editorMobile}
          />
        ))}
      </ul>
      <div className="mt-4 flex justify-center md:justify-start">
        <AddItemButton
          blockId={block.id}
          arrayPath="items"
          item={{ name: "Customer", body: "Review text" }}
          label="Add testimonial"
        />
      </div>
    </div>
  );
}
