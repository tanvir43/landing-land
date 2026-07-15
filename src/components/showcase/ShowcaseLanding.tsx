import Link from "next/link";
import { ArrowRight, Sparkles } from "lucide-react";

import type { ShowcaseFeaturedPublicConfig } from "@/lib/showcase-featured";
import type { ShowcaseGalleryCard } from "@/lib/showcase-gallery";
import { ShowcaseHero } from "@/components/showcase/ShowcaseHero";
import { ShowcaseWorkflow } from "@/components/showcase/ShowcaseWorkflow";
import { MarketingHeader } from "@/components/marketing/MarketingHeader";
import {
  TemplateCatalog,
  type CatalogItem,
} from "@/components/templates/TemplateCatalog";

export function ShowcaseLanding({
  featured,
  galleryCards = [],
  catalogItems = [],
}: {
  featured: ShowcaseFeaturedPublicConfig;
  galleryCards?: ShowcaseGalleryCard[];
  catalogItems?: CatalogItem[];
}) {
  const year = new Date().getFullYear();
  const exampleHref = featured.exampleHref;

  return (
    <div className="so-marketing-page">
      <MarketingHeader>
        <Link href="/admin/login" className="so-nav-link">
          সাইন ইন
        </Link>
      </MarketingHeader>

      <ShowcaseHero featured={featured} galleryCards={galleryCards} />

      {catalogItems.length > 0 ? (
        <section id="templates" className="so-marketing-container so-section-spacing">
          <div className="so-section-header">
            <p className="so-section-eyebrow">সব টেমপ্লেট</p>
            <h2 className="so-section-title mt-3 sm:text-4xl">
              আপনার পণ্যের জন্য টেমপ্লেট বেছে নিন
            </h2>
            <p className="so-section-desc">
              প্রতিটার লাইভ প্রিভিউ আর দাম দেখে নিন। যেটা ভালো লাগে, সেটা দিয়েই ল্যান্ডিং পেজ বানানো
              শুরু করতে পারবেন।
            </p>
          </div>

          <div className="mt-14 lg:mt-16">
            <TemplateCatalog items={catalogItems} />
          </div>
        </section>
      ) : null}

      <section id="features" className="so-marketing-container so-section-spacing">
        <div className="so-section-header">
          <h2 className="so-section-title">
            ল্যান্ডিং পেজ থেকে অর্ডার — সবকিছু এক প্ল্যাটফর্মে
          </h2>
          <p className="so-section-desc">
            কনভার্শন-ফোকাসড ল্যান্ডিং বানান, Meta Pixel ও GA4 দিয়ে ট্র্যাক করুন, COD অর্ডার ও
            WhatsApp চেকআউট — Sniporder-এ কোডিং ছাড়াই শুরু করুন।
          </p>
        </div>

        <ShowcaseWorkflow />
      </section>

      <section id="live-example" className="border-y border-neutral-200/80 bg-neutral-50/80">
        <div className="so-marketing-container grid items-center gap-12 py-20 sm:gap-14 sm:py-24 lg:grid-cols-2">
          <div>
            <p className="so-section-eyebrow">{featured.sectionEyebrow}</p>
            <h2 className="so-section-title mt-3">{featured.headline}</h2>
            <p className="so-section-desc mt-4 text-left">{featured.body}</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href={exampleHref} className="so-btn-primary px-5 py-3 text-sm">
                {featured.visitStorefrontCta}
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link href="/admin/login" className="so-btn-secondary px-5 py-3 text-sm">
                টেন্যান্ট অ্যাডমিন সাইন ইন
              </Link>
            </div>
          </div>

          <div className="relative lg:pl-4">
            <div className="absolute -inset-4 -z-10 rounded-3xl bg-emerald-100/50 blur-2xl" aria-hidden />
            <div className="so-card overflow-hidden border-neutral-200/60 bg-neutral-900 p-8 shadow-xl hover:translate-y-0 hover:shadow-xl">
              <p className="so-section-eyebrow text-emerald-400/90">{featured.cardEyebrow}</p>
              <p className="mt-4 text-2xl font-bold tracking-tight text-white">{featured.cardTitle}</p>
              <p className="mt-1.5 text-sm leading-relaxed text-neutral-400">{featured.cardSubtitle}</p>
              <dl className="mt-7 grid grid-cols-3 gap-3 text-center">
                {[
                  { k: "Storefront", v: "Live" },
                  { k: "Checkout", v: "COD" },
                  { k: "Channel", v: "WhatsApp" },
                ].map(({ k, v }) => (
                  <div
                    key={k}
                    className="rounded-xl border border-white/10 bg-white/[0.07] p-3.5 backdrop-blur-sm"
                  >
                    <dt className="text-[10px] font-medium uppercase tracking-wider text-emerald-300/70">
                      {k}
                    </dt>
                    <dd className="mt-1.5 text-sm font-semibold text-white">{v}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
        </div>
      </section>

      <section className="so-marketing-container so-section-spacing text-center">
        <h2 className="so-section-title">
          টেমপ্লেট দিয়ে আজই শুরু করুন
        </h2>
        <p className="so-section-desc mx-auto max-w-xl">
          নতুন করে ডিজাইন ভাবার দরকার নেই। একটা টেমপ্লেট বেছে নিলেই ল্যান্ডিং পেজ, COD আর WhatsApp
          রেডি—আপনি শুধু আপনার পণ্য আর অফার বসিয়ে দিন।
        </p>
        <div className="mt-9 flex flex-wrap justify-center gap-3">
          <Link href="/templates" className="so-btn-primary px-7 py-3 text-sm font-bold">
            টেমপ্লেট দিয়ে শুরু করুন
            <ArrowRight className="h-4 w-4" />
          </Link>
          <a
            href="mailto:hello@sniporder.com?subject=Sniporder%20tenant"
            className="so-btn-secondary px-7 py-3 text-sm font-bold"
          >
            যোগাযোগ করুন
          </a>
        </div>
      </section>

      <footer className="border-t border-neutral-200/80 bg-white py-10">
        <div className="so-marketing-container flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#059669] text-white shadow-sm">
              <Sparkles className="h-4 w-4" />
            </span>
            <span className="text-base font-bold tracking-tight text-neutral-900">Sniporder</span>
          </div>
          <p className="text-sm text-neutral-500">© {year} Sniporder</p>
        </div>
      </footer>
    </div>
  );
}
