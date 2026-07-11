"use client";

import { motion } from "framer-motion";
import type { LandingBlock, LandingThemeLocale } from "@/lib/landing-blocks";
import { EditableText } from "@/components/landing-builder/edit/EditableText";
import { EditableMediaSlot } from "@/components/landing-builder/edit/EditableMediaSlot";
import { useEditController } from "@/components/landing-builder/edit/EditController";
import {
  AddItemButton,
  RemoveItemButton,
} from "@/components/landing-builder/edit/EditableItemControls";
import { useViewFadeMotion } from "./_motion";

export function AuroraLogoStrip({
  block,
  locale,
  animateEntrance = false,
}: {
  block: Extract<LandingBlock, { type: "logo-strip" }>;
  locale: LandingThemeLocale;
  animateEntrance?: boolean;
}) {
  const ctrl = useEditController();
  const editing = Boolean(ctrl);
  const fade = useViewFadeMotion(0, animateEntrance);
  const trust =
    locale === "bn" ? "যাদের উপর নির্ভর করছে আপনার মতো টিমগুলো" : "Trusted by teams like yours";

  return (
    <motion.section
      className="border-y border-[var(--lp-border)] bg-[var(--lp-surface-alt)]/60"
      style={{ paddingTop: "var(--lp-section-y)", paddingBottom: "var(--lp-section-y)" }}
      {...fade}
    >
      <div className="mx-auto max-w-6xl px-4">
        <EditableText
          as="p"
          blockId={block.id}
          path="heading"
          value={editing ? block.heading : block.heading?.trim() || trust}
          placeholder={trust}
          ariaLabel="Logo strip heading"
          className="mb-8 text-center font-semibold uppercase tracking-wide text-[var(--lp-muted)]"
          style={{ fontSize: "var(--lp-text-xs)" }}
        />
        <div className="flex flex-wrap items-center justify-center gap-x-10 gap-y-8">
          {block.items.map((item, i) => {
            const hasLogo = Boolean(item.imageUrl?.trim());
            const inner = (
              <div className="flex min-w-[160px] flex-col items-center gap-2">
                <EditableMediaSlot
                  blockId={block.id}
                  slot="commerce.trust.logoGrid"
                  label={`Logo ${i + 1}`}
                  src={item.imageUrl?.trim() || null}
                  alt={item.name}
                  loading="lazy"
                  className="opacity-70 transition-opacity group-hover:opacity-100 w-full"
                  wrapperClassName="w-full max-w-[260px]"
                  urlPath={`items.${i}.imageUrl`}
                  imageIdPath={`items.${i}.imageTenantImageId`}
                  currentImageId={item.imageTenantImageId}
                />
                {!hasLogo || editing ? (
                  <EditableText
                    as="span"
                    blockId={block.id}
                    path={`items.${i}.name`}
                    value={item.name}
                    hideWhenEmpty={!editing}
                    placeholder="Name"
                    ariaLabel={`Logo ${i + 1} name`}
                    className="max-w-[140px] text-center font-semibold text-[var(--lp-muted)]"
                    style={{ fontSize: "var(--lp-text-xs)" }}
                  />
                ) : null}
              </div>
            );

            return (
              <div key={`${item.name}-${i}`} className="relative">
                {editing ? (
                  <RemoveItemButton blockId={block.id} arrayPath="items" index={i} />
                ) : null}
                {editing || !item.href ? (
                  <div className="group transition-transform duration-[var(--lp-duration-base)] ease-[var(--lp-ease)] hover:scale-105">
                    {inner}
                  </div>
                ) : (
                  <a
                    href={item.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group transition-transform duration-[var(--lp-duration-base)] ease-[var(--lp-ease)] hover:scale-105"
                  >
                    {inner}
                  </a>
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
    </motion.section>
  );
}
