"use client";

import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import type { LandingBlock, LandingThemeLocale } from "@/lib/landing-blocks";
import { blockCtaButtonStyle } from "@/lib/cta-button-style";
import { EditableText } from "@/components/landing-builder/edit/EditableText";
import { useEditController } from "@/components/landing-builder/edit/EditController";
import { useViewFadeMotion } from "./_motion";

export function AuroraCta({
  block,
  checkoutAnchorId,
  locale,
  animateEntrance = false,
}: {
  block: Extract<LandingBlock, { type: "cta" }>;
  checkoutAnchorId: string | null;
  locale: LandingThemeLocale;
  animateEntrance?: boolean;
}) {
  const editing = Boolean(useEditController());
  const fade = useViewFadeMotion(0, animateEntrance);
  const href = checkoutAnchorId ? `#checkout-${checkoutAnchorId}` : "#";
  const leading = locale === "bn" ? "var(--lp-leading-bn)" : "var(--lp-leading-en)";
  const btnColors = blockCtaButtonStyle(block);
  const accentGlow =
    "0 12px 32px -12px color-mix(in srgb, var(--lp-accent) 55%, transparent)";
  const customGlow = btnColors?.backgroundColor
    ? `0 12px 32px -12px color-mix(in srgb, ${String(btnColors.backgroundColor)} 55%, transparent)`
    : accentGlow;
  const ctaLabel = block.ctaLabel?.trim() || (locale === "bn" ? "শুরু করুন" : "Get started");

  return (
    <motion.section
      className="relative overflow-hidden"
      style={{ paddingTop: "var(--lp-section-y)", paddingBottom: "var(--lp-section-y)" }}
      {...fade}
    >
      <div
        className="absolute inset-0 opacity-95"
        aria-hidden
        style={{
          backgroundImage: [
            "linear-gradient(115deg, var(--lp-primary) 0%, color-mix(in srgb, var(--lp-primary) 55%, #0f172a) 45%, var(--lp-accent) 100%)",
          ].join(","),
        }}
      />
      <div className="relative mx-auto min-w-0 max-w-4xl px-4 py-14 text-center text-[var(--lp-primary-ink)]">
        <EditableText
          as="h2"
          blockId={block.id}
          path="heading"
          value={block.heading}
          placeholder="CTA heading"
          ariaLabel="CTA heading"
          className="break-words text-balance font-bold tracking-tight"
          style={{ fontSize: "var(--lp-text-4xl)", lineHeight: leading }}
        />
        {block.body || editing ? (
          <EditableText
            as="p"
            blockId={block.id}
            path="body"
            value={block.body}
            hideWhenEmpty={!editing}
            multiline
            placeholder="Supporting text"
            ariaLabel="CTA body"
            className="mx-auto mt-4 max-w-2xl break-words opacity-95"
            style={{ fontSize: "var(--lp-text-lg)", lineHeight: leading }}
          />
        ) : null}
        <div className="mt-10 flex w-full justify-center px-1">
          <a
            href={href}
            className={`inline-flex min-h-[44px] w-full max-w-sm items-center justify-center gap-2 rounded-[var(--lp-radius-md)] px-6 py-3.5 font-bold transition-[transform,box-shadow] duration-[var(--lp-duration-base)] ease-[var(--lp-ease)] hover:-translate-y-0.5 sm:inline-flex sm:w-auto sm:max-w-none sm:px-8 ${
              btnColors ? "" : "bg-[var(--lp-accent)] text-[var(--lp-accent-ink)]"
            }`}
            style={{
              fontSize: "var(--lp-text-base)",
              boxShadow: customGlow,
              ...btnColors,
            }}
          >
            <EditableText
              as="span"
              blockId={block.id}
              path="ctaLabel"
              value={ctaLabel}
              placeholder="Button label"
              ariaLabel="CTA button label"
            />
            <ArrowRight className="h-4 w-4" aria-hidden />
          </a>
        </div>
      </div>
    </motion.section>
  );
}
