import Link from "next/link";
import {
  LayoutTemplate,
  ShoppingCart,
  MessageCircle,
  ArrowRight,
  Sparkles,
  BarChart3,
} from "lucide-react";

import type { ShowcaseFeaturedPublicConfig } from "@/lib/showcase-featured";
import type { ShowcaseGalleryCard } from "@/lib/showcase-gallery";
import { ShowcaseGallery } from "@/components/showcase/ShowcaseGallery";

const HERO_IMAGE =
  "https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=1920&q=80";

const features = [
  {
    icon: LayoutTemplate,
    title: "ল্যান্ডিং পেজ বিল্ডার",
    body: "হিরো, ট্রাস্ট ব্যাজ, টেস্টিমোনিয়াল, ভ্যারিয়েন্ট ও WhatsApp CTA — মডুলার ব্লক দিয়ে কনভার্শন-ফোকাসড পেজ বানান।",
  },
  {
    icon: BarChart3,
    title: "Meta Pixel, Conversion API (CAPI) ও GA4",
    body: "অ্যাডমিন প্যানেল থেকে শুধু সেটআপ করুন, কোনো কোড লিখা ছাড়া।",
  },
  {
    icon: ShoppingCart,
    title: "অর্ডার ও লিড CRM",
    body: "COD অর্ডার ও ইনবাউন্ড লিড এক ড্যাশবোর্ডে। স্ট্যাটাস, এক্সপোর্ট ও টেন্যান্ট-ভিত্তিক রিপোর্ট।",
  },
  {
    icon: MessageCircle,
    title: "WhatsApp-ফার্স্ট চেকআউট",
    body: "ক্রেতারা WhatsApp বা ফোনে অর্ডার কনফার্ম করেন। পেমেন্ট গেটওয়ে ছাড়াই শুরু — লোকাল কমার্সের জন্য।",
  },
];

