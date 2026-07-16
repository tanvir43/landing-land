"use client";

import { CTAGroup } from "@/components/showcase/hero/CTAGroup";
import { TrustIndicators } from "@/components/showcase/hero/TrustIndicators";
import { EditableText } from "@/components/landing-builder/edit/EditableText";
import type { MarketingHomepageCopy } from "@/lib/marketing-homepage-copy";
import type { MarketingHomepageLayout } from "@/lib/marketing-homepage-layout";

import styles from "../ShowcaseHero.module.css";

const M = "__marketing__";

export function HeroContent({
  copy,
  layout,
  className = "",
}: {
  copy: MarketingHomepageCopy;
  layout: MarketingHomepageLayout;
  className?: string;
}) {
  return (
    <div className={`max-w-xl ${styles.enter} ${className}`}>
      <EditableText
        blockId={M}
        path="heroPill"
        settingsKey="heroPill"
        value={copy.heroPill}
        as="p"
        className="inline-flex items-center rounded-full border border-emerald-200/80 bg-emerald-50/90 px-3.5 py-1 text-xs font-medium tracking-wide text-emerald-800 sm:text-[13px]"
        removable
      />

      <h1
        className={`mt-8 text-balance text-[2rem] leading-[1.14] tracking-tight sm:text-[2.5rem] lg:text-[2.65rem] xl:text-[2.85rem] ${styles.enterDelay1}`}
      >
        <EditableText
          blockId={M}
          path="heroHeadlineLead"
          settingsKey="heroHeadlineLead"
          value={copy.heroHeadlineLead}
          as="span"
          className={styles.heroHeadlineLead}
          removable
        />{" "}
        <EditableText
          blockId={M}
          path="heroHeadlineAccent"
          settingsKey="heroHeadlineAccent"
          value={copy.heroHeadlineAccent}
          as="span"
          className={`${styles.heroHeadlineAccent} text-[1.08em] sm:text-[1.06em]`}
          removable
        />
      </h1>

      <EditableText
        blockId={M}
        path="heroDescription"
        settingsKey="heroDescription"
        value={copy.heroDescription}
        as="p"
        className={`${styles.heroDescription} mt-7 text-lg leading-relaxed text-neutral-600 sm:mt-8 sm:text-[19px] sm:leading-8 ${styles.enterDelay1}`}
        multiline
        removable
      />

      <CTAGroup
        items={[
          {
            href: "/templates",
            label: copy.heroCtaPrimary,
            variant: "primary",
            settingsKey: "heroCtaPrimary",
          },
          {
            href: "/admin/login",
            label: copy.heroCtaSecondary,
            variant: "secondary",
            settingsKey: "heroCtaSecondary",
          },
        ]}
      />
      <TrustIndicators items={layout.trustItems} />
    </div>
  );
}
