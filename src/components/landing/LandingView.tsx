"use client";

import { useEffect, useState, useCallback } from "react";
import Image from "next/image";
import { Phone, MessageCircle, Leaf, Truck, ShieldCheck, Sparkles } from "lucide-react";
import type { CartLine, LandingProduct, LandingSettings } from "./types";
import { CheckoutDrawer } from "./CheckoutDrawer";
import { heroBannerOverlayClass } from "@/lib/hero-banner";

function ProductCard({
  product,
  onOrder,
}: {
  product: LandingProduct;
  onOrder: (p: LandingProduct) => void;
}) {
  const img = product.images[0];
  const hasDisc = product.discountPrice != null && product.discountPrice > 0;
  const display = hasDisc ? product.discountPrice! : product.price;

  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-emerald-900/10 bg-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-lg">
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-gradient-to-br from-emerald-50 to-amber-50">
        {img ? (
          <Image
            src={img}
            alt={product.nameEn}
            fill
            className="object-cover transition duration-500 group-hover:scale-105"
            sizes="(max-width:640px) 100vw, (max-width:1024px) 50vw, 33vw"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-neutral-400">No image</div>
        )}
        {hasDisc ? (
          <span className="absolute left-3 top-3 rounded-full bg-amber-500 px-2 py-0.5 text-xs font-bold text-white shadow">
            Sale
          </span>
        ) : null}
      </div>
      <div className="flex flex-1 flex-col p-4">
        <h3 className="font-bengali text-lg font-semibold leading-snug text-emerald-950">
          {product.name}
        </h3>
        <p className="mt-0.5 text-sm text-neutral-500">{product.nameEn}</p>
        <div className="mt-3 flex items-baseline gap-2">
          <span className="text-xl font-bold text-emerald-800">{display.toLocaleString("en-BD")} ৳</span>
          {hasDisc ? (
            <span className="text-sm text-neutral-400 line-through">
              {product.price.toLocaleString("en-BD")} ৳
            </span>
          ) : null}
        </div>
        <button
          type="button"
          onClick={() => onOrder(product)}
          className="mt-4 w-full rounded-xl bg-gradient-to-r from-emerald-700 to-emerald-600 py-3 text-sm font-bold text-white shadow-md transition hover:from-emerald-800 hover:to-emerald-700"
        >
          Order now
        </button>
      </div>
    </article>
  );
}

