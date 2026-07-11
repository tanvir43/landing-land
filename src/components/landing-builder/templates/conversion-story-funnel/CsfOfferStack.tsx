"use client";

import type { LandingBlock, LandingThemeLocale } from "@/lib/landing-blocks";
import { EditableText } from "@/components/landing-builder/edit/EditableText";
import { EditableMediaSlot } from "@/components/landing-builder/edit/EditableMediaSlot";
import { useEditController } from "@/components/landing-builder/edit/EditController";
import {
  AddItemButton,
  RemoveItemButton,
} from "@/components/landing-builder/edit/EditableItemControls";
import { csfChapter, csfH2, csfOfferCardW } from "./csf-layout";
import { csfChapterLabel } from "./csf-utils";

type Block = Extract<LandingBlock, { type: "package-grid" }>;

function parseOfferBody(body: string): {
  anchor: string | null;
  price: string | null;
  detail: string | null;
  badge: string | null;
} {
  const lines = body.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
  let anchor: string | null = null;
  let price: string | null = null;
  let detail: string | null = null;
  let badge: string | null = null;
  for (const line of lines) {
    if (/^was|আগে|~~/i.test(line) || line.includes("~~")) {
      anchor = line.replace(/~~/g, "");
    } else if (/[৳$]/.test(line) || /^\s*৳/.test(line)) {
      price = line;
    } else if (/best|সেরা|popular|জনপ্রিয়/i.test(line)) {
      badge = line;
    } else if (!detail) {
      detail = line;
    }
  }
  return { anchor, price, detail, badge };
}

/**
 * Offer stack — bundle psychology, price anchoring, value hierarchy.
 */
export function CsfOfferStack({ block, locale }: { block: Block; locale: LandingThemeLocale }) {
  const editing = Boolean(useEditController());
  const scrollHint =
    locale === "bn" ? "সেরা মূল্যের প্যাক — বেছে নিন" : "Best-value packs — pick yours";

  return (
    <div className="w-full min-w-0 overflow-x-hidden">
      <EditableText
        as="p"
        blockId={block.id}
        path="sectionLabel"
        value={block.sectionLabel?.trim() || csfChapterLabel(locale, 7)}
        placeholder={csfChapterLabel(locale, 7)}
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
        ariaLabel="Offer stack heading"
        className={`${csfH2} mt-3`}
      />
      <EditableText
        as="p"
        blockId={block.id}
        path="subheading"
        value={block.subheading?.trim() || scrollHint}
        placeholder={scrollHint}
        ariaLabel="Offer stack subheading"
        className="mt-2 max-w-lg text-sm text-[var(--lp-muted)]"
      />

      <div className="mt-8 flex min-w-0 w-full snap-x snap-mandatory gap-4 overflow-x-auto overscroll-x-contain pb-2 pt-1 [-webkit-overflow-scrolling:touch] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {block.items.map((item, i) => {
          const { anchor, price, detail, badge } = parseOfferBody(item.body);
          const featured = i === 0;
          const badgeDefault = locale === "bn" ? "সেরা মূল্য" : "Best value";
          const badgeDisplay =
            item.icon?.trim() || badge || (featured ? badgeDefault : "");
          const showBadge = Boolean(badgeDisplay) || (editing && featured);
          return (
            <article
              key={i}
              className={`relative ${csfOfferCardW} shrink-0 snap-start rounded-[var(--lp-radius-lg)] border p-4 ${
                featured
                  ? "border-[var(--lp-accent)]/50 bg-[var(--lp-surface)] shadow-[0_20px_44px_-22px_rgba(0,0,0,0.2)] ring-1 ring-[var(--lp-accent)]/20"
                  : "border-[var(--lp-border)] bg-[var(--lp-surface-alt)]/60"
              }`}
            >
              <RemoveItemButton blockId={block.id} arrayPath="items" index={i} />
              {showBadge ? (
                <EditableText
                  as="p"
                  blockId={block.id}
                  path={`items.${i}.icon`}
                  value={badgeDisplay}
                  placeholder={badgeDefault}
                  ariaLabel={`Offer ${i + 1} badge`}
                  className="mb-2 text-[10px] font-semibold uppercase tracking-[0.14em] text-[var(--lp-accent)]"
                />
              ) : null}
              <EditableMediaSlot
                blockId={block.id}
                slot="commerce.packageCard"
                label={`Offer ${i + 1} image`}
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
                placeholder="Offer title"
                ariaLabel={`Offer ${i + 1} title`}
                className="mt-3 font-display text-base font-semibold leading-snug text-[var(--lp-text)]"
              />
              {editing ? (
                <EditableText
                  as="p"
                  blockId={block.id}
                  path={`items.${i}.body`}
                  value={item.body}
                  multiline
                  placeholder="Was price, price, details (one per line)"
                  ariaLabel={`Offer ${i + 1} details`}
                  className="mt-3 min-h-[2.5rem] whitespace-pre-wrap text-xs leading-relaxed text-[var(--lp-muted)]"
                />
              ) : (
                <div className="mt-3 space-y-1">
                  {anchor ? (
                    <p className="text-xs text-[var(--lp-muted)] line-through">{anchor}</p>
                  ) : null}
                  {price ? (
                    <p className="tabular-nums text-lg font-semibold text-[var(--lp-text)]">{price}</p>
                  ) : null}
                  {detail ? <p className="text-xs leading-relaxed text-[var(--lp-muted)]">{detail}</p> : null}
                </div>
              )}
            </article>
          );
        })}
      </div>
      <div className="mt-4 flex justify-center">
        <AddItemButton
          blockId={block.id}
          arrayPath="items"
          item={{ title: "New offer", body: "৳0\nDetails" }}
          label="Add bundle"
        />
      </div>
    </div>
  );
}
