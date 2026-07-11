"use client";

import { useMemo, useState } from "react";
import type { LandingBlock } from "@/lib/landing-blocks";
import { EditableText } from "@/components/landing-builder/edit/EditableText";
import { EditableMediaSlot } from "@/components/landing-builder/edit/EditableMediaSlot";
import {
  AddItemButton,
  RemoveItemButton,
} from "@/components/landing-builder/edit/EditableItemControls";

/**
 * Integration logo grid with optional category tabs. When `categories`
 * is provided (and at least one item carries a matching `category`
 * string), the block renders a tab strip that filters the grid in
 * place. Otherwise the tabs are hidden and every item renders in a
 * single grid — keeping the block useful as a simple "works with"
 * logo wall when a template doesn't need faceted browsing.
 *
 * Client component because the category filter is interactive. Tabs
 * prepend an "All" chip so visitors can escape a filtered view even
 * when every item declares a category.
 */
export function IntegrationsBlock({
  block,
}: {
  block: Extract<LandingBlock, { type: "integrations" }>;
}) {
  const categories = useMemo(() => {
    const authored = block.categories ?? [];
    const derived = new Set<string>();
    for (const it of block.items) {
      if (it.category) derived.add(it.category);
    }
    const ordered: string[] = [];
    const seen = new Set<string>();
    for (const c of authored) {
      if (!seen.has(c) && derived.has(c)) {
        ordered.push(c);
        seen.add(c);
      }
    }
    for (const c of Array.from(derived)) {
      if (!seen.has(c)) {
        ordered.push(c);
        seen.add(c);
      }
    }
    return ordered;
  }, [block.categories, block.items]);

  const [active, setActive] = useState<string | null>(null);

  return (
    <section
      className="mx-auto min-w-0 max-w-6xl px-3 sm:px-4"
      style={{ paddingTop: "var(--lp-section-y)", paddingBottom: "var(--lp-section-y)" }}
    >
      <EditableText
        as="h2"
        blockId={block.id}
        path="heading"
        value={block.heading}
        hideWhenEmpty
        placeholder="Heading"
        ariaLabel="Integrations heading"
        className="mb-6 break-words px-1 text-center font-bold leading-snug text-[var(--lp-text)] text-balance"
        style={{ fontSize: "var(--lp-text-3xl)" }}
      />

      {categories.length > 0 ? (
        <div
          role="tablist"
          aria-label="Integration categories"
          className="mb-10 flex flex-wrap justify-center gap-2"
        >
          <CategoryChip
            label="All"
            active={active === null}
            onClick={() => setActive(null)}
          />
          {categories.map((c) => (
            <CategoryChip
              key={c}
              label={c}
              active={active === c}
              onClick={() => setActive(c)}
            />
          ))}
        </div>
      ) : null}

      <div className="grid min-w-0 grid-cols-2 gap-2 sm:grid-cols-3 sm:gap-3 md:grid-cols-4 lg:grid-cols-6">
        {block.items.map((item, i) => {
          if (active && item.category !== active) return null;
          return (
            <div
              key={`${item.name}-${i}`}
              className="group relative flex min-w-0 aspect-square flex-col items-center justify-center gap-1.5 rounded-[var(--lp-radius-md)] border border-[var(--lp-border)] bg-[var(--lp-surface)] p-2 text-center transition-[transform,box-shadow,border-color] duration-[var(--lp-duration-base)] ease-[var(--lp-ease)] hover:-translate-y-0.5 hover:border-[var(--lp-primary-300)] sm:gap-2 sm:p-4"
              style={{ boxShadow: "var(--lp-shadow-sm)" }}
            >
              <RemoveItemButton blockId={block.id} arrayPath="items" index={i} />
              <EditableMediaSlot
                blockId={block.id}
                slot="commerce.integrationTile"
                label={`Integration ${i + 1}`}
                src={item.imageUrl?.trim() || null}
                alt={item.name}
                loading="lazy"
                urlPath={`items.${i}.imageUrl`}
                imageIdPath={`items.${i}.imageTenantImageId`}
              />
              <EditableText
                as="div"
                blockId={block.id}
                path={`items.${i}.name`}
                value={item.name}
                placeholder="Name"
                ariaLabel={`Integration ${i + 1} name`}
                className="line-clamp-2 w-full min-w-0 break-words px-0.5 text-xs font-medium text-[var(--lp-text)] sm:text-sm"
              />
            </div>
          );
        })}
      </div>
      <div className="mt-6 flex justify-center">
        <AddItemButton
          blockId={block.id}
          arrayPath="items"
          item={{ name: "New" }}
          label="Add integration"
        />
      </div>
    </section>
  );
}

function CategoryChip({
  label,
  active,
  onClick,
}: {
  label: string;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      role="tab"
      aria-selected={active}
      onClick={onClick}
      className={
        active
          ? "max-w-full break-words rounded-full border border-transparent bg-[var(--lp-primary)] px-3 py-1.5 text-center font-semibold text-[var(--lp-primary-ink)] transition-colors duration-[var(--lp-duration-fast)] ease-[var(--lp-ease)] sm:px-4"
          : "max-w-full break-words rounded-full border border-[var(--lp-border)] bg-[var(--lp-surface)] px-3 py-1.5 text-center font-medium text-[var(--lp-muted)] transition-colors duration-[var(--lp-duration-fast)] ease-[var(--lp-ease)] hover:border-[var(--lp-primary-300)] hover:text-[var(--lp-text)] sm:px-4"
      }
      style={{ fontSize: "var(--lp-text-sm)" }}
    >
      {label}
    </button>
  );
}
