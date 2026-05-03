"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  BadgeCheck,
  ChevronLeft,
  ChevronRight,
  MessageCircle,
  Minus,
  Phone,
  Plus,
  ShoppingCart,
  Undo2,
  User,
  Zap,
} from "lucide-react";
import type {
  MaslamasLoittaShopFunnelConfig,
  MaslamasLoittaShopProductLine,
  MaslamasLoittaShopWhyIcon,
} from "@/lib/maslamas-loitta-shop-funnel-config";
import type { MaslamasLoittaShopSectionMedia } from "@/lib/maslamas-loitta-shop-funnel-config";
import { testimonialIsScreenshot } from "@/lib/taal-patali-funnel-config";
import type { MaslamasLoittaShopFunnelSectionId } from "@/lib/maslamas-loitta-shop-sections";
import { isLikelyDirectVideoUrl, youtubeEmbedUrlFromInput } from "@/lib/taal-patali-funnel-config";
import { landingImageObjectClassName } from "@/lib/landing-image-display";

/** Matches maslamas.maslama.shop style: `2,000.00৳` */
function formatMoney(n: number) {
  return `${n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}৳`;
}

function scrollToOrder() {
  document.getElementById("order-section")?.scrollIntoView({ behavior: "smooth", block: "start" });
}

function scrollToFunnelSection(id: MaslamasLoittaShopFunnelSectionId) {
  document.querySelector<HTMLElement>(`[data-funnel-section="${id}"]`)?.scrollIntoView({
    behavior: "smooth",
    block: "start",
  });
}

function initialQty(products: MaslamasLoittaShopProductLine[]): Record<string, number> {
  return Object.fromEntries(products.map((p) => [p.key, 0]));
}

function WhyChooseLucideIcon({ id }: { id?: MaslamasLoittaShopWhyIcon }) {
  const cls = "h-6 w-6 text-white";
  switch (id) {
    case "user":
      return <User className={cls} />;
    case "undo":
      return <Undo2 className={cls} />;
    case "check":
      return <BadgeCheck className={cls} />;
    case "zap":
    default:
      return <Zap className={cls} />;
  }
}

function GuaranteeCarousel({ urls }: { urls: string[] }) {
  const [idx, setIdx] = useState(0);
  if (!urls.length) return null;
  const n = urls.length;
  const safe = ((idx % n) + n) % n;
  const src = urls[safe];
  if (!src) return null;
  return (
    <div className="relative">
      <div className="overflow-hidden rounded-2xl border-2 border-amber-200 bg-neutral-100 shadow-md">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={src}
          alt=""
          className="aspect-[4/3] w-full object-cover sm:aspect-video"
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
        />
      </div>
      {n > 1 ? (
        <>
          <button
            type="button"
            aria-label="Previous slide"
            className="absolute left-1 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full border border-white/90 bg-white/95 text-amber-900 shadow-md transition hover:bg-amber-50"
            onClick={() => setIdx((j) => j - 1)}
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
          <button
            type="button"
            aria-label="Next slide"
            className="absolute right-1 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full border border-white/90 bg-white/95 text-amber-900 shadow-md transition hover:bg-amber-50"
            onClick={() => setIdx((j) => j + 1)}
          >
            <ChevronRight className="h-5 w-5" />
          </button>
          <div className="mt-3 flex justify-center gap-1.5">
            {urls.map((_, dot) => (
              <button
                key={dot}
                type="button"
                aria-label={`Slide ${dot + 1}`}
                onClick={() => setIdx(dot)}
                className={`h-2 w-2 rounded-full transition ${
                  dot === safe ? "bg-amber-600" : "bg-amber-200 hover:bg-amber-300"
                }`}
              />
            ))}
          </div>
        </>
      ) : null}
    </div>
  );
}

function funnelFocusRing(active: boolean): string {
  return active
    ? "shadow-[0_0_0_3px_rgba(245,158,11,0.9),0_0_28px_rgba(251,191,36,0.35)] transition-[box-shadow] duration-300"
    : "transition-[box-shadow] duration-300";
}

