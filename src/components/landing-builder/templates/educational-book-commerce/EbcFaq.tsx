"use client";

import { useCallback, useState } from "react";
import { ChevronDown } from "lucide-react";
import type { LandingBlock, LandingThemeLocale } from "@/lib/landing-blocks";
import { EbcSectionShell } from "./EbcSectionShell";
import { ebcLeadingVar, ebcPreferCompactLayout } from "./ebc-utils";

type Block = Extract<LandingBlock, { type: "faq" }>;

function initialOpenIndex(previewViewport?: "mobile" | "desktop"): number | null {
  if (ebcPreferCompactLayout(previewViewport)) return 0;
  if (typeof window !== "undefined" && window.matchMedia("(max-width: 639px)").matches) {
    return 0;
  }
  return null;
}

type FaqRowProps = {
  id: string;
  q: string;
  a: string;
  open: boolean;
  onToggle: () => void;
  leading: string;
};

function FaqRow({ id, q, a, open, onToggle, leading }: FaqRowProps) {
  const panelId = `${id}-panel`;
  const buttonId = `${id}-button`;

  return (
    <div
      className={`rounded-[var(--lp-radius-md)] border border-[var(--lp-border)] bg-[var(--lp-surface)] transition-colors ${
        open ? "border-[var(--lp-primary)]/30 shadow-sm" : ""
      }`}
    >
      <h3 className="m-0">
        <button
          id={buttonId}
          type="button"
          className="flex w-full cursor-pointer items-start justify-between gap-3 px-4 py-3.5 text-left font-semibold text-[var(--lp-text)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--lp-primary)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--lp-surface)] sm:px-5 sm:py-4"
          aria-expanded={open}
          aria-controls={panelId}
          onClick={onToggle}
        >
          <span className="min-w-0 flex-1 break-words text-sm sm:text-base">{q}</span>
          <ChevronDown
            className={`mt-0.5 h-4 w-4 shrink-0 text-[var(--lp-primary)] transition-transform ${
              open ? "rotate-180" : ""
            }`}
            aria-hidden
          />
        </button>
      </h3>
      <div
        id={panelId}
        role="region"
        aria-labelledby={buttonId}
        hidden={!open}
        className={open ? "border-t border-[var(--lp-border)]/70" : ""}
      >
        {open ? (
          <p
            className="break-words px-4 pb-4 pt-3 text-sm text-[var(--lp-muted)] sm:px-5 sm:text-base"
            style={{ lineHeight: leading }}
          >
            {a}
          </p>
        ) : null}
      </div>
    </div>
  );
}

type EbcFaqProps = {
  block: Block;
  locale: LandingThemeLocale;
  toneIndex: number;
  previewViewport?: "mobile" | "desktop";
};

/**
 * S8 — FAQ accordion from the `faq` block in `LandingPage.blocks`.
 * First item opens by default on mobile viewports.
 */
export function EbcFaq({ block, locale, toneIndex, previewViewport }: EbcFaqProps) {
  const items = block.items;
  const [openIdx, setOpenIdx] = useState<number | null>(() => initialOpenIndex(previewViewport));
  const leading = ebcLeadingVar(locale);

  const toggle = useCallback((index: number) => {
    setOpenIdx((current) => (current === index ? null : index));
  }, []);

  if (!items.length) return null;

  const heading = block.heading?.trim() ?? "";

  return (
    <EbcSectionShell toneIndex={toneIndex}>
      <div className="mx-auto w-full max-w-3xl px-4 sm:px-6" data-maslama-vc="faq">
        {heading ? (
          <h2
            className="text-xl font-semibold text-[var(--lp-text)] sm:text-2xl"
            style={{ lineHeight: leading }}
          >
            {heading}
          </h2>
        ) : null}

        <div
          className={`space-y-2 sm:space-y-3 ${heading ? "mt-6 sm:mt-8" : ""}`}
          role="list"
          aria-label={locale === "bn" ? "প্রশ্নোত্তর" : "Frequently asked questions"}
        >
          {items.map((item, i) => (
            <div key={`${item.q}-${i}`} role="listitem">
              <FaqRow
                id={`ebc-faq-${i}`}
                q={item.q}
                a={item.a}
                open={openIdx === i}
                onToggle={() => toggle(i)}
                leading={leading}
              />
            </div>
          ))}
        </div>
      </div>
    </EbcSectionShell>
  );
}
