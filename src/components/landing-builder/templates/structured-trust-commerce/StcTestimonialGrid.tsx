"use client";

import type { LandingBlock, LandingThemeLocale } from "@/lib/landing-blocks";
import { EditableText } from "@/components/landing-builder/edit/EditableText";
import { EditableMediaSlot } from "@/components/landing-builder/edit/EditableMediaSlot";
import { useEditController } from "@/components/landing-builder/edit/EditController";
import {
  AddItemButton,
  RemoveItemButton,
} from "@/components/landing-builder/edit/EditableItemControls";
import { stcGutter, stcMax } from "./stc-layout";
import { StcSectionShell } from "./StcSectionShell";
import { stcCommercialIndex, stcPreferCompactLayout } from "./stc-utils";

type Block = Extract<LandingBlock, { type: "testimonials" }>;

function ratingStars(rating: number): string {
  const n = Math.min(5, Math.max(0, Math.round(rating)));
  return "★".repeat(n) + "☆".repeat(5 - n);
}

/**
 * Testimonials — full-width quote cards; 2-col when container ≥768px (not viewport).
 */
export function StcTestimonialGrid({
  block,
  locale,
  previewViewport,
}: {
  block: Block;
  locale: LandingThemeLocale;
  previewViewport?: "mobile" | "desktop";
}) {
  const leading = locale === "bn" ? "var(--lp-leading-bn)" : "var(--lp-leading-en)";
  const items = block.items;
  const compact = stcPreferCompactLayout(previewViewport);
  const ctrl = useEditController();
  const editing = Boolean(ctrl);

  if (!items.length && !editing) return null;

  const voicesLabel = locale === "bn" ? "কণ্ঠ" : "Voices";

  /** @container + compact flag: editor mobile frame stays single-column. */
  const listClass = compact
    ? "mt-8 flex w-full min-w-0 list-none flex-col gap-4 p-0 sm:mt-10"
    : "mt-8 flex w-full min-w-0 list-none flex-col gap-4 p-0 sm:mt-10 @md:grid @md:grid-cols-2 @md:gap-6";

  return (
    <StcSectionShell tone="canvas">
      <div className={`${stcMax} ${stcGutter} @container`}>
        <div className="flex flex-col gap-3 md:flex-row md:flex-wrap md:items-end md:justify-between md:gap-4">
          <div className="min-w-0">
            <p className="font-display text-[11px] font-medium uppercase tracking-[0.18em] text-[var(--lp-accent)]">
              <EditableText
                as="span"
                blockId={block.id}
                path="sectionLabel"
                value={block.sectionLabel?.trim() || stcCommercialIndex(locale, 1)}
                placeholder={stcCommercialIndex(locale, 1)}
                ariaLabel="Section index"
                className="text-[var(--lp-muted)]"
              />
              <span className="mx-2 text-[var(--lp-border)]" aria-hidden>
                /
              </span>
              <EditableText
                as="span"
                blockId={block.id}
                path="sectionEyebrow"
                value={block.sectionEyebrow?.trim() || voicesLabel}
                placeholder={voicesLabel}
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
              ariaLabel="Testimonials heading"
              className="mt-3 max-w-2xl font-display text-2xl font-semibold tracking-tight text-[var(--lp-text)] sm:text-3xl"
              style={{ lineHeight: locale === "bn" ? 1.22 : 1.12 }}
            />
          </div>
          <EditableText
            as="p"
            blockId={block.id}
            path="asideCaption"
            value={block.asideCaption}
            hideWhenEmpty
            placeholder={locale === "bn" ? "ক্রেতার কণ্ঠ" : "Customer voices"}
            ariaLabel="Testimonials aside caption"
            className="font-display text-[11px] font-medium uppercase tracking-[0.18em] text-[var(--lp-accent)] md:pb-1"
          />
        </div>

        <ul className={listClass}>
          {items.map((t, i) => {
            const img = t.imageUrl?.trim();
            return (
              <li key={i} className="relative min-w-0 w-full">
                <RemoveItemButton blockId={block.id} arrayPath="items" index={i} />
                <figure className="flex h-full w-full min-w-0 flex-col rounded-[var(--lp-radius-lg)] border border-[var(--lp-border)] bg-[var(--lp-surface)] p-5 sm:p-6">
                  <blockquote className="min-w-0 flex-1">
                    <p
                      className="font-display text-[2.25rem] leading-none text-[var(--lp-accent)]/35"
                      aria-hidden
                    >
                      “
                    </p>
                    <p
                      className="-mt-3 text-[var(--lp-text)] text-pretty [overflow-wrap:normal] [word-break:normal] hyphens-none"
                      style={{
                        fontSize: locale === "bn" ? "var(--lp-text-base)" : "var(--lp-text-lg)",
                        lineHeight: leading,
                      }}
                    >
                      <EditableText
                        as="span"
                        blockId={block.id}
                        path={`items.${i}.body`}
                        value={t.body}
                        multiline
                        placeholder="Quote"
                        ariaLabel={`Testimonial ${i + 1} quote`}
                      />
                    </p>
                  </blockquote>

                  {img || editing ? (
                    <div className="mt-4 max-w-[10rem] overflow-hidden rounded-[var(--lp-radius-md)] border border-[var(--lp-border)]/80">
                      <EditableMediaSlot
                        blockId={block.id}
                        slot="commerce.socialProof"
                        label={`Testimonial ${i + 1} image`}
                        src={img || null}
                        alt=""
                        className="w-full"
                        urlPath={`items.${i}.imageUrl`}
                        imageIdPath={`items.${i}.imageTenantImageId`}
                        currentImageId={t.imageTenantImageId}
                      />
                    </div>
                  ) : null}

                  <figcaption className="mt-5 flex flex-col gap-2 border-t border-[var(--lp-border)]/70 pt-4 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between sm:gap-x-3">
                    <cite className="not-italic">
                      <EditableText
                        as="span"
                        blockId={block.id}
                        path={`items.${i}.name`}
                        value={t.name}
                        placeholder="Name"
                        ariaLabel={`Testimonial ${i + 1} name`}
                        className="font-display text-sm font-semibold text-[var(--lp-text)]"
                      />
                    </cite>
                    {typeof t.rating === "number" && t.rating > 0 ? (
                      <span
                        className="text-xs tracking-wide text-[var(--lp-accent)]"
                        aria-label={
                          locale === "bn" ? `${t.rating} এর মধ্যে ৫` : `${t.rating} out of 5`
                        }
                      >
                        <span aria-hidden>{ratingStars(t.rating)}</span>
                      </span>
                    ) : null}
                  </figcaption>
                </figure>
              </li>
            );
          })}
        </ul>
        {editing ? (
          <div className="mt-6 flex justify-center">
            <AddItemButton
              blockId={block.id}
              arrayPath="items"
              item={{ name: "Customer", body: "Great product!" }}
              label="Add review"
            />
          </div>
        ) : null}
      </div>
    </StcSectionShell>
  );
}