export function MaslamaLoittaShopFunnel({
  config,
  whatsappNumber,
  phoneNumber,
  editorSectionFocus = null,
}: {
  config: MaslamasLoittaShopFunnelConfig;
  whatsappNumber: string;
  /** Site settings phone for mid-CTA Call button */
  phoneNumber: string;
  editorSectionFocus?: MaslamasLoittaShopFunnelSectionId | null;
}) {
  const funnelRootRef = useRef<HTMLDivElement>(null);
  const products = config.order.products;
  const productKeysSig = useMemo(() => products.map((p) => p.key).join("|"), [products]);

  const [qty, setQty] = useState<Record<string, number>>(() => initialQty(products));
  const [shippingInside, setShippingInside] = useState(true);
  const [name, setName] = useState("");
  const [address, setAddress] = useState("");
  const [phone, setPhone] = useState("");

  useEffect(() => {
    setQty(initialQty(products));
  }, [productKeysSig, products]);

  const hiddenFromConfig = useMemo(
    () => new Set(config.hiddenSections ?? []),
    [config.hiddenSections],
  );

  useEffect(() => {
    if (!editorSectionFocus || !funnelRootRef.current) return;
    if (hiddenFromConfig.has(editorSectionFocus)) return;
    const el = funnelRootRef.current.querySelector<HTMLElement>(
      `[data-funnel-section="${editorSectionFocus}"]`,
    );
    el?.scrollIntoView({ behavior: "smooth", block: "center", inline: "nearest" });
  }, [editorSectionFocus, hiddenFromConfig]);

  const setQuantity = useCallback((key: string, next: number) => {
    setQty((prev) => ({ ...prev, [key]: Math.max(0, Math.min(99, next)) }));
  }, []);

  const lines = useMemo(() => {
    return products
      .map((p) => ({
        key: p.key,
        name: p.name,
        unitPrice: p.unitPrice,
        quantity: qty[p.key] ?? 0,
        sub: (qty[p.key] ?? 0) * p.unitPrice,
      }))
      .filter((l) => l.quantity > 0);
  }, [products, qty]);

  const subtotal = lines.reduce((s, l) => s + l.sub, 0);
  const shippingCharge =
    lines.length > 0
      ? shippingInside
        ? config.order.shippingInsideBdt
        : config.order.shippingOutsideBdt
      : 0;
  const total = subtotal + shippingCharge;
  const shipLabel = shippingInside
    ? config.order.shippingInsideLabel
    : config.order.shippingOutsideLabel;

  const waDigits = whatsappNumber.replace(/\D/g, "") || "8800000000000";
  const telDigits = phoneNumber.replace(/\D/g, "");
  const brand = config.brandLabel;
  const cta = config.orderCtaLabel;

  const placeOrderWhatsApp = useCallback(() => {
    const linesText = lines
      .map((l) => `${l.name} × ${l.quantity} = ${formatMoney(l.sub)}`)
      .join("\n");
    const intro = config.whatsapp.orderIntroTemplate.replace(/\{brand\}/g, brand);
    const body = [
      intro,
      "",
      `নাম: ${name || "(দিননি)"}`,
      `ঠিকানা: ${address || "(দিননি)"}`,
      `মোবাইল: ${phone || "(দিননি)"}`,
      "",
      `ডেলিভারি: ${shipLabel} (${formatMoney(shippingCharge)})`,
      "",
      linesText || "(কোনো পণ্য নির্বাচন নেই)",
      "",
      `সাবটোটাল: ${formatMoney(subtotal)}`,
      `ডেলিভারি চার্জ: ${formatMoney(shippingCharge)}`,
      `মোট: ${formatMoney(total)}`,
      "",
      config.whatsapp.codClosing,
    ].join("\n");
    const url = `https://wa.me/${waDigits}?text=${encodeURIComponent(body)}`;
    window.open(url, "_blank", "noopener,noreferrer");
  }, [
    lines,
    name,
    address,
    phone,
    subtotal,
    shippingCharge,
    total,
    waDigits,
    config.whatsapp,
    brand,
    shipLabel,
  ]);

  const liveChatHref = `https://wa.me/${waDigits}`;
  const callHref = telDigits ? `tel:${telDigits}` : "#";
  const year = new Date().getFullYear();
  const f = editorSectionFocus;
  const trustCodLit = f === "trustCod";
  const hide = (id: MaslamasLoittaShopFunnelSectionId) => hiddenFromConfig.has(id);

  const heroBannerImageUrl = config.hero.media?.imageUrl?.trim();
  const heroUseBannerLayout = config.hero.layout === "banner" && Boolean(heroBannerImageUrl);
  const heroBannerOverlayCls =
    config.hero.bannerOverlay === "none"
      ? "bg-transparent"
      : config.hero.bannerOverlay === "light"
        ? "bg-black/35"
        : config.hero.bannerOverlay === "strong"
          ? "bg-black/65"
          : "bg-black/50";
  const heroBannerHeightCls =
    config.hero.bannerHeight === "sm"
      ? "min-h-[220px] sm:min-h-[260px]"
      : config.hero.bannerHeight === "lg"
        ? "min-h-[340px] sm:min-h-[420px]"
        : "min-h-[280px] sm:min-h-[340px]";

  return (
    <div
      ref={funnelRootRef}
      className="min-h-screen w-full min-w-0 overflow-x-hidden break-words bg-[#fffdf8] text-neutral-900 font-bengali"
    >
      {!hide("header") ? (
        <header
          data-funnel-section="header"
          className={`sticky top-0 z-50 w-full border-b border-neutral-200/90 bg-white/95 shadow-sm backdrop-blur ${funnelFocusRing(f === "header")}`}
        >
          <div className="mx-auto flex min-w-0 w-full max-w-7xl flex-col gap-2 px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:gap-3 sm:px-6 lg:px-10">
            <div className="flex min-w-0 shrink-0 items-center justify-between gap-2 sm:justify-start">
              {config.header.logoMedia?.imageUrl?.trim() ? (
                // eslint-disable-next-line @next/next/no-img-element -- merchant CDN
                <img
                  src={config.header.logoMedia.imageUrl.trim()}
                  alt={config.header.logoMedia.imageAlt?.trim() || config.brandLabel}
                  className="h-11 w-auto max-w-[140px] object-contain object-left sm:h-[52px] sm:max-w-[180px]"
                  loading="eager"
                  referrerPolicy="no-referrer-when-downgrade"
                />
              ) : (
                <span className="text-base font-bold tracking-tight text-amber-950 sm:text-lg">
                  {config.brandLabel}
                </span>
              )}
              <button
                type="button"
                onClick={scrollToOrder}
                className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-gradient-to-r from-amber-500 to-orange-400 px-3 py-2 text-[11px] font-bold text-white shadow-md transition hover:from-amber-600 hover:to-orange-500 sm:hidden"
              >
                <ShoppingCart className="h-4 w-4" aria-hidden />
                {cta}
              </button>
            </div>
            <nav
              className="-mx-1 flex min-h-[2.5rem] min-w-0 flex-1 justify-start gap-0.5 overflow-x-auto overscroll-x-contain px-1 pb-0.5 text-[11px] font-semibold text-neutral-800 [-webkit-overflow-scrolling:touch] [scrollbar-width:none] sm:mx-0 sm:justify-center sm:gap-4 sm:px-0 sm:text-sm [&::-webkit-scrollbar]:hidden"
              aria-label="পেজ সেকশন"
            >
              {config.header.navItems.map((item) => (
                <button
                  key={`${item.label}-${item.sectionId}`}
                  type="button"
                  onClick={() => scrollToFunnelSection(item.sectionId)}
                  className="shrink-0 whitespace-nowrap rounded-full px-2 py-1.5 text-amber-900 transition hover:bg-amber-50 sm:px-3"
                >
                  {item.label}
                </button>
              ))}
            </nav>
            <button
              type="button"
              onClick={scrollToOrder}
              className="hidden shrink-0 items-center gap-2 rounded-full bg-gradient-to-r from-amber-500 to-orange-400 px-4 py-2 text-xs font-bold text-white shadow-md transition hover:from-amber-600 hover:to-orange-500 sm:inline-flex sm:text-sm"
            >
              <ShoppingCart className="h-4 w-4 sm:h-[18px] sm:w-[18px]" aria-hidden />
              {cta}
            </button>
          </div>
          {config.header.media ? (
            <div className="border-t border-amber-100/80 bg-[#fffdf8] px-4 py-2 sm:px-6 lg:px-10">
              <div className="mx-auto max-w-7xl">
                <FunnelSectionMedia media={config.header.media} />
              </div>
            </div>
          ) : null}
        </header>
      ) : null}

      <main
        className={`@container mx-auto min-w-0 w-full max-w-full px-4 pb-24 sm:px-6 lg:px-10 ${
          heroUseBannerLayout && !hide("hero") ? "pt-0 sm:pt-0" : "pt-6 sm:pt-10"
        }`}
      >
        {!hide("hero") && heroUseBannerLayout ? (
            <section
              data-funnel-section="hero"
              className={`relative left-1/2 right-auto -translate-x-1/2 overflow-hidden border-b border-amber-900/20 shadow-lg sm:left-0 sm:right-auto sm:-mx-6 sm:w-[calc(100%+3rem)] sm:max-w-none sm:translate-x-0 sm:shadow-md lg:-mx-10 lg:w-[calc(100%+5rem)] ${heroBannerHeightCls} w-screen max-w-[100vw] rounded-none border-x-0 border-t-0 ${funnelFocusRing(f === "hero")}`}
            >
              {/* eslint-disable-next-line @next/next/no-img-element -- merchant CDN */}
              <img
                src={heroBannerImageUrl}
                alt={config.hero.media?.imageAlt?.trim() || config.hero.title}
                className={`absolute inset-0 h-full w-full ${landingImageObjectClassName(
                  config.hero.media?.imageFit,
                  config.hero.media?.imagePosition,
                )}`}
                loading="eager"
                decoding="async"
                referrerPolicy="no-referrer-when-downgrade"
              />
              <div className={`absolute inset-0 ${heroBannerOverlayCls}`} aria-hidden />
              <div
                className={`relative z-10 flex ${heroBannerHeightCls} flex-col justify-center px-4 py-8 text-center sm:px-8 sm:py-10`}
              >
                {config.hero.eyebrow ? (
                  <p className="text-xs font-semibold uppercase tracking-wider text-amber-100/95 drop-shadow-sm">
                    {config.hero.eyebrow}
                  </p>
                ) : null}
                <h1 className="mt-1 break-words font-display text-xl font-bold leading-snug text-white drop-shadow-md sm:text-3xl">
                  {config.hero.title}
                </h1>
                <p className="mt-2 text-lg font-semibold text-amber-50 drop-shadow sm:text-xl">{config.hero.tagline}</p>
                <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-white/95 drop-shadow-md sm:text-base whitespace-pre-line">
                  {config.hero.body}
                </p>
                {config.hero.phoneDisplay?.trim() ? (
                  <p className="mt-3">
                    <a
                      href={
                        (() => {
                          const d = config.hero.phoneDisplay.replace(/\D/g, "");
                          if (d.length >= 10) return `tel:+${d}`;
                          if (telDigits) return `tel:+${telDigits}`;
                          return "#";
                        })()
                      }
                      className="text-sm font-semibold text-amber-50 underline decoration-white/70 underline-offset-2 hover:text-white"
                    >
                      {config.hero.phoneDisplay}
                    </a>
                  </p>
                ) : null}
                <div className="mt-6 flex justify-center">
                  <button
                    type="button"
                    onClick={scrollToOrder}
                    className="rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 px-8 py-3 text-base font-bold text-white shadow-lg ring-2 ring-white/30 transition hover:from-amber-600 hover:to-orange-600"
                  >
                    {cta}
                  </button>
                </div>
              </div>
            </section>
        ) : null}

        <div className="mx-auto w-full max-w-7xl">
        {!hide("hero") && !heroUseBannerLayout ? (
            <section
              data-funnel-section="hero"
              className={`overflow-hidden rounded-2xl border border-amber-200/80 bg-white shadow-md ${funnelFocusRing(f === "hero")}`}
            >
              {config.hero.media && (config.hero.media.imageUrl?.trim() || config.hero.media.videoUrl?.trim()) ? (
                <div
                  className={`grid grid-cols-1 gap-0 @lg:grid-cols-2 @lg:items-stretch ${
                    config.hero.cardMediaSide === "right"
                      ? "[&>*:first-child]:@lg:order-2 [&>*:last-child]:@lg:order-1"
                      : ""
                  }`}
                >
                  <div className="relative min-h-[220px] min-w-0 w-full bg-neutral-100 @lg:min-h-[320px]">
                    <div className="absolute inset-3 @lg:inset-4">
                      <div className="h-full overflow-hidden rounded-2xl border border-amber-100 shadow-lg ring-1 ring-amber-100/60">
                        <FunnelSectionMedia fillColumn media={config.hero.media} />
                      </div>
                    </div>
                  </div>
                  <div className="flex min-w-0 w-full flex-col justify-center px-6 py-8 sm:px-10 sm:py-10">
                    {config.hero.eyebrow ? (
                      <span className="inline-flex w-fit rounded-full bg-gradient-to-r from-amber-500 to-orange-500 px-4 py-1 text-xs font-bold uppercase tracking-wide text-white shadow-sm">
                        {config.hero.eyebrow}
                      </span>
                    ) : null}
                    <h1 className="mt-4 break-words font-display text-2xl font-bold leading-tight text-neutral-900 sm:text-3xl">
                      {config.hero.title}
                    </h1>
                    <p className="mt-2 text-lg font-semibold text-amber-700">{config.hero.tagline}</p>
                    <p className="mt-4 text-sm leading-relaxed text-neutral-700 sm:text-base whitespace-pre-line">
                      {config.hero.body}
                    </p>
                    {config.hero.phoneDisplay?.trim() ? (
                      <p className="mt-3 text-sm font-semibold text-amber-800">
                        <a
                          href={
                            (() => {
                              const d = config.hero.phoneDisplay.replace(/\D/g, "");
                              if (d.length >= 10) return `tel:+${d}`;
                              if (telDigits) return `tel:+${telDigits}`;
                              return "#";
                            })()
                          }
                          className="inline-flex items-center gap-2 underline decoration-amber-300 underline-offset-2 hover:text-amber-950"
                        >
                          <Phone className="h-4 w-4 shrink-0" />
                          {config.hero.phoneDisplay}
                        </a>
                      </p>
                    ) : null}
                    <div className="mt-8">
                      <button
                        type="button"
                        onClick={scrollToOrder}
                        className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-amber-500 to-orange-400 px-8 py-3 text-base font-bold text-white shadow-lg transition hover:from-amber-600 hover:to-orange-500"
                      >
                        <ShoppingCart className="h-5 w-5" aria-hidden />
                        {cta}
                      </button>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="bg-gradient-to-br from-amber-50 via-white to-orange-50/90 p-6 sm:p-8">
                  {config.hero.eyebrow ? (
                    <p className="text-center text-xs font-semibold uppercase tracking-wider text-amber-700">
                      {config.hero.eyebrow}
                    </p>
                  ) : null}
                  <h1 className="mt-1 text-center font-display text-xl font-semibold leading-snug text-amber-950 sm:text-2xl">
                    {config.hero.title}
                  </h1>
                  <p className="mt-2 text-center text-lg font-medium text-amber-800">{config.hero.tagline}</p>
                  <p className="mt-4 text-center text-base leading-relaxed text-neutral-800 sm:text-lg whitespace-pre-line">
                    {config.hero.body}
                  </p>
                  {config.hero.phoneDisplay?.trim() ? (
                    <p className="mt-3 text-center">
                      <a
                        href={
                          (() => {
                            const d = config.hero.phoneDisplay.replace(/\D/g, "");
                            if (d.length >= 10) return `tel:+${d}`;
                            if (telDigits) return `tel:+${telDigits}`;
                            return "#";
                          })()
                        }
                        className="text-sm font-semibold text-amber-900 underline decoration-amber-400 underline-offset-2 hover:text-amber-950"
                      >
                        {config.hero.phoneDisplay}
                      </a>
                    </p>
                  ) : null}
                  <div className="mt-6 flex justify-center">
                    <button
                      type="button"
                      onClick={scrollToOrder}
                      className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-amber-500 to-orange-400 px-8 py-3 text-base font-bold text-white shadow-lg transition hover:from-amber-600 hover:to-orange-500"
                    >
                      <ShoppingCart className="h-5 w-5" aria-hidden />
                      {cta}
                    </button>
                  </div>
                </div>
              )}
            </section>
        ) : null}

        {!hide("specialty") ? (
          <section
            data-funnel-section="specialty"
            className={`mt-14 rounded-2xl border border-amber-100/90 bg-white px-5 py-10 shadow-sm sm:px-8 sm:py-12 ${funnelFocusRing(f === "specialty")}`}
          >
            <div className="grid grid-cols-1 items-center gap-10 @lg:grid-cols-2 @lg:gap-12">
              <div className="min-w-0">
                <span className="inline-flex rounded-full bg-gradient-to-r from-amber-500 to-orange-500 px-4 py-1 text-xs font-bold uppercase tracking-wide text-white shadow-sm">
                  {config.specialty.brandLine}
                </span>
                <h2 className="mt-4 break-words font-display text-2xl font-bold text-neutral-900 sm:text-3xl">
                  {config.specialty.title}
                </h2>
                <ul className="mt-6 space-y-3 text-neutral-800">
                  {config.specialty.bullets.map((b) => (
                    <li key={b} className="flex gap-3 text-sm sm:text-base">
                      <span
                        className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-amber-500 text-xs font-bold text-white"
                        aria-hidden
                      >
                        ✓
                      </span>
                      <span className="min-w-0 break-words">{b}</span>
                    </li>
                  ))}
                </ul>
                <p className="mt-6 text-sm leading-relaxed text-neutral-700 sm:text-base">
                  {config.specialty.footerLine.replace(/\{brand\}/g, config.brandLabel)}
                </p>
                <div className="mt-8">
                  <OrderScrollButton label={cta} />
                </div>
              </div>
              <div className="relative min-h-[240px] min-w-0 w-full @lg:min-h-[300px]">
                {config.specialty.media && (config.specialty.media.videoUrl || config.specialty.media.imageUrl) ? (
                  <div className="translate-x-0 translate-y-0 sm:translate-x-2 sm:translate-y-2">
                    <div className="-translate-x-0 -translate-y-0 overflow-hidden rounded-2xl border-4 border-amber-400 shadow-[4px_4px_0_0_rgba(251,191,36,0.55)] sm:-translate-x-2 sm:-translate-y-2 sm:shadow-[10px_10px_0_0_rgba(251,191,36,0.5)]">
                      <FunnelSectionMedia fillColumn media={config.specialty.media} />
                    </div>
                  </div>
                ) : (
                  <p className="rounded-xl border border-dashed border-amber-200 bg-amber-50/50 p-6 text-center text-sm text-amber-900/80">
                    সেটিংস থেকে ভিডিও বা ছবি যোগ করুন।
                  </p>
                )}
              </div>
            </div>
          </section>
        ) : null}

        {!hide("productIntro") ? (
          <section
            data-funnel-section="productIntro"
            className={`mt-14 rounded-2xl border border-amber-100/90 bg-[#fffdf8] px-5 py-10 shadow-sm sm:px-8 sm:py-12 ${funnelFocusRing(f === "productIntro")}`}
          >
            <div
              className={`grid grid-cols-1 items-center gap-10 @lg:grid-cols-2 @lg:gap-12 ${
                config.productIntro.mediaSide === "left"
                  ? ""
                  : "[&>*:first-child]:@lg:order-2 [&>*:last-child]:@lg:order-1"
              }`}
            >
              <div className="min-w-0">
                {config.productIntro.media && (config.productIntro.media.imageUrl || config.productIntro.media.videoUrl) ? (
                  <div className="overflow-hidden rounded-2xl border border-amber-200/80 bg-white shadow-md">
                    <FunnelSectionMedia fillColumn media={config.productIntro.media} />
                  </div>
                ) : (
                  <div className="flex min-h-[200px] items-center justify-center rounded-2xl border border-dashed border-amber-200 bg-white/80 text-sm text-neutral-500">
                    প্রডাক্ট ছবি — সেটিংস থেকে আপলোড করুন
                  </div>
                )}
              </div>
              <div className="min-w-0">
                <span className="inline-flex rounded-full bg-gradient-to-r from-amber-500 to-orange-500 px-4 py-1 text-xs font-bold uppercase tracking-wide text-white shadow-sm">
                  {config.brandLabel}
                </span>
                <h2 className="mt-4 break-words font-display text-2xl font-bold text-neutral-900 sm:text-3xl">
                  {config.productIntro.title}
                </h2>
                <p className="mt-4 whitespace-pre-line text-sm leading-relaxed text-neutral-800 sm:text-base">
                  {config.productIntro.body}
                </p>
                <div className="mt-8">
                  <OrderScrollButton label={cta} />
                </div>
              </div>
            </div>
          </section>
        ) : null}

        {!hide("whyChoose") ? (
          <section
            data-funnel-section="whyChoose"
            className={`mt-14 rounded-2xl border border-amber-100/90 bg-white px-5 py-10 shadow-sm sm:px-8 sm:py-12 ${funnelFocusRing(f === "whyChoose")}`}
          >
            <div className="grid grid-cols-1 items-center gap-10 @lg:grid-cols-2 @lg:gap-12">
              <div className="min-w-0">
                <span className="inline-flex rounded-full bg-gradient-to-r from-amber-500 to-orange-500 px-4 py-1 text-xs font-bold uppercase tracking-wide text-white shadow-sm">
                  {config.whyChoose.titleEn}
                </span>
                <h2 className="mt-4 break-words font-display text-2xl font-bold text-neutral-900 sm:text-3xl">
                  {config.whyChoose.titleBn}
                </h2>
                {config.whyChoose.subtitle ? (
                  <p className="mt-2 text-sm text-neutral-600">{config.whyChoose.subtitle}</p>
                ) : null}
                <ul className="mt-8 space-y-5">
                  {config.whyChoose.items.map((card, i) => (
                    <li key={`${i}-${card.title}`} className="flex gap-4">
                      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-amber-500 to-orange-500 shadow-md">
                        <WhyChooseLucideIcon id={card.icon} />
                      </div>
                      <div>
                        <h3 className="font-display text-lg font-bold text-neutral-900">{card.title}</h3>
                        <p className="mt-1 text-sm leading-relaxed text-neutral-600">{card.body}</p>
                      </div>
                    </li>
                  ))}
                </ul>
                <div className="mt-10">
                  <OrderScrollButton label={cta} />
                </div>
              </div>
              <div className="min-h-[220px] min-w-0 w-full">
                {config.whyChoose.media && (config.whyChoose.media.imageUrl || config.whyChoose.media.videoUrl) ? (
                  <div className="overflow-hidden rounded-2xl border border-amber-200/80 bg-neutral-100 shadow-lg">
                    <FunnelSectionMedia fillColumn media={config.whyChoose.media} />
                  </div>
                ) : (
                  <div className="flex h-full min-h-[220px] items-center justify-center rounded-2xl border border-dashed border-amber-200 bg-neutral-50 text-sm text-neutral-500">
                    ডান কলামের ছবি — সেটিংস থেকে আপলোড
                  </div>
                )}
              </div>
            </div>
          </section>
        ) : null}

        {!hide("guarantee") ? (
          <section
            data-funnel-section="guarantee"
            className={`mt-14 px-0.5 sm:px-0 ${funnelFocusRing(f === "guarantee")}`}
          >
            <div className="grid grid-cols-1 gap-8 @lg:grid-cols-2 @lg:items-stretch @lg:gap-10">
              <div className="flex min-w-0 flex-col rounded-2xl border-2 border-amber-400/90 bg-white p-6 shadow-[6px_6px_0_0_rgba(251,146,60,0.35)] sm:p-8">
                <span className="mx-auto inline-flex rounded-full bg-gradient-to-r from-amber-500 to-orange-500 px-4 py-1 text-center text-xs font-bold uppercase tracking-wide text-white">
                  {config.guarantee.titleEn}
                </span>
                <h2 className="mt-5 text-center font-display text-xl font-bold text-neutral-900 sm:text-2xl">
                  {config.guarantee.title}
                </h2>
                <p className="mt-4 flex-1 whitespace-pre-line text-center text-sm leading-relaxed text-neutral-800 sm:text-base">
                  {config.guarantee.body}
                </p>
                {config.guarantee.accentLine?.trim() ? (
                  <p className="mt-6 text-center text-sm font-semibold text-orange-600 sm:text-base">
                    {config.guarantee.accentLine.trim()}
                  </p>
                ) : null}
                <div className="mt-8 flex justify-center">
                  <OrderScrollButton label={cta} />
                </div>
              </div>
              <div className="flex min-w-0 flex-col justify-center">
                {config.guarantee.slideshowUrls && config.guarantee.slideshowUrls.length > 0 ? (
                  <GuaranteeCarousel urls={config.guarantee.slideshowUrls} />
                ) : config.guarantee.media && (config.guarantee.media.imageUrl || config.guarantee.media.videoUrl) ? (
                  <div className="overflow-hidden rounded-2xl border border-amber-200/80 bg-white shadow-md">
                    <FunnelSectionMedia fillColumn media={config.guarantee.media} />
                  </div>
                ) : (
                  <div className="flex min-h-[240px] items-center justify-center rounded-2xl border border-dashed border-amber-200 bg-white p-6 text-center text-sm text-neutral-500">
                    গ্যারান্টি স্লাইডার ছবি — সেটিংসে একাধিক URL বা একক মিডিয়া
                  </div>
                )}
              </div>
            </div>
          </section>
        ) : null}

        {!hide("testimonials") ? (
          <section
            data-funnel-section="testimonials"
            className={`mt-14 rounded-2xl border border-amber-100/90 bg-white px-5 py-10 shadow-sm sm:px-8 sm:py-12 ${funnelFocusRing(f === "testimonials")}`}
          >
            <span className="mx-auto flex w-fit rounded-full bg-gradient-to-r from-amber-500 to-orange-500 px-4 py-1 text-xs font-bold uppercase tracking-wide text-white shadow-sm">
              {config.testimonials.titleEn}
            </span>
            <h2 className="mt-4 text-center font-display text-2xl font-bold text-neutral-900 sm:text-3xl">
              {config.testimonials.title}
            </h2>
            {config.testimonials.media ? (
              <div className="mx-auto mt-6 max-w-3xl">
                <FunnelSectionMedia media={config.testimonials.media} />
              </div>
            ) : null}
            <div className="mt-8 grid grid-cols-1 gap-6 @sm:grid-cols-2 @lg:grid-cols-3">
              {config.testimonials.items.map((t, i) => {
                if (t.reviewFormat === "screenshot" && !t.screenshotUrl?.trim()) {
                  return null;
                }
                if (testimonialIsScreenshot(t)) {
                  const src = t.screenshotUrl!.trim();
                  const cap = t.screenshotCaption?.trim();
                  const alt =
                    t.screenshotAlt?.trim() ||
                    (cap ? `Review screenshot: ${cap}` : "WhatsApp or Messenger review screenshot");
                  return (
                    <figure
                      key={`${i}-shot`}
                      className="overflow-hidden rounded-xl border-2 border-amber-400/70 bg-neutral-50 shadow-md"
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={src}
                        alt={alt}
                        className="max-h-[min(72vh,520px)] w-full object-contain object-top"
                      />
                      {cap ? (
                        <figcaption className="border-t border-amber-100/80 bg-white px-3 py-2 text-center text-xs text-neutral-600">
                          {cap}
                        </figcaption>
                      ) : null}
                    </figure>
                  );
                }
                const avatar = t.avatarUrl?.trim();
                return (
                  <div
                    key={`${i}-${t.author}`}
                    className="flex gap-3 rounded-xl border border-amber-100 bg-white p-4 text-neutral-800 shadow-sm sm:gap-4"
                  >
                    <div className="shrink-0 self-start pt-0.5">
                      {avatar ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={avatar}
                          alt=""
                          className="h-11 w-11 rounded-full object-cover ring-2 ring-amber-200/90 sm:h-12 sm:w-12"
                        />
                      ) : (
                        <div
                          className="flex h-11 w-11 items-center justify-center rounded-full bg-amber-50 text-amber-800 ring-2 ring-amber-200/80 sm:h-12 sm:w-12"
                          aria-hidden
                        >
                          <User className="h-5 w-5 opacity-60" />
                        </div>
                      )}
                    </div>
                    <blockquote className="min-w-0 flex-1 border-0 p-0 shadow-none">
                      <p className="italic">“{t.quote}”</p>
                      <footer className="mt-2 text-sm font-semibold text-amber-900">— {t.author}</footer>
                    </blockquote>
                  </div>
                );
              })}
            </div>
            <div className="mt-10 flex justify-center">
              <OrderScrollButton label={cta} />
            </div>
          </section>
        ) : null}

        {!hide("packages") ? (
          <section
            data-funnel-section="packages"
            className={`mt-14 rounded-2xl border border-amber-100/90 bg-[#fffdf8] px-5 py-10 shadow-sm sm:px-8 sm:py-12 ${funnelFocusRing(f === "packages")}`}
          >
            <span className="mx-auto flex w-fit rounded-full bg-gradient-to-r from-amber-500 to-orange-500 px-4 py-1 text-xs font-bold uppercase tracking-wide text-white shadow-sm">
              {config.packages.sectionTitleEn}
            </span>
            <h2 className="mt-4 text-center font-display text-2xl font-bold text-neutral-900 sm:text-3xl">
              {config.packages.sectionTitle}
            </h2>
            {config.packages.media ? (
              <div className="mx-auto mt-6 max-w-3xl">
                <FunnelSectionMedia media={config.packages.media} />
              </div>
            ) : null}
            <div className="mt-10 grid grid-cols-1 gap-4 @sm:grid-cols-2 @xl:grid-cols-4">
              {config.packages.items.map((pkg, idx) => {
                const featured = idx === (config.packages.featuredIndex ?? 0);
                return (
                  <div
                    key={pkg.name}
                    className={`flex flex-col rounded-2xl border-2 p-5 shadow-md transition ${
                      featured
                        ? "border-amber-400 bg-gradient-to-b from-amber-500 to-orange-500 text-white"
                        : "border-amber-200/80 bg-white text-neutral-900"
                    }`}
                  >
                    {pkg.imageUrl?.trim() ? (
                      <div className="-mx-1 -mt-1 mb-3 overflow-hidden rounded-t-xl">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={pkg.imageUrl.trim()}
                          alt=""
                          className="h-28 w-full object-cover"
                          loading="lazy"
                          referrerPolicy="no-referrer-when-downgrade"
                        />
                      </div>
                    ) : null}
                    <h3 className={`font-display text-lg font-bold ${featured ? "text-white" : "text-amber-950"}`}>
                      {pkg.name}
                    </h3>
                    <p className={`mt-1 text-sm ${featured ? "text-amber-50" : "text-neutral-600"}`}>{pkg.subtitle}</p>
                    <p className={`mt-3 font-display text-xl font-bold ${featured ? "text-white" : "text-orange-600"}`}>
                      {pkg.priceLine}
                    </p>
                    <ul className={`mt-3 flex-1 space-y-1.5 text-sm ${featured ? "text-amber-50" : "text-neutral-700"}`}>
                      {pkg.bullets.map((b) => (
                        <li key={b} className="flex gap-2">
                          <span className={featured ? "text-white" : "text-amber-600"} aria-hidden>
                            ✓
                          </span>
                          <span>{b}</span>
                        </li>
                      ))}
                    </ul>
                    <div className="mt-5 flex justify-center">
                      <button
                        type="button"
                        onClick={scrollToOrder}
                        className={`w-full rounded-xl px-4 py-2.5 text-sm font-bold shadow transition ${
                          featured
                            ? "bg-white text-orange-600 hover:bg-amber-50"
                            : "bg-gradient-to-r from-amber-500 to-orange-400 text-white hover:from-amber-600 hover:to-orange-500"
                        }`}
                      >
                        {cta}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        ) : null}

        {!hide("midCta") ? (
          <section
            data-funnel-section="midCta"
            className={`mt-14 rounded-2xl border border-amber-200/90 bg-gradient-to-b from-amber-50 via-white to-orange-50/90 p-6 text-center shadow-sm ${funnelFocusRing(f === "midCta")}`}
          >
            {config.midCta.media ? (
              <div className="mb-4">
                <FunnelSectionMedia media={config.midCta.media} />
              </div>
            ) : null}
            <h2 className="font-display text-xl font-bold text-amber-950 sm:text-2xl">{config.midCta.headline}</h2>
            <p className="mt-2 text-base font-medium text-amber-900">{config.midCta.subline}</p>
            <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:justify-center">
              <a
                href={callHref}
                className="inline-flex w-full items-center justify-center gap-2 rounded-full border-2 border-amber-700 bg-white px-5 py-2.5 text-sm font-bold text-amber-900 hover:bg-amber-50 sm:w-auto"
              >
                <Phone className="h-4 w-4 shrink-0" />
                {config.midCta.callLabel}
              </a>
              <a
                href={liveChatHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex w-full items-center justify-center gap-2 rounded-full border-2 border-emerald-600 bg-emerald-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-emerald-700 sm:w-auto"
              >
                <MessageCircle className="h-4 w-4 shrink-0" />
                {config.midCta.whatsappLabel}
              </a>
            </div>
          </section>
        ) : null}

        <section id="order-section" className="mt-14 scroll-mt-24 rounded-2xl border border-amber-100/90 bg-[#fffdf8] px-4 py-8 shadow-sm sm:px-6 sm:py-10">
          {!hide("order") ? (
            <div data-funnel-section="order" className={`${funnelFocusRing(f === "order")}`}>
              <h2 className="text-center font-display text-xl font-bold text-orange-600 sm:text-2xl">
                {config.order.sectionTitle}
              </h2>
              {config.order.productsSubtitle ? (
                <p className="mt-2 text-center text-sm text-neutral-600">{config.order.productsSubtitle}</p>
              ) : null}
              {config.order.media ? (
                <div className="mx-auto mt-4 max-w-3xl">
                  <FunnelSectionMedia media={config.order.media} />
                </div>
              ) : null}

              <div className="mt-8 grid grid-cols-1 gap-4 @sm:grid-cols-2">
                {products.map((p) => {
                  const q = qty[p.key] ?? 0;
                  const selected = q > 0;
                  return (
                    <div
                      key={p.key}
                      className={`flex gap-3 rounded-xl border-2 bg-white p-3 shadow-sm transition ${
                        selected ? "border-amber-500 shadow-amber-100/80" : "border-neutral-200/90"
                      }`}
                    >
                      <button
                        type="button"
                        aria-pressed={selected}
                        className="mt-1 flex h-6 w-6 shrink-0 items-center justify-center rounded border-2 border-amber-500 bg-white text-amber-600"
                        onClick={() => setQuantity(p.key, selected ? 0 : 1)}
                      >
                        {selected ? "✓" : ""}
                      </button>
                      {p.imageUrl?.trim() ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={p.imageUrl.trim()}
                          alt=""
                          className="h-16 w-16 shrink-0 rounded-lg object-cover ring-1 ring-amber-100"
                          loading="lazy"
                          referrerPolicy="no-referrer-when-downgrade"
                        />
                      ) : (
                        <div
                          className="h-16 w-16 shrink-0 rounded-lg bg-gradient-to-br from-amber-100 to-orange-100 ring-1 ring-amber-100"
                          aria-hidden
                        />
                      )}
                      <div className="min-w-0 flex-1">
                        <p className="break-words text-sm font-semibold leading-snug text-amber-950">{p.name}</p>
                        <p className="mt-0.5 break-words text-xs text-neutral-600">{p.subtitle?.trim() || "\u00a0"}</p>
                        <div className="mt-2 flex items-center justify-between gap-2">
                          <div className="flex items-center rounded-lg border border-amber-300 bg-amber-50/60">
                            <button
                              type="button"
                              aria-label="কমান"
                              className="p-1.5 text-amber-900 hover:bg-amber-100"
                              onClick={() => setQuantity(p.key, q - 1)}
                            >
                              <Minus className="h-3.5 w-3.5" />
                            </button>
                            <span className="min-w-[1.75rem] text-center text-sm font-bold">{q}</span>
                            <button
                              type="button"
                              aria-label="বাড়ান"
                              className="p-1.5 text-amber-900 hover:bg-amber-100"
                              onClick={() => setQuantity(p.key, q + 1)}
                            >
                              <Plus className="h-3.5 w-3.5" />
                            </button>
                          </div>
                          <span className="text-sm font-bold text-orange-600 sm:text-base">
                            {formatMoney(p.unitPrice)}
                          </span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="mt-12 grid grid-cols-1 gap-10 @lg:grid-cols-2 @lg:items-start">
                <div className="min-w-0 space-y-8">
                  <div>
                    <h3 className="font-display text-lg font-bold text-orange-600">
                      {config.order.labels.yourDetails}
                    </h3>
                    <div className="mt-4 space-y-4">
                      <label className="block">
                        <span className="text-sm font-semibold text-neutral-700">{config.order.labels.fullName}</span>
                        <input
                          className="mt-1 w-full rounded-lg border border-amber-200 bg-white px-3 py-2.5 outline-none ring-amber-400/30 focus:ring-2"
                          value={name}
                          onChange={(e) => setName(e.target.value)}
                          autoComplete="name"
                        />
                      </label>
                      <label className="block">
                        <span className="text-sm font-semibold text-neutral-700">{config.order.labels.phone}</span>
                        <input
                          className="mt-1 w-full rounded-lg border border-amber-200 bg-white px-3 py-2.5 outline-none ring-amber-400/30 focus:ring-2"
                          value={phone}
                          onChange={(e) => setPhone(e.target.value)}
                          inputMode="tel"
                          autoComplete="tel"
                        />
                      </label>
                      <label className="block">
                        <span className="text-sm font-semibold text-neutral-700">{config.order.labels.address}</span>
                        <textarea
                          className="mt-1 min-h-[88px] w-full rounded-lg border border-amber-200 bg-white px-3 py-2.5 outline-none ring-amber-400/30 focus:ring-2"
                          value={address}
                          onChange={(e) => setAddress(e.target.value)}
                          autoComplete="street-address"
                        />
                      </label>
                    </div>
                  </div>
                  <div>
                    <h3 className="font-display text-lg font-bold text-orange-600">{config.order.labels.shipping}</h3>
                    <p className="mt-2 text-sm font-semibold text-neutral-800">{config.order.labels.chooseShipping}</p>
                    <div className="mt-2 space-y-2 rounded-xl border border-amber-100 bg-white p-3">
                      <label className="flex cursor-pointer items-center justify-between gap-2 rounded-lg border border-transparent px-2 py-2.5 hover:bg-amber-50/80 has-[:checked]:border-amber-300 has-[:checked]:bg-amber-50 sm:gap-3">
                        <span className="flex min-w-0 flex-1 items-center gap-2 text-sm text-neutral-800">
                          <input
                            type="radio"
                            name="ship-zone"
                            checked={shippingInside}
                            onChange={() => setShippingInside(true)}
                            className="h-4 w-4 shrink-0 accent-amber-600"
                          />
                          <span className="break-words">{config.order.shippingInsideLabel}</span>
                        </span>
                        <span className="shrink-0 text-sm font-semibold text-neutral-800 tabular-nums">
                          {formatMoney(config.order.shippingInsideBdt)}
                        </span>
                      </label>
                      <label className="flex cursor-pointer items-center justify-between gap-2 rounded-lg border border-transparent px-2 py-2.5 hover:bg-amber-50/80 has-[:checked]:border-amber-300 has-[:checked]:bg-amber-50 sm:gap-3">
                        <span className="flex min-w-0 flex-1 items-center gap-2 text-sm text-neutral-800">
                          <input
                            type="radio"
                            name="ship-zone"
                            checked={!shippingInside}
                            onChange={() => setShippingInside(false)}
                            className="h-4 w-4 shrink-0 accent-amber-600"
                          />
                          <span className="break-words">{config.order.shippingOutsideLabel}</span>
                        </span>
                        <span className="shrink-0 text-sm font-semibold text-neutral-800 tabular-nums">
                          {formatMoney(config.order.shippingOutsideBdt)}
                        </span>
                      </label>
                    </div>
                  </div>
                </div>

                <div className="min-w-0 space-y-6">
                  <div>
                    <h3 className="font-display text-lg font-bold text-orange-600">
                      {config.order.labels.orderSummary}
                    </h3>
                    <div className="mt-4 overflow-x-auto rounded-xl border border-amber-200 bg-white [-webkit-overflow-scrolling:touch]">
                      <table className="w-full min-w-[260px] text-sm">
                        <thead>
                          <tr className="border-b border-amber-100 bg-amber-50/80">
                            <th className="px-2 py-2 text-left font-semibold text-amber-950 sm:px-3">
                              {config.order.labels.tableProduct}
                            </th>
                            <th className="px-2 py-2 text-right font-semibold text-amber-950 sm:px-3">
                              {config.order.labels.tableSubtotal}
                            </th>
                          </tr>
                        </thead>
                        <tbody>
                          {lines.length === 0 ? (
                            <tr>
                              <td colSpan={2} className="px-3 py-6 text-center text-neutral-500">
                                {config.order.emptyCartHint}
                              </td>
                            </tr>
                          ) : (
                            lines.map((l) => (
                              <tr key={l.key} className="border-b border-amber-50">
                                <td className="px-2 py-2 text-neutral-800 sm:px-3">
                                  <div className="flex min-w-0 items-start gap-2">
                                    {products.find((x) => x.key === l.key)?.imageUrl?.trim() ? (
                                      // eslint-disable-next-line @next/next/no-img-element
                                      <img
                                        src={products.find((x) => x.key === l.key)!.imageUrl!.trim()}
                                        alt=""
                                        className="mt-0.5 h-10 w-10 shrink-0 rounded object-cover"
                                      />
                                    ) : null}
                                    <span className="min-w-0 break-words">
                                      {l.name} × {l.quantity}
                                    </span>
                                  </div>
                                </td>
                                <td className="whitespace-nowrap px-2 py-2 text-right font-medium sm:px-3">{formatMoney(l.sub)}</td>
                              </tr>
                            ))
                          )}
                          {lines.length > 0 ? (
                            <>
                              <tr className="border-b border-amber-50">
                                <td className="px-3 py-2 font-medium text-neutral-800">
                                  {config.order.labels.rowSubtotal}
                                </td>
                                <td className="px-3 py-2 text-right font-medium">{formatMoney(subtotal)}</td>
                              </tr>
                              <tr className="border-b border-amber-50">
                                <td className="px-3 py-2 align-top text-neutral-800">
                                  {config.order.labels.rowShipment}
                                </td>
                                <td className="px-3 py-2 text-right text-sm text-neutral-700">
                                  <div className="space-y-1 text-xs text-neutral-600">
                                    <p>
                                      {config.order.shippingOutsideLabel}:{" "}
                                      {formatMoney(config.order.shippingOutsideBdt)}
                                    </p>
                                    <p>
                                      {config.order.shippingInsideLabel}:{" "}
                                      {formatMoney(config.order.shippingInsideBdt)}
                                    </p>
                                  </div>
                                  <p className="mt-2 font-semibold text-amber-950">
                                    {shipLabel}: {formatMoney(shippingCharge)}
                                  </p>
                                </td>
                              </tr>
                              <tr className="bg-amber-50/50">
                                <td className="px-3 py-3 font-bold text-amber-950">{config.order.labels.rowTotal}</td>
                                <td className="px-3 py-3 text-right font-bold text-orange-600">{formatMoney(total)}</td>
                              </tr>
                            </>
                          ) : null}
                        </tbody>
                      </table>
                    </div>
                  </div>

                  {!hide("trustCod") ? (
                    <div
                      data-funnel-section="trustCod"
                      className={`rounded-xl border border-neutral-200 bg-neutral-50 p-4 ${funnelFocusRing(trustCodLit)}`}
                    >
                      {config.cod.media ? (
                        <div className="mb-3">
                          <FunnelSectionMedia media={config.cod.media} />
                        </div>
                      ) : null}
                      <p className="font-bold text-neutral-900">{config.cod.title}</p>
                      <p className="mt-2 text-sm leading-relaxed text-neutral-700 whitespace-pre-line">
                        {config.cod.body}
                      </p>
                    </div>
                  ) : null}

                  {!hide("placeOrder") ? (
                    <div
                      data-funnel-section="placeOrder"
                      className={`space-y-4 ${funnelFocusRing(f === "placeOrder")}`}
                    >
                      {config.placeOrder.media ? (
                        <div>
                          <FunnelSectionMedia media={config.placeOrder.media} />
                        </div>
                      ) : null}
                      <p className="text-center text-sm text-neutral-700">{config.placeOrder.confirmHint}</p>
                      <button
                        type="button"
                        disabled={lines.length === 0}
                        onClick={placeOrderWhatsApp}
                        className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 px-4 py-4 text-base font-bold text-white shadow-lg transition hover:from-amber-600 hover:to-orange-600 disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        <ShoppingCart className="h-5 w-5 shrink-0" aria-hidden />
                        {config.placeOrder.buttonLabelPrefix}{" "}
                        {lines.length > 0 ? formatMoney(total) : "—"}
                      </button>
                      <p className="text-center text-xs text-neutral-500">{config.placeOrder.whatsappFootnote}</p>
                      {config.placeOrder.privacyPolicyUrl?.trim() ? (
                        <p className="text-center text-[11px] leading-relaxed text-neutral-500">
                          {config.placeOrder.privacyLead}
                          <a
                            href={config.placeOrder.privacyPolicyUrl.trim()}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="font-medium text-amber-800 underline decoration-amber-300 hover:text-amber-950"
                          >
                            {config.placeOrder.privacyLinkLabel?.trim() || "privacy policy"}
                          </a>
                          .
                        </p>
                      ) : config.placeOrder.privacyNote?.trim() ? (
                        <p className="text-center text-[11px] leading-relaxed text-neutral-500">
                          {config.placeOrder.privacyNote}
                        </p>
                      ) : null}
                    </div>
                  ) : null}
                </div>
              </div>
            </div>
          ) : null}

          {!hide("trustCod") ? (
            <ul
              className={`mt-8 flex flex-wrap justify-center gap-4 text-sm font-semibold text-amber-900 sm:gap-6 ${funnelFocusRing(trustCodLit)}`}
            >
              {config.trustBullets.map((line) => (
                <li key={line} className="flex max-w-full min-w-0 items-start justify-center gap-2 break-words text-left sm:items-center">
                  <span className="mt-0.5 shrink-0 text-emerald-600 sm:mt-0">✓</span>
                  <span className="min-w-0">{line}</span>
                </li>
              ))}
            </ul>
          ) : null}
        </section>

        </div>

        {!hide("closing") ? (
          <section
            data-funnel-section="closing"
            className={`mt-16 space-y-6 text-center ${funnelFocusRing(f === "closing")}`}
          >
            {config.closing.media ? (
              <div className="mb-2">
                <FunnelSectionMedia media={config.closing.media} />
              </div>
            ) : null}
            <h2 className="font-display text-2xl font-bold text-amber-950">{config.closing.line1}</h2>
            <h2 className="font-display text-xl font-bold text-amber-900">{config.closing.line2}</h2>
            <h2 className="font-display text-xl font-bold text-amber-900">{config.closing.line3}</h2>
            <a
              href={liveChatHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-full border-2 border-emerald-600 bg-white px-6 py-3 font-bold text-emerald-700 transition hover:bg-emerald-50"
            >
              <MessageCircle className="h-5 w-5" />
              {config.closing.liveChatLabel}
            </a>
          </section>
        ) : null}
      </main>

      {!hide("footer") ? (
        <footer
          data-funnel-section="footer"
          className={`border-t border-amber-200 bg-amber-950 py-10 text-center text-amber-100 ${funnelFocusRing(f === "footer")}`}
        >
          <p className="font-display text-lg font-semibold">
            © {year} {config.footer.copyrightEntity}, All Right Reserved
          </p>
          <p className="mt-3 text-sm text-amber-200/90 whitespace-pre-line">{config.footer.creditLine}</p>
        </footer>
      ) : null}
    </div>
  );
}

function FunnelSectionMedia({
  media,
  fillColumn,
}: {
  media?: MaslamasLoittaShopSectionMedia;
  /** Split hero / wide column: drop max-width cap. */
  fillColumn?: boolean;
}) {
  const img = media?.imageUrl?.trim();
  const vid = media?.videoUrl?.trim();
  if (!img && !vid) return null;

  const widthCls = fillColumn
    ? "w-full"
    : media?.width === "full"
      ? "w-full"
      : media?.width === "sm"
        ? "mx-auto w-full max-w-xs"
        : "mx-auto w-full max-w-lg";
  const aspect = media?.aspect ?? "video";
  const frameCls =
    aspect === "square"
      ? "aspect-square w-full max-h-[min(90vw,22rem)]"
      : aspect === "4/3"
        ? "aspect-[4/3] w-full max-h-[min(90vw,20rem)]"
        : aspect === "auto"
          ? "max-h-72 w-full overflow-hidden"
          : "aspect-video w-full max-h-[min(90vw,18rem)]";

  const imgObjectClass = landingImageObjectClassName(media?.imageFit, media?.imagePosition);
  const yt = vid ? youtubeEmbedUrlFromInput(vid) : null;
  const directVid = Boolean(vid && !yt && isLikelyDirectVideoUrl(vid));

  return (
    <div className={`space-y-4 ${widthCls}`}>
      {img ? (
        <div
          className={`overflow-hidden rounded-xl border border-amber-200/80 bg-neutral-100 ${
            aspect === "auto" ? "max-h-72" : frameCls
          }`}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={img}
            alt={media?.imageAlt?.trim() ?? ""}
            className={
              aspect === "auto" ? `max-h-72 w-full ${imgObjectClass}` : `h-full min-h-[8rem] w-full ${imgObjectClass}`
            }
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
          />
        </div>
      ) : null}
      {vid ? (
        yt ? (
          <div className={`overflow-hidden rounded-xl border border-amber-200/80 bg-black ${frameCls}`}>
            <iframe
              title={media?.imageAlt?.trim() || "Video"}
              src={yt}
              className="h-full min-h-[180px] w-full"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              allowFullScreen
              loading="lazy"
            />
          </div>
        ) : directVid ? (
          <div className={`overflow-hidden rounded-xl border border-amber-200/80 bg-black ${frameCls}`}>
            <video src={vid} className="h-full w-full object-cover" controls playsInline preload="metadata" />
          </div>
        ) : (
          <p className="text-center text-xs text-amber-900/80">
            ভিডিও লিংক সাপোর্টেড নয় — YouTube অথবা সরাসরি .mp4 / .webm লিংক দিন।
          </p>
        )
      ) : null}
    </div>
  );
}

function OrderScrollButton({ label }: { label: string }) {
  return (
    <button
      type="button"
      onClick={scrollToOrder}
      className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-amber-500 to-orange-400 px-8 py-2.5 text-sm font-bold text-white shadow-md transition hover:from-amber-600 hover:to-orange-500"
    >
      <ShoppingCart className="h-4 w-4" aria-hidden />
      {label}
    </button>
  );
}