export function ShowcaseLanding({
  featured,
  galleryCards = [],
}: {
  featured: ShowcaseFeaturedPublicConfig;
  galleryCards?: ShowcaseGalleryCard[];
}) {
  const year = new Date().getFullYear();
  const exampleHref = featured.exampleHref;

  return (
    <div className="min-h-screen bg-white font-bengali text-neutral-900">
      <header className="sticky top-0 z-40 border-b border-neutral-200/80 bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3.5 sm:px-6">
          <Link href="/" className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-md bg-[#059669] text-white shadow-sm">
              <BarChart3 className="h-5 w-5" strokeWidth={2.25} />
            </span>
            <span className="text-xl font-bold tracking-tight text-neutral-900">Sniporder</span>
          </Link>
          <Link
            href="/admin/login"
            className="text-[15px] font-medium text-neutral-900 transition hover:text-[#059669]"
          >
            সাইন ইন
          </Link>
        </div>
      </header>

      <section className="relative flex min-h-[calc(100vh-57px)] min-h-[calc(100dvh-57px)] items-center justify-center overflow-hidden">
        <div
          className="absolute inset-0 bg-cover bg-center bg-no-repeat"
          style={{ backgroundImage: `url(${HERO_IMAGE})` }}
          aria-hidden
        />
        <div className="absolute inset-0 bg-black/65" aria-hidden />

        <div className="relative z-10 mx-auto w-full max-w-4xl px-4 py-16 text-center sm:px-6 sm:py-20">
          <p className="inline-flex items-center rounded-full border border-emerald-400/50 bg-emerald-950/80 px-4 py-1.5 text-xs font-medium text-emerald-300 sm:text-[13px]">
            Meta Pixel · CAPI · Custom Domain · Ready Templates
          </p>

          <h1 className="mt-6 text-balance text-[1.75rem] font-bold leading-[1.25] tracking-tight text-white sm:mt-8 sm:text-4xl md:text-[2.75rem] lg:text-5xl">
            আপনার পণ্যের জন্য মিনিটের মধ্যেই তৈরি করুন প্রফেশনাল ল্যান্ডিং পেজ।
          </h1>

          <div className="mx-auto mt-6 max-w-2xl space-y-4 text-base leading-relaxed text-white/95 sm:mt-8 sm:text-lg sm:leading-relaxed">
            <p>
              Facebook Ads থেকে ভিজিটর আসছে, কিন্তু অর্ডার আসছে না?
            </p>
            <p>
              Sniporder-এর সাহায্যে কোনো কোডিং ছাড়াই তৈরি করুন দ্রুত, মোবাইল-ফ্রেন্ডলি এবং
              কনভার্শন-ফোকাসড ল্যান্ডিং পেজ। Meta Pixel, CAPI, Custom Domain এবং
              Ready-to-Use Templates দিয়ে শুরু করুন আজই।
            </p>
          </div>

          <div className="mt-10 flex flex-col items-stretch justify-center gap-3 sm:mt-12 sm:flex-row sm:items-center">
            <Link
              href={exampleHref}
              className="inline-flex items-center justify-center rounded-lg border border-white/35 bg-white/10 px-8 py-3.5 text-base font-semibold text-white backdrop-blur-sm transition hover:bg-white/20"
            >
              ফ্রি ডেমো দেখুন
            </Link>
            <Link
              href="/admin/login"
              className="inline-flex items-center justify-center rounded-lg bg-[#059669] px-8 py-3.5 text-base font-bold text-white shadow-md transition hover:bg-[#047857]"
            >
              শুরু করুন
            </Link>
          </div>
        </div>
      </section>

      <section id="features" className="mx-auto max-w-6xl px-4 py-20 sm:px-6">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-2xl font-bold text-neutral-900 sm:text-3xl">
            ল্যান্ডিং পেজ থেকে অর্ডার — সবকিছু এক প্ল্যাটফর্মে
          </h2>
          <p className="mt-4 text-base leading-relaxed text-neutral-600">
            কনভার্শন-ফোকাসড ল্যান্ডিং বানান, Meta Pixel ও GA4 দিয়ে ট্র্যাক করুন, COD অর্ডার ও
            WhatsApp চেকআউট — Sniporder-এ কোডিং ছাড়াই শুরু করুন।
          </p>
        </div>

        <div className="mt-14 grid gap-6 sm:grid-cols-2">
          {features.map(({ icon: Icon, title, body }) => (
            <div
              key={title}
              className="rounded-2xl border border-neutral-200 bg-white p-6 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
            >
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-50 text-[#059669]">
                <Icon className="h-6 w-6" />
              </div>
              <h3 className="mt-4 text-lg font-semibold text-neutral-900">{title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-neutral-600">{body}</p>
            </div>
          ))}
        </div>
      </section>

      <ShowcaseGallery cards={galleryCards} />

      <section id="live-example" className="border-y border-neutral-200 bg-neutral-50">
        <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-20 sm:px-6 lg:grid-cols-2">
          <div>
            <p className="text-sm font-semibold uppercase tracking-widest text-[#059669]">
              {featured.sectionEyebrow}
            </p>
            <h2 className="mt-3 text-2xl font-bold text-neutral-900 sm:text-3xl">
              {featured.headline}
            </h2>
            <p className="mt-4 text-base leading-relaxed text-neutral-600">{featured.body}</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                href={exampleHref}
                className="inline-flex items-center gap-2 rounded-lg bg-[#059669] px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#047857]"
              >
                {featured.visitStorefrontCta}
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/admin/login"
                className="inline-flex items-center gap-2 rounded-lg border border-neutral-300 bg-white px-5 py-3 text-sm font-semibold text-neutral-900 transition hover:bg-neutral-100"
              >
                টেন্যান্ট অ্যাডমিন সাইন ইন
              </Link>
            </div>
          </div>

          <div className="relative">
            <div className="absolute -inset-4 -z-10 rounded-3xl bg-emerald-100/60 blur-xl" />
            <div className="rounded-2xl border border-neutral-200 bg-neutral-900 p-8 text-emerald-50 shadow-xl">
              <p className="text-xs uppercase tracking-widest text-emerald-300/90">
                {featured.cardEyebrow}
              </p>
              <p className="mt-3 text-2xl font-bold text-white">{featured.cardTitle}</p>
              <p className="mt-1 text-sm text-neutral-300">{featured.cardSubtitle}</p>
              <dl className="mt-6 grid grid-cols-3 gap-4 text-center">
                {[
                  { k: "Storefront", v: "Live" },
                  { k: "Checkout", v: "COD" },
                  { k: "Channel", v: "WhatsApp" },
                ].map(({ k, v }) => (
                  <div key={k} className="rounded-xl bg-white/10 p-3 backdrop-blur">
                    <dt className="text-[11px] uppercase tracking-wider text-emerald-200/80">{k}</dt>
                    <dd className="mt-1 text-sm font-semibold text-white">{v}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-4xl px-4 py-20 text-center sm:px-6">
        <h2 className="text-2xl font-bold text-neutral-900 sm:text-3xl">
          Sniporder-এ আপনার ব্র্যান্ড লঞ্চ করতে প্রস্তুত?
        </h2>
        <p className="mx-auto mt-4 max-w-xl text-base leading-relaxed text-neutral-600">
          টেন্যান্ট হিসেবে ব্র্যান্ডেড স্টোরফ্রন্ট, ডেডিকেটেড অ্যাডমিন ও WhatsApp-রেডি চেকআউট —
          সব এক প্ল্যাটফর্মে।
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link
            href="/admin/login"
            className="inline-flex items-center gap-2 rounded-lg bg-[#059669] px-6 py-3 text-sm font-bold text-white shadow-md transition hover:bg-[#047857]"
          >
            শুরু করুন
            <ArrowRight className="h-4 w-4" />
          </Link>
          <a
            href="mailto:hello@sniporder.com?subject=Sniporder%20tenant"
            className="inline-flex items-center gap-2 rounded-lg border border-neutral-300 px-6 py-3 text-sm font-bold text-neutral-900 transition hover:bg-neutral-50"
          >
            যোগাযোগ করুন
          </a>
        </div>
      </section>

      <footer className="border-t border-neutral-200 bg-white py-10">
        <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-4 px-4 sm:flex-row sm:items-center sm:px-6">
          <div className="flex items-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-md bg-[#059669] text-white">
              <Sparkles className="h-4 w-4" />
            </span>
            <span className="text-base font-bold text-neutral-900">Sniporder</span>
          </div>
          <p className="text-sm text-neutral-500">© {year} Sniporder</p>
        </div>
      </footer>
    </div>
  );
}
