"use client";

import type { LandingBlock, SectionNavItem } from "@/lib/landing-blocks";
import { EditableText } from "@/components/landing-builder/edit/EditableText";
import { AddItemButton, RemoveItemButton } from "@/components/landing-builder/edit/EditableItemControls";
import { useEditController } from "@/components/landing-builder/edit/EditController";

function linkHref(
  item: SectionNavItem,
  checkoutAnchorId: string | null,
): string | null {
  if ("targetCheckout" in item && item.targetCheckout === true) {
    return checkoutAnchorId ? `#checkout-${checkoutAnchorId}` : null;
  }
  if ("targetBlockId" in item && item.targetBlockId.trim()) {
    return `#lp-block-${item.targetBlockId.trim()}`;
  }
  if ("targetSourceKey" in item && item.targetSourceKey.trim()) {
    return `#lp-${item.targetSourceKey.trim()}`;
  }
  return null;
}

/** Friendly label for a block in the target picker. */
function blockOptionLabel(b: LandingBlock): string {
  const heading =
    "heading" in b && typeof b.heading === "string" ? b.heading.trim() : "";
  const typeName = b.type.replace(/-/g, " ");
  return heading ? `${typeName} — ${heading}` : typeName;
}

/** Current target value encoded for the <select>. */
function itemTargetValue(item: SectionNavItem): string {
  if ("targetCheckout" in item && item.targetCheckout) return "__checkout__";
  if ("targetBlockId" in item && item.targetBlockId) return `block:${item.targetBlockId}`;
  if ("targetSourceKey" in item && item.targetSourceKey) return `sk:${item.targetSourceKey}`;
  return "";
}

/**
 * Horizontal in-page section links. In the editor each chip's label is
 * inline-editable and a picker sets which section it scrolls to (any section,
 * targeted by block id, or the checkout).
 */
export function SectionNavBlock({
  block,
  checkoutAnchorId,
}: {
  block: Extract<LandingBlock, { type: "section-nav" }>;
  checkoutAnchorId: string | null;
}) {
  const ctrl = useEditController();

  if (!ctrl && !block.items.length) return null;

  const targetOptions = ctrl
    ? ctrl
        .listBlocks()
        .filter((b) => b.id !== block.id && b.type !== "section-nav" && b.type !== "checkout")
    : [];

  const setTarget = (i: number, value: string) => {
    if (!ctrl) return;
    const label = block.items[i]?.label ?? "Link";
    let next: SectionNavItem;
    if (value === "__checkout__") next = { label, targetCheckout: true };
    else if (value.startsWith("block:")) next = { label, targetBlockId: value.slice(6) };
    else if (value.startsWith("sk:")) next = { label, targetSourceKey: value.slice(3) };
    else next = { label, targetBlockId: "" };
    ctrl.patchField(block.id, `items.${i}`, next);
  };

  return (
    <nav
      aria-label="Page sections"
      className="border-b border-[var(--lp-border)] bg-[var(--lp-surface)]/95 backdrop-blur"
    >
      <div className="mx-auto flex max-w-5xl items-center justify-start gap-1 overflow-x-auto px-3 py-2.5 sm:justify-center sm:gap-2 sm:px-4">
        {block.items.map((item, i) => {
          const href = linkHref(item, checkoutAnchorId);
          if (!ctrl) {
            if (!href) return null;
            return (
              <a
                key={i}
                href={href}
                className="shrink-0 rounded-full border border-transparent px-3 py-1.5 text-xs font-semibold text-[var(--lp-muted)] transition hover:border-[var(--lp-border)] hover:bg-[var(--lp-surface-alt)] hover:text-[var(--lp-text)] sm:text-sm"
              >
                {item.label}
              </a>
            );
          }
          // Editor: inline label + target picker + remove.
          return (
            <span
              key={i}
              className="relative flex shrink-0 flex-col items-center gap-1 rounded-lg border border-dashed border-[var(--lp-border)] px-2 py-1"
            >
              <RemoveItemButton blockId={block.id} arrayPath="items" index={i} />
              <EditableText
                as="span"
                blockId={block.id}
                path={`items.${i}.label`}
                value={item.label}
                placeholder="Label"
                ariaLabel={`Nav ${i + 1} label`}
                className="rounded-full px-2 py-0.5 text-xs font-semibold text-[var(--lp-text)] sm:text-sm"
              />
              <select
                value={itemTargetValue(item)}
                onChange={(e) => setTarget(i, e.target.value)}
                onClick={(e) => e.stopPropagation()}
                className="max-w-[10rem] rounded border border-neutral-300 bg-white px-1 py-0.5 text-[10px] text-neutral-700"
                aria-label={`Nav ${i + 1} target`}
              >
                <option value="">Pick target…</option>
                <option value="__checkout__">→ Checkout</option>
                {targetOptions.map((b) => (
                  <option key={b.id} value={`block:${b.id}`}>
                    {blockOptionLabel(b)}
                  </option>
                ))}
              </select>
            </span>
          );
        })}
        {ctrl ? (
          <AddItemButton
            blockId={block.id}
            arrayPath="items"
            item={{ label: "New link", targetBlockId: "" }}
            label="Add link"
            className="shrink-0 inline-flex items-center gap-1 rounded-full border border-dashed border-emerald-400 bg-emerald-50/60 px-2.5 py-1 text-xs font-semibold text-emerald-700 hover:bg-emerald-100"
          />
        ) : null}
      </div>
    </nav>
  );
}
