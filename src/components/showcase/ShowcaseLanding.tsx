import Link from "next/link";
import {
  LayoutTemplate,
  Users,
  ShoppingCart,
  MessageCircle,
  ArrowRight,
  Sparkles,
  CheckCircle2,
} from "lucide-react";

import type { ShowcaseFeaturedPublicConfig } from "@/lib/showcase-featured";

const features = [
  {
    icon: LayoutTemplate,
    title: "Landing page builder",
    body: "Compose high-converting product pages with modular blocks — hero, trust badges, testimonials, variants, and WhatsApp CTAs.",
  },
  {
    icon: Users,
    title: "Multi-tenant admin",
    body: "One platform, many brands. Super admins oversee every tenant; tenant admins stay scoped to their own products, orders, and leads.",
  },
  {
    icon: ShoppingCart,
    title: "Orders & leads CRM",
    body: "Capture cash-on-delivery orders and inbound leads in a single dashboard. Status workflows, exports, and per-tenant stats ship out of the box.",
  },
  {
    icon: MessageCircle,
    title: "WhatsApp-first checkout",
    body: "Buyers confirm via WhatsApp or phone with pre-filled messages. No payment gateway required to start — optimized for local commerce.",
  },
];

export function ShowcaseLanding({ featured }: { featured: ShowcaseFeaturedPublicConfig }) {
  const year = new Date().getFullYear();
  const exampleHref = featured.exampleHref;

  return (
    <div className="min-h-screen bg-[#fafdf9] text-neutral-900">
      <div className="sticky top-0 z-40 border-b border-emerald-900/10 bg-white/90 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
          <Link href="/" className="flex items-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-emerald-700 to-emerald-500 text-white">
              <Sparkles className="h-4 w-4" />
            </span>
            <span className="text-lg font-bold tracking-tight text-emerald-950">Sniporder</span>
          </Link>
          <nav className="flex items-center gap-3 text-sm">
            <a
              href="#features"
              className="hidden rounded-lg px-3 py-2 font-medium text-neutral-700 hover:text-emerald-800 sm:inline-block"
            >
              Features
            </a>
            <a
              href="#live-example"
              className="hidden rounded-lg px-3 py-2 font-medium text-neutral-700 hover:text-emerald-800 sm:inline-block"
            >
              Live example
            </a>
            <Link
              href="/template-plans"
              className="hidden rounded-lg px-3 py-2 font-medium text-neutral-700 hover:text-emerald-800 sm:inline-block"
            >
              Template plans
            </Link>
            <Link
              href="/admin/login"
              className="rounded-lg bg-emerald-800 px-4 py-2 font-semibold text-white shadow-sm transition hover:bg-emerald-900"
            >
              Admin sign in
            </Link>
          </nav>
        </div>
      </div>

      <header className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-emerald-950 via-emerald-800 to-amber-900/90" />
        <div className="absolute inset-0 opacity-20 [background-image:radial-gradient(circle_at_20%_20%,white_0,transparent_40%),radial-gradient(circle_at_80%_0%,#fbbf24_0,transparent_35%)]" />
        <div className="relative mx-auto max-w-6xl px-4 py-20 sm:py-28 lg:py-32">
          <p className="text-sm font-medium uppercase tracking-[0.2em] text-amber-200/95 [text-shadow:0_1px_12px_rgba(0,0,0,0.55)]">
            Sniporder · Multi-tenant commerce
          </p>
          <h1 className="mt-4 max-w-3xl text-4xl font-bold leading-tight text-white sm:text-5xl lg:text-6xl [text-shadow:0_2px_28px_rgba(0,0,0,0.5)]">
            Launch high-converting storefronts for every brand you run.
          </h1>
          <p className="mt-6 max-w-2xl text-lg text-emerald-50/95 [text-shadow:0_1px_18px_rgba(0,0,0,0.45)]">
            Sniporder is the commerce platform behind multi-brand merchants — spin up a tenant,
            design a product landing, and start taking product orders in minutes.
          </p>
          <div className="mt-10 flex flex-wrap gap-3">
            <a
              href="#features"
              className="inline-flex items-center gap-2 rounded-xl bg-amber-400 px-6 py-3 text-sm font-bold text-emerald-950 shadow-lg transition hover:bg-amber-300"
            >
              Explore the platform
              <ArrowRight className="h-4 w-4" />
            </a>
            <Link
              href={exampleHref}
              className="inline-flex items-center gap-2 rounded-xl border border-white/30 bg-white/10 px-5 py-3 text-sm font-semibold text-white backdrop-blur transition hover:bg-white/20"
            >
              {featured.heroExampleLinkText}
            </Link>
          </div>
          <div className="mt-10 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-emerald-100/90">
            <span className="inline-flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-amber-300" />
              No gateway required to start
            </span>
            <span className="inline-flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-amber-300" />
              Per-tenant branding
            </span>
            <span className="inline-flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-amber-300" />
              Orders + leads in one place
            </span>
          </div>
        </div>
      </header>

      <section id="features" className="mx-auto max-w-6xl px-4 py-20">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-3xl font-bold text-emerald-950 sm:text-4xl">
            Everything you need to run many brands from one admin
          </h2>
          <p className="mt-4 text-neutral-600">
            Sniporder pairs a merchant-friendly landing page builder with a platform-grade admin so
            you can scale from one storefront to many without rebuilding anything.
          </p>
        </div>

        <div className="mt-14 grid gap-6 sm:grid-cols-2">
          {features.map(({ icon: Icon, title, body }) => (
            <div
              key={title}
              className="rounded-2xl border border-emerald-900/10 bg-white p-6 shadow-sm transition hover:-translate-y-0.5 hover:shadow-lg"
            >
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-100 text-emerald-800">
                <Icon className="h-6 w-6" />
              </div>
              <h3 className="mt-4 text-lg font-semibold text-emerald-950">{title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-neutral-600">{body}</p>
            </div>
          ))}
        </div>
      </section>

      <section id="live-example" className="border-y border-emerald-900/10 bg-white">
        <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-20 lg:grid-cols-2">
          <div>
            <p className="text-sm font-semibold uppercase tracking-widest text-emerald-700">
              {featured.sectionEyebrow}
            </p>
            <h2 className="mt-3 text-3xl font-bold text-emerald-950 sm:text-4xl">
              {featured.headline}
            </h2>
            <p className="mt-4 text-neutral-600">{featured.body}</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                href={exampleHref}
                className="inline-flex items-center gap-2 rounded-xl bg-emerald-800 px-5 py-3 text-sm font-semibold text-white shadow-md transition hover:bg-emerald-900"
              >
                {featured.visitStorefrontCta}
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/admin/login"
                className="inline-flex items-center gap-2 rounded-xl border border-emerald-900/15 px-5 py-3 text-sm font-semibold text-emerald-900 transition hover:bg-emerald-50"
              >
                Sign in as a tenant admin
              </Link>
            </div>
          </div>

          <div className="relative">
            <div className="absolute -inset-4 -z-10 rounded-3xl bg-gradient-to-br from-emerald-100 to-amber-100 blur-xl" />
            <div className="rounded-2xl border border-emerald-900/10 bg-gradient-to-br from-emerald-950 to-emerald-800 p-8 text-emerald-50 shadow-xl">
              <p className="text-xs uppercase tracking-widest text-amber-200/90">
                {featured.cardEyebrow}
              </p>
              <p className="mt-3 text-2xl font-bold text-white">{featured.cardTitle}</p>
              <p className="mt-1 text-sm text-emerald-100/90">{featured.cardSubtitle}</p>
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

      <section className="mx-auto max-w-4xl px-4 py-20 text-center">
        <h2 className="text-3xl font-bold text-emerald-950 sm:text-4xl">
          Ready to launch your brand on Sniporder?
        </h2>
        <p className="mx-auto mt-4 max-w-xl text-neutral-600">
          Become a tenant and get a branded storefront, a dedicated admin dashboard, and
          WhatsApp-ready checkout — all from one platform.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link
            href="/admin/login"
            className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-emerald-700 to-emerald-600 px-6 py-3 text-sm font-bold text-white shadow-lg transition hover:from-emerald-800 hover:to-emerald-700"
          >
            Sign in
            <ArrowRight className="h-4 w-4" />
          </Link>
          <a
            href="mailto:hello@sniporder.com?subject=Become%20a%20Sniporder%20tenant"
            className="inline-flex items-center gap-2 rounded-xl border border-emerald-900/15 px-6 py-3 text-sm font-bold text-emerald-900 transition hover:bg-emerald-50"
          >
            Talk to us
          </a>
        </div>
      </section>

      <footer className="border-t border-neutral-200 bg-white py-10">
        <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-4 px-4 sm:flex-row sm:items-center">
          <div className="flex items-center gap-2">
            <span className="flex h-7 w-7 items-center justify-center rounded-md bg-gradient-to-br from-emerald-700 to-emerald-500 text-white">
              <Sparkles className="h-3.5 w-3.5" />
            </span>
            <span className="text-base font-bold text-emerald-950">Sniporder</span>
          </div>
          <p className="text-sm text-neutral-500">
            © {year} Sniporder. Multi-tenant commerce platform.
          </p>
        </div>
      </footer>
    </div>
  );
}