export function LandingView({
  products,
  settings,
}: {
  products: LandingProduct[];
  settings: LandingSettings;
}) {
  const [cartOpen, setCartOpen] = useState(false);
  const [cart, setCart] = useState<CartLine[]>([]);

  const cartCount = cart.reduce((n, l) => n + l.quantity, 0);

  const openWithProduct = useCallback((p: LandingProduct) => {
    const defaultVariant = p.variants[0]?.label ?? null;
    setCart((prev) => {
      const idx = prev.findIndex(
        (l) => l.productId === p.id && l.variantLabel === defaultVariant,
      );
      if (idx >= 0) {
        return prev.map((l, i) => (i === idx ? { ...l, quantity: l.quantity + 1 } : l));
      }
      return [
        ...prev,
        {
          productId: p.id,
          variantLabel: defaultVariant,
          quantity: 1,
          product: p,
        },
      ];
    });
    setCartOpen(true);
  }, []);

  useEffect(() => {
    if (!cartOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [cartOpen]);

  const waDigits = settings.whatsappNumber.replace(/\D/g, "");
  const waHref = `https://wa.me/${waDigits}`;
  const telHref = `tel:${settings.phoneNumber.replace(/\s/g, "")}`;
  const year = new Date().getFullYear();
  const footerCopyLine = settings.footerCopyrightLine?.trim()
    ? settings.footerCopyrightLine.trim()
    : `© ${year} ${settings.footerCompanyName}. All rights reserved.`;
  const showMainStore = Boolean(settings.footerStoreUrl?.trim());

  return (
    <div className="min-h-screen bg-[#fafdf9] text-neutral-900">
      <div className="sticky top-0 z-40 border-b border-emerald-900/10 bg-emerald-950/95 px-4 py-2 text-center text-sm text-emerald-50 backdrop-blur">
        <span className="hidden sm:inline">Order on WhatsApp </span>
        <a href={waHref} className="font-semibold underline decoration-emerald-300 hover:text-white">
          {settings.whatsappNumber}
        </a>
        <span className="mx-2 text-emerald-600">|</span>
        <a href={telHref} className="font-semibold hover:text-white">
          Call {settings.phoneNumber}
        </a>
      </div>

      <header className="relative overflow-hidden">
        {settings.heroBannerUrl ? (
          <div className="absolute inset-0">
            <Image
              src={settings.heroBannerUrl}
              alt=""
              fill
              className="object-cover"
              priority
              sizes="100vw"
              quality={90}
            />
            <div className={`absolute inset-0 ${heroBannerOverlayClass("medium")}`} />
          </div>
        ) : (
          <div className="absolute inset-0 bg-gradient-to-br from-emerald-950 via-emerald-800 to-amber-900/90" />
        )}
        <div className="relative mx-auto max-w-5xl px-4 py-16 sm:py-24 lg:py-28">
          <p className="text-sm font-medium uppercase tracking-[0.2em] text-amber-200/95 [text-shadow:0_1px_12px_rgba(0,0,0,0.55)]">
            Maslama · Trusted food
          </p>
          <h1 className="mt-4 font-bengali text-3xl font-bold leading-tight text-white sm:text-4xl lg:text-5xl [text-shadow:0_2px_28px_rgba(0,0,0,0.5)]">
            {settings.heroTitle}
          </h1>
          <p className="mt-4 max-w-xl text-lg text-emerald-50/95 [text-shadow:0_1px_18px_rgba(0,0,0,0.45)]">
            {settings.heroSubtitle}
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => {
                document.getElementById("products")?.scrollIntoView({ behavior: "smooth" });
              }}
              className="rounded-xl bg-amber-400 px-6 py-3 text-sm font-bold text-emerald-950 shadow-lg transition hover:bg-amber-300"
            >
              {settings.heroCtaText}
            </button>
            <a
              href={waHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-xl border border-white/30 bg-white/10 px-5 py-3 text-sm font-semibold text-white backdrop-blur transition hover:bg-white/20"
            >
              <MessageCircle className="h-4 w-4" />
              WhatsApp
            </a>
          </div>
        </div>
      </header>

      <section className="mx-auto max-w-5xl px-4 py-10">
        <div className="grid gap-4 sm:grid-cols-3">
          {[
            { icon: Truck, text: settings.trustBadge1 },
            { icon: Leaf, text: settings.trustBadge2 },
            { icon: ShieldCheck, text: settings.trustBadge3 },
          ].map(({ icon: Icon, text }, i) => (
            <div
              key={i}
              className="flex items-center gap-3 rounded-2xl border border-emerald-900/5 bg-white p-4 shadow-sm"
            >
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-100 text-emerald-800">
                <Icon className="h-5 w-5" />
              </div>
              <p className="text-sm font-semibold text-emerald-950">{text}</p>
            </div>
          ))}
        </div>
      </section>

      <section id="products" className="mx-auto max-w-6xl px-4 pb-16">
        <div className="mb-8 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="flex items-center gap-2 text-2xl font-bold text-emerald-950">
              <Sparkles className="h-6 w-6 text-amber-500" />
              Featured products
            </h2>
            <p className="mt-1 text-neutral-600">Hand-picked for this campaign. Cash on delivery.</p>
          </div>
          <button
            type="button"
            onClick={() => setCartOpen(true)}
            className="relative inline-flex items-center justify-center rounded-xl bg-emerald-800 px-5 py-2.5 text-sm font-bold text-white shadow-md hover:bg-emerald-900"
          >
            Cart
            {cartCount > 0 ? (
              <span className="ml-2 flex h-6 min-w-[1.5rem] items-center justify-center rounded-full bg-amber-400 px-1.5 text-xs text-emerald-950">
                {cartCount}
              </span>
            ) : null}
          </button>
        </div>

        {products.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-emerald-200 bg-emerald-50/50 py-16 text-center text-neutral-600">
            New products are coming soon. Please check back or contact us on WhatsApp.
          </div>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {products.map((p) => (
              <ProductCard key={p.id} product={p} onOrder={openWithProduct} />
            ))}
          </div>
        )}
      </section>

      <section className="border-t border-emerald-900/5 bg-emerald-950 py-14 text-emerald-50">
        <div className="mx-auto max-w-5xl px-4 text-center">
          <h2 className="text-2xl font-bold text-white">Why Maslama?</h2>
          <p className="mx-auto mt-3 max-w-2xl text-emerald-100/90">
            Premium organic and hygienic food from trusted sources — guided by ethical practices and
            a commitment to customer satisfaction. Starting with Bismillah, serving with trust.
          </p>
        </div>
      </section>

      <footer className="border-t border-neutral-200 bg-white py-10">
        <div className="mx-auto flex max-w-5xl flex-col gap-6 px-4 sm:flex-row sm:justify-between">
          <div>
            <p className="text-lg font-bold text-emerald-900">{settings.footerCompanyName}</p>
            <p className="mt-1 whitespace-pre-line text-sm text-neutral-600">{settings.footerAddress}</p>
            {settings.footerNote ? (
              <p className="mt-2 text-sm text-neutral-500">{settings.footerNote}</p>
            ) : null}
          </div>
          <div className="text-sm">
            <p className="font-semibold text-neutral-800">{settings.footerContactHeading}</p>
            <p className="mt-2">
              <a href={telHref} className="flex items-center gap-2 text-emerald-800 hover:underline">
                <Phone className="h-4 w-4" />
                {settings.phoneNumber}
              </a>
            </p>
            <p className="mt-1">
              <a href={waHref} className="text-emerald-800 hover:underline">
                WhatsApp: {settings.whatsappNumber}
              </a>
            </p>
            {showMainStore ? (
              <p className="mt-3 text-neutral-500">
                {settings.footerStoreLabel}{" "}
                <a
                  href={settings.footerStoreUrl.trim()}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-emerald-700 underline"
                >
                  {settings.footerStoreLinkText}
                </a>
              </p>
            ) : null}
          </div>
        </div>
        <p className="mt-8 text-center text-xs text-neutral-400">{footerCopyLine}</p>
      </footer>

      <CheckoutDrawer
        open={cartOpen}
        onClose={() => setCartOpen(false)}
        cart={cart}
        setCart={setCart}
        products={products}
        settings={settings}
      />
    </div>
  );
}
