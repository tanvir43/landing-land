"use client";

import Link from "next/link";
import { ArrowRight, Sparkles } from "lucide-react";

import type { ShowcaseFeaturedPublicConfig } from "@/lib/showcase-featured";
import type { ShowcaseGalleryCard } from "@/lib/showcase-gallery";
import type { MarketingHomepageCopy } from "@/lib/marketing-homepage-copy";
import { formatMarketingCopyright } from "@/lib/marketing-homepage-copy";
import type { MarketingHomepageLayout } from "@/lib/marketing-homepage-layout";
import { ShowcaseHero } from "@/components/showcase/ShowcaseHero";
import { ShowcaseWorkflow } from "@/components/showcase/ShowcaseWorkflow";
import { ShowcasePackages } from "@/components/showcase/ShowcasePackages";
import { MarketingHeader } from "@/components/marketing/MarketingHeader";
import { MarketingSection } from "@/components/showcase/edit/MarketingSectionChrome";
import {
  TemplateCatalog,
  type CatalogItem,
} from "@/components/templates/TemplateCatalog";
import { EditableText } from "@/components/landing-builder/edit/EditableText";
import { useEditController } from "@/components/landing-builder/edit/EditController";
import {
  editableLinkClickGuard,
  editableLinkMouseDownGuard,
} from "@/components/landing-builder/edit/editable-link-guard";

const M = "__marketing__";

function MarketingLink({
  href,
  className,
  children,
}: {
  href: string;
  className?: string;
  children: React.ReactNode;
}) {
  const editing = Boolean(useEditController());
  return (
    <Link
      href={href}
      className={className}
      onMouseDown={(e) => editableLinkMouseDownGuard(editing, e)}
      onClick={(e) => editableLinkClickGuard(editing, e)}
    >
      {children}
    </Link>
  );
}

function MarketingMailto({
  href,
  className,
  children,
}: {
  href: string;
  className?: string;
  children: React.ReactNode;
}) {
  const editing = Boolean(useEditController());
  return (
    <a
      href={href}
      className={className}
      onMouseDown={(e) => editableLinkMouseDownGuard(editing, e)}
      onClick={(e) => editableLinkClickGuard(editing, e)}
    >
      {children}
    </a>
  );
}

function FooterCopyright({ template }: { template: string }) {
  const editing = Boolean(useEditController());
  const year = new Date().getFullYear();
  const display = editing ? template : formatMarketingCopyright(template, year);
  return (
    <EditableText
      blockId={M}
      path="footerCopyright"
      settingsKey="footerCopyright"
      value={display}
      as="p"
      className="text-sm text-neutral-500"
      removable
    />
  );
}

