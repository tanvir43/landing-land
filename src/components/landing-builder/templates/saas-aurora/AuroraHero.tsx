"use client";

import Image from "next/image";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import type { LandingBlock, LandingThemeLocale } from "@/lib/landing-blocks";
import { landingImageObjectClassName } from "@/lib/landing-image-display";
import { blockCtaButtonStyle } from "@/lib/cta-button-style";
import { useHeavyMotionEnabled } from "./_motion";

function splitHeading(heading: string): [string, string | null] {
  const parts = heading.split(/\n+/).map((s) => s.trim()).filter(Boolean);
  if (parts.length >= 2) return [parts[0]!, parts.slice(1).join(" ") || null];
  return [heading, null];
}

export function AuroraHero({
  block,
  checkoutAnchorId,
  locale,
}: {
  block: Extract<LandingBlock, { type: "hero" }>;
  checkoutAnchorId: string | null;
  locale: LandingThemeLocale;
}) {
  const reduced = useReducedMotion();
  const meshDrift = useHeavyMotionEnabled(960);
  const primaryHref = checkoutAnchorId ? `#checkout-${checkoutAnchorId}` : "#";
  const secondaryHref = "#lp-features";
  const secondaryLabel = locale === "bn" ? "ফিচার দেখুন" : "Explore features";
  const ctaLabel = block.ctaLabel?.trim() || (locale === "bn" ? "শুরু করুন" : "Get started");
  const heroCtaStyle = blockCtaButtonStyle(block);
  const [line1, line2] = splitHeading(block.heading);
  const leading = locale === "bn" ? "var(--lp-leading-bn)" : "var(--lp-leading-en)";
  const h1Weight = locale === "bn" ? 600 : 700;

  return (
    <header className="relative isolate overflow-hidden">
      <div className="absolute inset-0 bg-[var(--lp-bg)]" aria-hidden />
      <motion.div
        className="pointer-events-none absolute -left-1/4 top-[-20%] h-[70%] w-[90%] rounded-full opacity-50 blur-3xl"
        aria-hidden
        style={{
          background:
            "radial-gradient(closest-side, color-mix(in srgb, var(--lp-primary) 55%, transparent), transparent)",
        }}
        animate={
          meshDrift && !reduced
            ? { x: [0, 24, 0], y: [0, 12, 0], scale: [1, 1.04, 1] }
            : undefined
        }
        transition={{ duration: 18, repeat: Infinity, ease: "easeInOut" }}
      />
      <motion.div
        className="pointer-events-none absolute -right-1/4 bottom-[-30%] h-[60%] w-[80%] rounded-full opacity-40 blur-3xl"
        aria-hidden
        style={{
          background:
            "radial-gradient(closest-side, color-mix(in srgb, var(--lp-accent) 45%, transparent), transparent)",
        }}
        animate={
          meshDrift && !reduced
            ? { x: [0, -20, 0], y: [0, -16, 0], scale: [1, 1.06, 1] }
            : undefined
        }
        transition={{ duration: 22, repeat: Infinity, ease: "easeInOut" }}
      />

      <div
        className="relative mx-auto grid min-w-0 max-w-6xl gap-10 px-4 pb-16 pt-14 md:grid-cols-2 md:items-center md:gap-12 md:pb-24 md:pt-20"
        style={{ paddingTop: "max(3.5rem, var(--lp-section-y))" }}
      >
        <div className="min-w-0">
          {block.eyebrow ? (
            <p
              className="mb-4 inline-flex rounded-full border border-[var(--lp-primary-200)] bg-[var(--lp-primary-50)] px-3 py-1 font-semibold text-[var(--lp-primary-700)]"
              style={{ fontSize: "var(--lp-text-sm)" }}
            >
              {block.eyebrow}
            </p>
          ) : null}
          <h1
            className="max-w-full text-balance break-words text-[var(--lp-text)] md:max-w-[20ch]"
            style={{
              fontSize: "var(--lp-text-5xl)",
              lineHeight: leading,
              fontWeight: h1Weight,
              minHeight: locale === "bn" ? "clamp(3.2rem, 11vw, 6.5rem)" : undefined,
            }}
          >
            <span className="block">{line1}</span>
            {line2 ? (
              <span className="mt-1 block text-[var(--lp-primary-700)]" style={{ fontWeight: h1Weight }}>
                {line2}
              </span>
            ) : null}
          </h1>
          {block.sub ? (
            <p
              className="mt-5 max-w-full break-words text-[var(--lp-muted)] md:max-w-xl"
              style={{ fontSize: "var(--lp-text-lg)", lineHeight: leading }}
            >
              {block.sub}
            </p>
          ) : null}
          <div className="mt-8 flex min-w-0 flex-wrap items-center gap-3">
            <a
              href={primaryHref}
              className={`inline-flex min-h-[44px] min-w-0 flex-1 items-center justify-center gap-2 rounded-[var(--lp-radius-md)] px-5 py-3 font-semibold transition-[transform,box-shadow] duration-[var(--lp-duration-base)] ease-[var(--lp-ease)] hover:-translate-y-0.5 sm:flex-initial sm:justify-start sm:px-6 ${
                heroCtaStyle ? "" : "bg-[var(--lp-primary)] text-[var(--lp-primary-ink)]"
              }`}
              style={{
                boxShadow: heroCtaStyle ? undefined : "var(--lp-shadow-glow)",
                ...heroCtaStyle,
              }}
            >
              {ctaLabel}
              <ArrowRight className="h-4 w-4" aria-hidden />
            </a>
            <a
              href={secondaryHref}
              className="inline-flex min-h-[44px] flex-1 items-center justify-center rounded-[var(--lp-radius-md)] border border-[var(--lp-border)] bg-[var(--lp-surface)] px-4 py-3 font-semibold text-[var(--lp-text)] transition-[transform,border-color] duration-[var(--lp-duration-base)] ease-[var(--lp-ease)] hover:-translate-y-0.5 hover:border-[var(--lp-primary-300)] sm:flex-initial sm:px-5"
              style={{ fontSize: "var(--lp-text-sm)" }}
            >
              {secondaryLabel}
            </a>
          </div>
          <p
            className="mt-6 text-[var(--lp-muted)]"
            style={{ fontSize: "var(--lp-text-sm)", lineHeight: leading }}
          >
            {locale === "bn"
              ? "নিরাপদ চেকআউট · দ্রুত অনবোর্ডিং · ডেডিকেটেড সাপোর্ট"
              : "Secure checkout · Fast onboarding · Human support"}
          </p>
        </div>

        <div className="relative mx-auto min-w-0 w-full max-w-lg md:justify-self-end" id="lp-product">
          <motion.div
            className="relative rotate-[-2deg] md:rotate-[-3deg]"
            style={{ transformOrigin: "center center" }}
            initial={reduced ? false : { opacity: 0, y: 24, rotate: -4 }}
            animate={{ opacity: 1, y: 0, rotate: locale === "bn" ? -2.5 : -3 }}
            transition={{ duration: 0.55, ease: [0.2, 0.7, 0.1, 1] }}
          >
            <div
              className="overflow-hidden rounded-[var(--lp-radius-xl)] border border-[var(--lp-border)] bg-[var(--lp-surface)]"
              style={{ boxShadow: "var(--lp-shadow-lg)" }}
            >
              <div className="flex items-center gap-1.5 border-b border-[var(--lp-border)] bg-[var(--lp-surface-alt)] px-3 py-2">
                <span className="h-2.5 w-2.5 rounded-full bg-red-400/90" />
                <span className="h-2.5 w-2.5 rounded-full bg-amber-400/90" />
                <span className="h-2.5 w-2.5 rounded-full bg-emerald-400/90" />
                <span className="ml-2 flex-1 truncate rounded bg-[var(--lp-bg)] px-2 py-0.5 text-[10px] text-[var(--lp-muted)]">
                  app.example.com/dashboard
                </span>
              </div>
              <div className="relative aspect-[16/10] bg-gradient-to-br from-[var(--lp-primary-50)] via-[var(--lp-bg)] to-[var(--lp-surface-alt)]">
                {block.bannerUrl ? (
                  <Image
                    src={block.bannerUrl}
                    alt=""
                    fill
                    className={landingImageObjectClassName(block.bannerObjectFit, block.bannerObjectPosition)}
                    sizes="(max-width: 768px) 100vw, 480px"
                    priority
                  />
                ) : (
                  <div className="flex h-full flex-col items-center justify-center gap-2 p-6 text-center text-[var(--lp-muted)]">
                    <div
                      className="rounded-[var(--lp-radius-md)] border border-dashed border-[var(--lp-primary-200)] bg-[var(--lp-surface)]/80 px-4 py-3 font-medium text-[var(--lp-primary-700)]"
                      style={{ fontSize: "var(--lp-text-sm)" }}
                    >
                      {locale === "bn" ? "প্রোডাক্ট স্ক্রিনশট যোগ করুন" : "Add a product screenshot"}
                    </div>
                    <span style={{ fontSize: "var(--lp-text-xs)" }}>
                      {locale === "bn" ? "হিরো ব্লকে ব্যানার ইমেজ সেট করুন" : "Set banner image on the hero block"}
                    </span>
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </header>
  );
}
