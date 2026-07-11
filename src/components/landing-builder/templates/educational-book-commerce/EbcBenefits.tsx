"use client";

import { BookOpen } from "lucide-react";
import type { LandingBlock, LandingThemeLocale } from "@/lib/landing-blocks";
import { EditableText } from "@/components/landing-builder/edit/EditableText";
import { useEditController } from "@/components/landing-builder/edit/EditController";
import {
  AddItemButton,
  RemoveItemButton,
} from "@/components/landing-builder/edit/EditableItemControls";
import { EbcSectionShell } from "./EbcSectionShell";
import { ebcLeadingVar } from "./ebc-utils";

type Block = Extract<LandingBlock, { type: "feature-grid" }>;

/**
 * S2 — Benefits grid: what parents get inside the book.
 */
export function EbcBenefits({
  block,
  locale,
  toneIndex,
}: {
  block: Block;
  locale: LandingThemeLocale;
  toneIndex: number;
}) {
  const leading = ebcLeadingVar(locale);
  const editing = Boolean(useEditController());
  const items = block.items;
  if (items.length === 0 && !editing) return null;

  return (
    <EbcSectionShell toneIndex={toneIndex}>
      <div className="mx-auto w-full max-w-4xl min-w-0 px-4 sm:px-6" data-maslama-vc="benefits">
        <div className="flex items-start gap-2">
          <BookOpen className="mt-1 h-5 w-5 shrink-0 text-[var(--lp-primary)]" aria-hidden />
          <EditableText
            as="h2"
            blockId={block.id}
            path="heading"
            value={block.heading}
            hideWhenEmpty={!editing}
            placeholder={locale === "bn" ? "এই বইতে যা পাবেন" : "What you'll get inside"}
            ariaLabel="Benefits heading"
            className="text-xl font-semibold text-[var(--lp-text)] sm:text-2xl"
            style={{ lineHeight: leading }}
          />
        </div>

        <ul className={`grid gap-3 sm:grid-cols-2 sm:gap-4 ${block.heading?.trim() || editing ? "mt-6 sm:mt-8" : ""}`}>
          {items.map((item, i) => (
            <li
              key={i}
              className="relative rounded-[var(--lp-radius-md)] border border-[var(--lp-border)] bg-[var(--lp-surface)] p-4 shadow-sm sm:p-5"
            >
              <RemoveItemButton blockId={block.id} arrayPath="items" index={i} />
              <EditableText
                as="h3"
                blockId={block.id}
                path={`items.${i}.title`}
                value={item.title}
                placeholder="Benefit title"
                ariaLabel={`Benefit ${i + 1} title`}
                className="break-words font-semibold text-[var(--lp-text)]"
              />
              <EditableText
                as="p"
                blockId={block.id}
                path={`items.${i}.body`}
                value={item.body}
                multiline
                placeholder="Benefit description"
                ariaLabel={`Benefit ${i + 1} description`}
                className="mt-2 break-words text-sm text-[var(--lp-muted)]"
                style={{ lineHeight: leading }}
              />
            </li>
          ))}
        </ul>

        {editing ? (
          <div className="mt-6 flex justify-center">
            <AddItemButton
              blockId={block.id}
              arrayPath="items"
              item={{ title: "New benefit", body: "Description" }}
              label="Add benefit"
            />
          </div>
        ) : null}
      </div>
    </EbcSectionShell>
  );
}