export function ShowcaseLanding({
  featured,
  galleryCards = [],
  catalogItems = [],
  copy,
  layout,
}: {
  featured: ShowcaseFeaturedPublicConfig;
  galleryCards?: ShowcaseGalleryCard[];
  catalogItems?: CatalogItem[];
  copy: MarketingHomepageCopy;
  layout: MarketingHomepageLayout;
}) {
  const exampleHref = featured.exampleHref;

  return (
    <div className="so-marketing-page">
      <MarketingHeader navLinks={layout.navLinks} />

      <MarketingSection id="hero" layout={layout}>
        <ShowcaseHero
          featured={featured}
          galleryCards={galleryCards}
          copy={copy}
          layout={layout}
        />
      </MarketingSection>

      {catalogItems.length > 0 ? (
        <MarketingSection id="templates" layout={layout}>
          <section id="templates" className="so-marketing-container so-section-spacing">
            <div className="so-section-header">
              <EditableText
                blockId={M}
                path="templatesEyebrow"
                settingsKey="templatesEyebrow"
                value={copy.templatesEyebrow}
                as="p"
                className="so-section-eyebrow"
                removable
              />
              <EditableText
                blockId={M}
                path="templatesTitle"
                settingsKey="templatesTitle"
                value={copy.templatesTitle}
                as="h2"
                className="so-section-title mt-3 sm:text-4xl"
                removable
              />
              <EditableText
                blockId={M}
                path="templatesDesc"
                settingsKey="templatesDesc"
                value={copy.templatesDesc}
                as="p"
                className="so-section-desc"
                multiline
                removable
              />
            </div>

            <div className="mt-14 lg:mt-16">
              <TemplateCatalog items={catalogItems} />
            </div>
          </section>
        </MarketingSection>
      ) : null}

      <MarketingSection id="features" layout={layout}>
        <section id="features" className="so-marketing-container so-section-spacing">
          <div className="so-section-header">
            <EditableText
              blockId={M}
              path="featuresTitle"
              settingsKey="featuresTitle"
              value={copy.featuresTitle}
              as="h2"
              className="so-section-title"
              removable
            />
            <EditableText
              blockId={M}
              path="featuresDesc"
              settingsKey="featuresDesc"
              value={copy.featuresDesc}
              as="p"
              className="so-section-desc"
              multiline
              removable
            />
          </div>

          <ShowcaseWorkflow copy={copy} />
        </section>
      </MarketingSection>

      <ShowcasePackages copy={copy} layout={layout} />

      <MarketingSection id="liveExample" layout={layout}>
        <section id="live-example" className="border-y border-neutral-200/80 bg-neutral-50/80">
          <div className="so-marketing-container grid items-center gap-12 py-20 sm:gap-14 sm:py-24 lg:grid-cols-2">
            <div>
              <EditableText
                blockId={M}
                path="sectionEyebrow"
                settingsKey="sectionEyebrow"
                value={copy.sectionEyebrow}
                as="p"
                className="so-section-eyebrow"
                removable
              />
              <EditableText
                blockId={M}
                path="headline"
                settingsKey="headline"
                value={copy.headline}
                as="h2"
                className="so-section-title mt-3"
                removable
              />
              <EditableText
                blockId={M}
                path="body"
                settingsKey="body"
                value={copy.body}
                as="p"
                className="so-section-desc mt-4 text-left"
                multiline
                removable
              />
              <div className="mt-8 flex flex-wrap gap-3">
                <MarketingLink
                  href={exampleHref}
                  className="so-btn-primary inline-flex items-center gap-2 px-5 py-3 text-sm"
                >
                  <EditableText
                    blockId={M}
                    path="visitStorefrontCta"
                    settingsKey="visitStorefrontCta"
                    value={copy.visitStorefrontCta}
                    removable
                  />
                  <ArrowRight className="h-4 w-4 shrink-0" />
                </MarketingLink>
                <MarketingLink href="/admin/login" className="so-btn-secondary px-5 py-3 text-sm">
                  <EditableText
                    blockId={M}
                    path="liveExampleAdminCta"
                    settingsKey="liveExampleAdminCta"
                    value={copy.liveExampleAdminCta}
                    removable
                  />
                </MarketingLink>
              </div>
            </div>

            <div className="relative lg:pl-4">
              <div className="absolute -inset-4 -z-10 rounded-3xl bg-emerald-100/50 blur-2xl" aria-hidden />
              <div className="so-card overflow-hidden border-neutral-200/60 bg-neutral-900 p-8 shadow-xl hover:translate-y-0 hover:shadow-xl">
                <EditableText
                  blockId={M}
                  path="cardEyebrow"
                  settingsKey="cardEyebrow"
                  value={copy.cardEyebrow}
                  as="p"
                  className="so-section-eyebrow text-emerald-400/90"
                  removable
                />
                <EditableText
                  blockId={M}
                  path="cardTitle"
                  settingsKey="cardTitle"
                  value={copy.cardTitle}
                  as="p"
                  className="mt-4 text-2xl font-bold tracking-tight text-white"
                  removable
                />
                <EditableText
                  blockId={M}
                  path="cardSubtitle"
                  settingsKey="cardSubtitle"
                  value={copy.cardSubtitle}
                  as="p"
                  className="mt-1.5 text-sm leading-relaxed text-neutral-400"
                  removable
                />
                <dl className="mt-7 grid grid-cols-3 gap-3 text-center">
                  {(
                    [
                      ["liveStat1Label", "liveStat1Value"],
                      ["liveStat2Label", "liveStat2Value"],
                      ["liveStat3Label", "liveStat3Value"],
                    ] as const
                  ).map(([labelKey, valueKey]) => (
                    <div
                      key={labelKey}
                      className="rounded-xl border border-white/10 bg-white/[0.07] p-3.5 backdrop-blur-sm"
                    >
                      <dt className="text-[10px] font-medium uppercase tracking-wider text-emerald-300/70">
                        <EditableText
                          blockId={M}
                          path={labelKey}
                          settingsKey={labelKey}
                          value={copy[labelKey]}
                          removable
                        />
                      </dt>
                      <dd className="mt-1.5 text-sm font-semibold text-white">
                        <EditableText
                          blockId={M}
                          path={valueKey}
                          settingsKey={valueKey}
                          value={copy[valueKey]}
                          removable
                        />
                      </dd>
                    </div>
                  ))}
                </dl>
              </div>
            </div>
          </div>
        </section>
      </MarketingSection>

      <MarketingSection id="bottomCta" layout={layout}>
        <section className="so-marketing-container so-section-spacing text-center">
          <EditableText
            blockId={M}
            path="bottomTitle"
            settingsKey="bottomTitle"
            value={copy.bottomTitle}
            as="h2"
            className="so-section-title"
            removable
          />
          <EditableText
            blockId={M}
            path="bottomDesc"
            settingsKey="bottomDesc"
            value={copy.bottomDesc}
            as="p"
            className="so-section-desc mx-auto max-w-xl"
            multiline
            removable
          />
          <div className="mt-9 flex flex-wrap justify-center gap-3">
            <MarketingLink
              href="/templates"
              className="so-btn-primary inline-flex items-center gap-2 px-7 py-3 text-sm font-bold"
            >
              <EditableText
                blockId={M}
                path="bottomCtaPrimary"
                settingsKey="bottomCtaPrimary"
                value={copy.bottomCtaPrimary}
                removable
              />
              <ArrowRight className="h-4 w-4 shrink-0" />
            </MarketingLink>
            <MarketingMailto
              href="mailto:hello@sniporder.com?subject=Sniporder%20tenant"
              className="so-btn-secondary px-7 py-3 text-sm font-bold"
            >
              <EditableText
                blockId={M}
                path="bottomCtaSecondary"
                settingsKey="bottomCtaSecondary"
                value={copy.bottomCtaSecondary}
                removable
              />
            </MarketingMailto>
          </div>
        </section>
      </MarketingSection>

      <MarketingSection id="footer" layout={layout}>
        <footer className="border-t border-neutral-200/80 bg-white py-10">
          <div className="so-marketing-container flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
            <div className="flex items-center gap-2.5">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#059669] text-white shadow-sm">
                <Sparkles className="h-4 w-4" />
              </span>
              <EditableText
                blockId={M}
                path="footerBrand"
                settingsKey="footerBrand"
                value={copy.footerBrand}
                as="span"
                className="text-base font-bold tracking-tight text-neutral-900"
                removable
              />
            </div>
            <FooterCopyright template={copy.footerCopyright} />
          </div>
        </footer>
      </MarketingSection>
    </div>
  );
}
