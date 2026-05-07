import Link from "next/link";
import {
  ArrowRight,
  Boxes,
  Gauge,
  LayoutGrid,
  Shield,
  Sparkles,
  Zap,
} from "lucide-react";

import type { ShowcaseFeaturedPublicConfig } from "@/lib/showcase-featured";

const bento = [
  {
    icon: LayoutGrid,
    title: "Composable blocks",
    body: "Hero, social proof, FAQs, and checkout — snap together sections without touching deploy pipelines.",
    className: "sm:col-span-2",
  },
  {
    icon: Zap,
    title: "Ship in hours",
    body: "Tenant-scoped themes, Bengali-first typography, and WhatsApp handoff baked in.",
    className: "",
  },
  {
    icon: Shield,
    title: "Platform-grade admin",
    body: "Super admins and scoped tenant roles share one codebase.",
    className: "",
  },
  {
    icon: Gauge,
    title: "Built for conversion",
    body: "Sticky bars, urgency cues, and COD flows tuned for local commerce.",
    className: "sm:col-span-2",
  },
  {
    icon: Boxes,
    title: "Multi-tenant by default",
    body: "Spin up brands, assign templates, and route traffic without duplicating infra.",
    className: "sm:col-span-2",
  },
];

export function V0StyleLanding({ featured }: { featured: ShowcaseFeaturedPublicConfig }) {
  const year = new Date().getFullYear();

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100">
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -left-1/4 top-0 h-[520px] w-[70%] rounded-full bg-emerald-600/20 blur-[120px]" />
        <div className="absolute -right-1/4 top-32 h-[480px] w-[60%] rounded-full bg-violet-600/15 blur-[100px]" />
        <div
          className="absolute inset-0 opacity-[0.35]"
          style={{
            backgroundImage: `linear-gradient(rgba(255,255,255,0.06) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.06) 1px, transparent 1px)`,
            backgroundSize: "64px 64px",
          }}
        />
      </div>

      <header className="relative z-10 border-b border-white/[0.06] bg-zinc-950/70 backdrop-blur-xl">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4">
          <Link href="/" className="flex items-center gap-2">
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-to-br from-emerald-400 to-emerald-700 text-zinc-950 shadow-lg shadow-emerald-500/20">
              <Sparkles className="h-4 w-4" />
            </span>
            <span className="font-display text-lg font-semibold tracking-tight text-white">
              Sniporder
            </span>
          </Link>
          <nav className="flex items-center gap-2 text-sm">
            <a
              href="#bento"
              className="hidden rounded-lg px-3 py-2 text-zinc-400 transition hover:text-white sm:inline-block"
            >
              Product
            </a>
            <a
              href="#cta"
              className="hidden rounded-lg px-3 py-2 text-zinc-400 transition hover:text-white sm:inline-block"
            >
              Pricing
            </a>
            <Link
              href="/template-plans"
              className="hidden rounded-lg px-3 py-2 text-zinc-400 transition hover:text-white sm:inline-block"
            >
              Template plans
            </Link>
            <Link
              href="/admin/login"
              className="rounded-lg bg-white px-4 py-2 font-semibold text-zinc-950 shadow transition hover:bg-zinc-100"
            >
              Admin sign in
            </Link>
          </nav>
        </div>
      </header>

      <main className="relative z-10">
        <section className="mx-auto max-w-6xl px-4 pb-24 pt-16 sm:pt-24 lg:pt-28">
          <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 text-xs font-medium text-emerald-300/95">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-60" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" />
            </span>
            v0-style marketing surface · same product as home
          </div>
          <h1 className="font-display mt-8 max-w-4xl text-4xl font-semibold leading-[1.08] tracking-tight text-white sm:text-5xl lg:text-6xl">
            High-converting storefronts,{" "}
            <span className="bg-gradient-to-r from-emerald-300 via-white to-violet-200 bg-clip-text text-transparent">
              one dark canvas
            </span>
            .
          </h1>
          <p className="mt-6 max-w-2xl text-lg leading-relaxed text-zinc-400">
            Sniporder powers multi-brand merchants with landing builders, COD checkout, and
            WhatsApp-first handoff — this page mirrors the polished SaaS shells v0 often outputs.
          </p>
          <div className="mt-10 flex flex-wrap gap-3">
            <a
              href="#bento"
              className="inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-6 py-3 text-sm font-semibold text-zinc-950 shadow-lg shadow-emerald-500/25 transition hover:bg-emerald-400"
            >
              Explore layout
              <ArrowRight className="h-4 w-4" />
            </a>
            <Link
              href={featured.exampleHref}
              className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/[0.04] px-5 py-3 text-sm font-semibold text-white backdrop-blur transition hover:bg-white/[0.08]"
            >
              Live tenant demo
            </Link>
            <Link
              href="/"
              className="inline-flex items-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold text-zinc-400 transition hover:text-white"
            >
              Original light landing
            </Link>
          </div>

          <div className="mt-16 rounded-2xl border border-white/[0.08] bg-gradient-to-b from-white/[0.07] to-transparent p-6 shadow-2xl shadow-black/40 sm:p-10">
            <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-zinc-500">
                  Preview
                </p>
                <p className="mt-2 font-display text-2xl font-semibold text-white sm:text-3xl">
                  Tenant-ready shell
                </p>
                <p className="mt-2 max-w-xl text-sm text-zinc-400">
                  Drop-in hero metrics, product story, and checkout — all theme tokens respect your
                  Bengali/English font stacks from the root layout.
                </p>
              </div>
              <div className="grid grid-cols-3 gap-3 sm:min-w-[280px]">
                {[
                  { label: "Tenants", value: "∞" },
                  { label: "COD", value: "On" },
                  { label: "WhatsApp", value: "Yes" },
                ].map((item) => (
                  <div
                    key={item.label}
                    className="rounded-xl border border-white/10 bg-zinc-900/80 px-3 py-4 text-center"
                  >
                    <p className="text-[11px] uppercase tracking-wider text-zinc-500">{item.label}</p>
                    <p className="mt-1 font-display text-xl font-semibold text-white">{item.value}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section className="border-y border-white/[0.06] bg-zinc-900/40 py-10">
          <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-center gap-x-10 gap-y-4 px-4 text-xs font-semibold uppercase tracking-[0.25em] text-zinc-500">
            {["Maslama", "Chocolategur", "More tenants", "Your brand"].map((name) => (
              <span key={name} className="text-zinc-400">
                {name}
              </span>
            ))}
          </div>
        </section>

        <section id="bento" className="mx-auto max-w-6xl px-4 py-24">
          <div className="max-w-2xl">
            <p className="text-sm font-semibold uppercase tracking-widest text-emerald-400/90">
              Bento grid
            </p>
            <h2 className="font-display mt-3 text-3xl font-semibold text-white sm:text-4xl">
              Everything merchants expect from a modern commerce stack
            </h2>
            <p className="mt-4 text-zinc-400">
              Modular sections, fast iteration, and admin ergonomics — packaged like the landing
              pages v0 composes for SaaS teams.
            </p>
          </div>

          <div className="mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {bento.map(({ icon: Icon, title, body, className }) => (
              <div
                key={title}
                className={`group rounded-2xl border border-white/[0.08] bg-white/[0.03] p-6 shadow-inner shadow-white/[0.02] transition hover:border-emerald-500/30 hover:bg-white/[0.05] ${className}`}
              >
                <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-white/10 bg-zinc-900/80 text-emerald-300 transition group-hover:border-emerald-500/40 group-hover:text-emerald-200">
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="mt-5 font-display text-lg font-semibold text-white">{title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-zinc-400">{body}</p>
              </div>
            ))}
          </div>
        </section>

        <section
          id="cta"
          className="mx-auto max-w-6xl px-4 pb-24"
        >
          <div className="relative overflow-hidden rounded-3xl border border-emerald-500/25 bg-gradient-to-br from-emerald-950 via-zinc-950 to-violet-950 p-10 sm:p-14">
            <div className="absolute -right-20 -top-20 h-64 w-64 rounded-full bg-emerald-500/30 blur-3xl" />
            <div className="absolute -bottom-24 -left-16 h-56 w-56 rounded-full bg-violet-600/25 blur-3xl" />
            <div className="relative">
              <h2 className="font-display max-w-2xl text-3xl font-semibold text-white sm:text-4xl">
                Need the exact v0 chat output? Paste the generated TSX here and we will match it.
              </h2>
              <p className="mt-4 max-w-xl text-sm text-emerald-100/80">
                This route is a faithful “v0 aesthetic” stand-in because private chats are not
                publicly readable. Export from v0 and we can swap markup 1:1.
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <Link
                  href="/admin/login"
                  className="inline-flex items-center gap-2 rounded-xl bg-white px-6 py-3 text-sm font-semibold text-zinc-950 transition hover:bg-zinc-100"
                >
                  Open admin
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <a
                  href="mailto:hello@sniporder.com?subject=v0%20landing%20export"
                  className="inline-flex items-center gap-2 rounded-xl border border-white/25 bg-white/5 px-6 py-3 text-sm font-semibold text-white backdrop-blur transition hover:bg-white/10"
                >
                  Send export
                </a>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="relative z-10 border-t border-white/[0.06] py-10">
        <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2 text-sm text-zinc-500">
            <Sparkles className="h-4 w-4 text-emerald-500/80" />
            <span>Sniporder · v0-style surface</span>
          </div>
          <p className="text-sm text-zinc-500">© {year} Sniporder</p>
        </div>
      </footer>
    </div>
  );
}
