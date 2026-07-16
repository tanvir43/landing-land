"use client";

import Link from "next/link";
import { ArrowRight, Box } from "lucide-react";

import { EditableText } from "@/components/landing-builder/edit/EditableText";
import { useEditController } from "@/components/landing-builder/edit/EditController";
import {
  editableLinkClickGuard,
  editableLinkMouseDownGuard,
} from "@/components/landing-builder/edit/editable-link-guard";
import {
  MarketingAddButton,
  MarketingRemoveChipButton,
  MarketingSection,
} from "@/components/showcase/edit/MarketingSectionChrome";
import { useMarketingEdit } from "@/components/showcase/edit/MarketingEditContext";
import type { MarketingHomepageCopy } from "@/lib/marketing-homepage-copy";
import type {
  MarketingHomepageLayout,
  MarketingPackageId,
} from "@/lib/marketing-homepage-layout";

const M = "__marketing__";
const ACCENT = "#4f46e5";

type PackageMeta = {
  id: MarketingPackageId;
  nameKey: keyof MarketingHomepageCopy;
  priceKey: keyof MarketingHomepageCopy;
  periodKey: keyof MarketingHomepageCopy;
  blurbKey: keyof MarketingHomepageCopy;
  ctaKey: keyof MarketingHomepageCopy;
  href: string;
  featured?: boolean;
};

const PACKAGES: PackageMeta[] = [
  {
    id: "regular",
    nameKey: "pkgRegularName",
    priceKey: "pkgRegularPrice",
    periodKey: "pkgRegularPeriod",
    blurbKey: "pkgRegularBlurb",
    ctaKey: "pkgRegularCta",
    href: "/templates",
  },
  {
    id: "standard",
    nameKey: "pkgStandardName",
    priceKey: "pkgStandardPrice",
    periodKey: "pkgStandardPeriod",
    blurbKey: "pkgStandardBlurb",
    ctaKey: "pkgStandardCta",
    href: "/templates",
    featured: true,
  },
  {
    id: "premium",
    nameKey: "pkgPremiumName",
    priceKey: "pkgPremiumPrice",
    periodKey: "pkgPremiumPeriod",
    blurbKey: "pkgPremiumBlurb",
    ctaKey: "pkgPremiumCta",
    href: "/templates",
  },
  {
    id: "custom",
    nameKey: "pkgCustomName",
    priceKey: "pkgCustomPrice",
    periodKey: "pkgCustomPeriod",
    blurbKey: "pkgCustomBlurb",
    ctaKey: "pkgCustomCta",
    href: "mailto:hello@sniporder.com?subject=Custom%20Development",
  },
];

function FeatureRow({
  pkg,
  index,
  value,
  featured,
}: {
  pkg: MarketingPackageId;
  index: number;
  value: string;
  featured: boolean;
}) {
  const edit = useMarketingEdit();

  return (
    <li className="group/mkt-item relative flex items-start gap-3">
      <MarketingRemoveChipButton
        label="Remove feature"
        onClick={() => edit?.removePackageFeature(pkg, index)}
      />
      <span
        className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md ${
          featured ? "bg-white" : "bg-[#4f46e5]"
        }`}
        aria-hidden
      >
        <svg
          viewBox="0 0 12 12"
          className="h-3 w-3"
          fill="none"
          stroke={featured ? ACCENT : "#fff"}
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M2.5 6.2 4.8 8.5 9.5 3.5" />
        </svg>
      </span>
      {edit ? (
        <span
          contentEditable
          suppressContentEditableWarning
          data-lp-editable
          className={`min-w-0 flex-1 text-sm leading-relaxed outline-none ${
            featured ? "text-white/90" : "text-neutral-600"
          }`}
          onBlur={(e) => {
            const next = e.currentTarget.textContent ?? "";
            if (next !== value) edit.updatePackageFeature(pkg, index, next);
          }}
        >
          {value}
        </span>
      ) : (
        <span
          className={`min-w-0 flex-1 text-sm leading-relaxed ${
            featured ? "text-white/90" : "text-neutral-600"
          }`}
        >
          {value}
        </span>
      )}
    </li>
  );
}

function PackageCta({
  href,
  settingsKey,
  label,
  featured,
}: {
  href: string;
  settingsKey: keyof MarketingHomepageCopy;
  label: string;
  featured: boolean;
}) {
  const editing = Boolean(useEditController());
  const className = featured
    ? "inline-flex w-full items-center justify-center gap-2 rounded-full bg-white px-5 py-3.5 text-sm font-semibold text-[#4f46e5] shadow-sm transition hover:bg-indigo-50"
    : "inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#4f46e5] px-5 py-3.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#4338ca]";

  const inner = (
    <>
      <EditableText
        blockId={M}
        path={settingsKey}
        settingsKey={settingsKey}
        value={label}
        removable
      />
      <ArrowRight className="h-4 w-4 shrink-0" strokeWidth={2.25} aria-hidden />
    </>
  );

  if (href.startsWith("mailto:")) {
    return (
      <a
        href={href}
        className={className}
        onMouseDown={(e) => editableLinkMouseDownGuard(editing, e)}
        onClick={(e) => editableLinkClickGuard(editing, e)}
      >
        {inner}
      </a>
    );
  }

  return (
    <Link
      href={href}
      className={className}
      onMouseDown={(e) => editableLinkMouseDownGuard(editing, e)}
      onClick={(e) => editableLinkClickGuard(editing, e)}
    >
      {inner}
    </Link>
  );
}

export function ShowcasePackages({
  copy,
  layout,
}: {
  copy: MarketingHomepageCopy;
  layout: MarketingHomepageLayout;
}) {
  const edit = useMarketingEdit();

  return (
    <MarketingSection id="packages" layout={layout}>
      <section id="packages" className="relative overflow-hidden bg-[#eef1f8]">
        <div className="so-marketing-container relative so-section-spacing">
          <div className="mx-auto max-w-2xl text-center">
            <EditableText
              blockId={M}
              path="packagesTitle"
              settingsKey="packagesTitle"
              value={copy.packagesTitle}
              as="h2"
              className="text-balance text-3xl font-bold tracking-tight text-neutral-900 sm:text-4xl"
              removable
            />
            <EditableText
              blockId={M}
              path="packagesSubtitle"
              settingsKey="packagesSubtitle"
              value={copy.packagesSubtitle}
              as="p"
              className="mx-auto mt-4 max-w-xl text-base leading-relaxed text-neutral-500"
              multiline
              removable
            />
          </div>

          <div className="mt-14 grid items-stretch gap-6 sm:grid-cols-2 xl:grid-cols-4">
            {PACKAGES.map((pkg) => {
              const featured = Boolean(pkg.featured);
              const features = layout.packageFeatures[pkg.id];

              return (
                <article
                  key={pkg.id}
                  className={`relative flex h-full flex-col rounded-[1.75rem] p-7 shadow-[0_20px_50px_-28px_rgba(79,70,229,0.35)] sm:p-8 ${
                    featured
                      ? "bg-[#4f46e5] text-white xl:scale-[1.02]"
                      : "border border-white/80 bg-white text-neutral-900"
                  }`}
                >
                  {featured ? (
                    <div className="mb-4">
                      <EditableText
                        blockId={M}
                        path="packagesOfferBadge"
                        settingsKey="packagesOfferBadge"
                        value={copy.packagesOfferBadge}
                        as="span"
                        className="inline-flex rounded-full bg-white/15 px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wide text-white"
                        removable
                      />
                    </div>
                  ) : null}

                  <div className="flex items-center gap-3">
                    <span
                      className={`flex h-11 w-11 items-center justify-center rounded-2xl ${
                        featured ? "bg-white" : "bg-[#eef2ff]"
                      }`}
                      aria-hidden
                    >
                      <Box
                        className="h-5 w-5"
                        style={{ color: ACCENT }}
                        strokeWidth={2}
                      />
                    </span>
                    <EditableText
                      blockId={M}
                      path={pkg.nameKey}
                      settingsKey={pkg.nameKey}
                      value={copy[pkg.nameKey]}
                      as="h3"
                      className={`text-xl font-bold tracking-tight ${
                        featured ? "text-white" : "text-neutral-900"
                      }`}
                      removable
                    />
                  </div>

                  <div className="mt-7 flex flex-wrap items-baseline gap-1.5">
                    <EditableText
                      blockId={M}
                      path={pkg.priceKey}
                      settingsKey={pkg.priceKey}
                      value={copy[pkg.priceKey]}
                      as="span"
                      className={`text-4xl font-bold tracking-tight sm:text-[2.65rem] ${
                        featured ? "text-white" : "text-neutral-900"
                      }`}
                      removable
                    />
                    <EditableText
                      blockId={M}
                      path={pkg.periodKey}
                      settingsKey={pkg.periodKey}
                      value={copy[pkg.periodKey]}
                      as="span"
                      className={`text-sm font-medium ${
                        featured ? "text-white/70" : "text-neutral-400"
                      }`}
                      removable
                    />
                  </div>

                  <EditableText
                    blockId={M}
                    path={pkg.blurbKey}
                    settingsKey={pkg.blurbKey}
                    value={copy[pkg.blurbKey]}
                    as="p"
                    className={`mt-4 text-sm leading-relaxed ${
                      featured ? "text-white/80" : "text-neutral-500"
                    }`}
                    multiline
                    removable
                  />

                  <div
                    className={`my-7 h-px w-full ${
                      featured ? "bg-white/20" : "bg-neutral-200/90"
                    }`}
                    aria-hidden
                  />

                  <ul className="flex flex-1 flex-col gap-3.5">
                    {features.map((feat, index) => (
                      <FeatureRow
                        key={`${pkg.id}-${index}`}
                        pkg={pkg.id}
                        index={index}
                        value={feat}
                        featured={featured}
                      />
                    ))}
                  </ul>

                  <div className="mt-4">
                    <MarketingAddButton
                      label="Add feature"
                      onClick={() => edit?.addPackageFeature(pkg.id)}
                    />
                  </div>

                  <div className="mt-8">
                    <PackageCta
                      href={pkg.href}
                      settingsKey={pkg.ctaKey}
                      label={copy[pkg.ctaKey]}
                      featured={featured}
                    />
                    {featured ? (
                      <EditableText
                        blockId={M}
                        path="packagesSeeAll"
                        settingsKey="packagesSeeAll"
                        value={copy.packagesSeeAll}
                        as="p"
                        className="mt-3 text-center text-xs text-white/65"
                        removable
                      />
                    ) : (
                      <p className="mt-3 text-center text-xs text-neutral-400">
                        {copy.packagesSeeAll}
                      </p>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>
    </MarketingSection>
  );
}
