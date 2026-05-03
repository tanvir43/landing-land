"use client";

import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import Image from "next/image";
import { ChevronDown, ChevronUp, MessageCircle, Minus, Plus, User } from "lucide-react";
import type {
  TaalPataliFunnelConfig,
  TaalPataliFunnelProductLine,
  TaalPataliFunnelSectionMedia,
} from "@/lib/taal-patali-funnel-config";
import { testimonialIsScreenshot } from "@/lib/taal-patali-funnel-config";
import type { TaalPataliFunnelSectionId } from "@/lib/taal-patali-funnel-sections";
import { isLikelyDirectVideoUrl, youtubeEmbedUrlFromInput } from "@/lib/taal-patali-funnel-config";
import { landingImageObjectClassName } from "@/lib/landing-image-display";

function formatMoney(n: number) {
  return `${n.toLocaleString("bn-BD")}৳`;
}

function scrollToOrder() {
  document.getElementById("order-section")?.scrollIntoView({ behavior: "smooth", block: "start" });
}

function initialQty(products: TaalPataliFunnelProductLine[]): Record<string, number> {
  return Object.fromEntries(products.map((p) => [p.key, 1]));
}

function funnelFocusRing(active: boolean): string {
  return active
    ? "shadow-[0_0_0_3px_rgba(245,158,11,0.9),0_0_28px_rgba(251,191,36,0.35)] transition-[box-shadow] duration-300"
    : "transition-[box-shadow] duration-300";
}

export function TaalPataliMaslamaFunnel({
  config,
  whatsappNumber,
  editorSectionFocus = null,
}: {
  config: TaalPataliFunnelConfig;
  whatsappNumber: string;
  /** Admin preview: which settings section is focused (highlights matching UI). */
  editorSectionFocus?: TaalPataliFunnelSectionId | null;
}) {
  const funnelRootRef = useRef<HTMLDivElement>(null);
  const shippingCharge = config.order.shippingBdt;
  const products = config.order.products;
  const productKeysSig = useMemo(() => products.map((p) => p.key).join("|"), [products]);

  const [qty, setQty] = useState<Record<string, number>>(() => initialQty(products));
  const [openFaq, setOpenFaq] = useState<number | null>(0);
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
  const ship = lines.length > 0 ? shippingCharge : 0;
  const total = subtotal + ship;

  const waDigits = whatsappNumber.replace(/\D/g, "") || "8800000000000";
  const brand = config.brandLabel;

  const placeOrderWhatsApp = useCallback(() => {
    const linesText = lines
      .map((l) => `${l.name} × ${l.quantity} = ${l.sub}৳`)
      .join("\n");
    const intro = config.whatsapp.orderIntroTemplate.replace(/\{brand\}/g, brand);
    const body = [
      intro,
      "",
      `নাম: ${name || "(দিননি)"}`,
      `ঠিকানা: ${address || "(দিননি)"}`,
      `WhatsApp: ${phone || "(দিননি)"}`,
      "",
      linesText || "(কোনো পণ্য নির্বাচন নেই)",
      "",
      `সাবটোটাল: ${subtotal}৳`,
      `ডেলিভারি: ${ship}৳`,
      `মোট: ${total}৳`,
      "",
      config.whatsapp.codClosing,
    ].join("\n");
    const url = `https://wa.me/${waDigits}?text=${encodeURIComponent(body)}`;
    window.open(url, "_blank", "noopener,noreferrer");
  }, [lines, name, address, phone, subtotal, ship, total, waDigits, config.whatsapp, brand]);

  const liveChatHref = `https://wa.me/${waDigits}`;
  const year = new Date().getFullYear();
  const cta = config.orderCtaLabel;

  const f = editorSectionFocus;
  const trustCodLit = f === "trustCod";
  const hide = (id: TaalPataliFunnelSectionId) => hiddenFromConfig.has(id);

  return (
    <div
      ref={funnelRootRef}
      className="min-h-screen w-full min-w-0 overflow-x-hidden break-words bg-[#fffdf8] text-neutral-900 font-bengali"
    >
      {!hide("header") ? (
      <header
        data-funnel-section="header"
        className={`sticky top-0 z-50 border-b border-amber-900/10 bg-[#fffdf8]/95 backdrop-blur ${funnelFocusRing(f === "header")}`}
      >
        <div className="mx-auto flex w-full min-w-0 max-w-full items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-10">
          <span className="min-w-0 flex-1 text-lg font-bold leading-snug text-amber-950 break-words">{brand}</span>
          <button
            type="button"
            onClick={scrollToOrder}
            className="shrink-0 rounded-full bg-gradient-to-r from-amber-500 to-orange-500 px-3 py-2 text-xs font-bold text-white shadow-md transition hover:from-amber-600 hover:to-orange-600 sm:px-4 sm:text-sm"
          >
            {cta}
          </button>
        </div>
      </header>
      ) : null}

      <main className="mx-auto min-w-0 w-full max-w-full px-4 pb-24 pt-6 sm:px-6 sm:pt-10 lg:px-10">
        {!hide("hero") ? (
        <section
          data-funnel-section="hero"
          className={`rounded-2xl border border-amber-200/80 bg-gradient-to-br from-amber-50 via-white to-orange-50/90 p-6 shadow-sm sm:p-8 ${funnelFocusRing(f === "hero")}`}
        >
          <h1 className="break-words text-center font-display text-xl font-semibold leading-snug text-amber-950 sm:text-2xl">
            {config.hero.title}
          </h1>
          {config.hero.media ? (
            <div className="mt-4">
              <FunnelSectionMedia media={config.hero.media} />
            </div>
          ) : null}
          <p className="mt-4 break-words text-center text-base leading-relaxed text-neutral-800 sm:text-lg">
            {config.hero.bodyLine1}{" "}
            {config.hero.bodyBold ? <strong>{config.hero.bodyBold}</strong> : null}
            {config.hero.bodyLine2?.trim() ? <> {config.hero.bodyLine2}</> : null}
          </p>
          <div className="mt-6 flex justify-center">
            <button
              type="button"
              onClick={scrollToOrder}
              className="rounded-xl bg-amber-600 px-8 py-3 text-base font-bold text-white shadow-lg transition hover:bg-amber-700"
            >
              {cta}
            </button>
          </div>
        </section>
        ) : null}

        <Section
          funnelSectionId="why"
          editorSectionFocus={f}
          sectionHidden={hide("why")}
          title={config.why.title}
          media={config.why.media}
        >
          <p className="leading-relaxed text-neutral-800 whitespace-pre-line">{config.why.body}</p>
          <div className="mt-6 flex justify-center">
            <OrderScrollButton label={cta} />
          </div>
        </Section>

        <Section
          funnelSectionId="nutrition"
          editorSectionFocus={f}
          sectionHidden={hide("nutrition")}
          title={config.nutrition.title}
          media={config.nutrition.media}
        >
          <p className="leading-relaxed text-neutral-800 whitespace-pre-line">{config.nutrition.body}</p>
          <div className="mt-6 flex justify-center">
            <OrderScrollButton label={cta} />
          </div>
        </Section>

        <Section
          funnelSectionId="testimonials"
          editorSectionFocus={f}
          sectionHidden={hide("testimonials")}
          title={config.testimonials.title}
        >
          <div className="space-y-4">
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
                    className="overflow-hidden rounded-xl border border-amber-100 bg-neutral-50 shadow-sm"
                  >
                    <Image
                      src={src}
                      alt={alt}
                      width={1200}
                      height={800}
                      unoptimized
                      className="mx-auto h-auto max-h-[min(72vh,560px)] w-full object-contain object-top"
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
                      <Image
                        src={avatar}
                        alt=""
                        width={48}
                        height={48}
                        unoptimized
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
                    <p className="break-words italic">“{t.quote}”</p>
                    <footer className="mt-2 text-sm font-semibold text-amber-900">— {t.author}</footer>
                  </blockquote>
                </div>
              );
            })}
          </div>
          <div className="mt-6 flex justify-center">
            <OrderScrollButton label={cta} />
          </div>
        </Section>

        {!hide("faq") ? (
        <section
          data-funnel-section="faq"
          className={`mt-12 ${funnelFocusRing(f === "faq")}`}
        >
          <h2 className="text-center font-display text-2xl font-bold text-amber-950">{config.faq.title}</h2>
          <p className="mt-1 text-center text-sm text-neutral-600">{config.faq.subtitle}</p>
          {config.faq.media ? (
            <div className="mt-4">
              <FunnelSectionMedia media={config.faq.media} />
            </div>
          ) : null}
          <div className="mt-6 space-y-2">
            {config.faq.items.map((item, i) => (
              <div
                key={`${i}-${item.q.slice(0, 48)}`}
                className="overflow-hidden rounded-xl border border-amber-200/60 bg-white shadow-sm"
              >
                <button
                  type="button"
                  className="flex w-full min-w-0 items-center justify-between gap-3 px-4 py-3 text-left font-semibold text-amber-950"
                  onClick={() => setOpenFaq(openFaq === i ? null : i)}
                >
                  <span className="min-w-0 flex-1 break-words pr-1">{item.q}</span>
                  {openFaq === i ? (
                    <ChevronUp className="h-5 w-5 shrink-0 text-amber-700" />
                  ) : (
                    <ChevronDown className="h-5 w-5 shrink-0 text-amber-700" />
                  )}
                </button>
                {openFaq === i ? (
                  <div className="border-t border-amber-100 px-4 py-3 text-neutral-800 leading-relaxed whitespace-pre-line">
                    {item.a}
                  </div>
                ) : null}
              </div>
            ))}
          </div>
          <div className="mt-6 flex justify-center">
            <OrderScrollButton label={cta} />
          </div>
        </section>
        ) : null}

        {!hide("pricing") ? (
        <section
          data-funnel-section="pricing"
          className={`mt-14 rounded-2xl border border-orange-200 bg-gradient-to-b from-orange-50 to-amber-50 p-6 text-center ${funnelFocusRing(f === "pricing")}`}
        >
          {config.pricing.media ? (
            <div className="mb-4">
              <FunnelSectionMedia media={config.pricing.media} />
            </div>
          ) : null}
          <p className="text-sm font-medium text-neutral-600 line-through decoration-neutral-500">
            {config.pricing.strikethroughLine}
          </p>
          <p className="mt-2 break-words font-display text-2xl font-bold text-orange-700 sm:text-3xl">
            {config.pricing.offerHeadline}
          </p>
          <p className="mt-1 text-sm text-neutral-600">{config.pricing.offerCaption}</p>
        </section>
        ) : null}

        <section id="order-section" className="mt-14 scroll-mt-24">
          {!hide("order") ? (
          <div
            data-funnel-section="order"
            className={`rounded-2xl ${funnelFocusRing(f === "order")}`}
          >
          <h2 className="text-center font-display text-2xl font-bold text-amber-950">{config.order.sectionTitle}</h2>
          <p className="mt-2 text-center text-sm text-neutral-600">{config.order.productsSubtitle}</p>
          {config.order.media ? (
            <div className="mt-4">
              <FunnelSectionMedia media={config.order.media} />
            </div>
          ) : null}

          <div className="mt-8 space-y-6">
            {products.map((p) => (
              <div
                key={p.key}
                className="flex flex-col gap-4 rounded-2xl border border-amber-200/80 bg-white p-4 shadow-sm sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="min-w-0">
                  <p className="break-words font-semibold text-amber-950">{p.name}</p>
                  <p className="text-sm text-neutral-600 break-words">{p.subtitle?.trim() || p.name}</p>
                </div>
                <div className="flex shrink-0 flex-wrap items-center gap-3 sm:gap-4">
                  <div className="flex items-center rounded-lg border border-amber-300 bg-amber-50/50">
                    <button
                      type="button"
                      aria-label="কমান"
                      className="p-2 text-amber-900 hover:bg-amber-100"
                      onClick={() => setQuantity(p.key, (qty[p.key] ?? 0) - 1)}
                    >
                      <Minus className="h-4 w-4" />
                    </button>
                    <span className="min-w-[2rem] text-center font-bold">{qty[p.key] ?? 0}</span>
                    <button
                      type="button"
                      aria-label="বাড়ান"
                      className="p-2 text-amber-900 hover:bg-amber-100"
                      onClick={() => setQuantity(p.key, (qty[p.key] ?? 0) + 1)}
                    >
                      <Plus className="h-4 w-4" />
                    </button>
                  </div>
                  <span className="text-lg font-bold text-orange-700">{p.unitPrice}৳</span>
                </div>
              </div>
            ))}
          </div>

          <h3 className="mt-12 font-display text-xl font-bold text-amber-950">{config.order.labels.yourDetails}</h3>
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
              <span className="text-sm font-semibold text-neutral-700">{config.order.labels.address}</span>
              <textarea
                className="mt-1 min-h-[88px] w-full rounded-lg border border-amber-200 bg-white px-3 py-2.5 outline-none ring-amber-400/30 focus:ring-2"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                autoComplete="street-address"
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
          </div>

          <h3 className="mt-10 font-display text-xl font-bold text-amber-950">{config.order.labels.shipping}</h3>
          <p className="mt-2 text-sm text-neutral-800">
            <span className="text-red-600">*</span> {config.order.labels.shippingLinePrefix} {shippingCharge}৳
          </p>

          <h3 className="mt-10 font-display text-xl font-bold text-amber-950">{config.order.labels.orderSummary}</h3>
          <div className="mt-4 overflow-x-auto overflow-y-hidden rounded-xl border border-amber-200 bg-white [-webkit-overflow-scrolling:touch]">
            <table className="w-full min-w-0 text-sm">
              <thead>
                <tr className="border-b border-amber-100 bg-amber-50/80">
                  <th className="px-3 py-2 text-left font-semibold text-amber-950">
                    {config.order.labels.tableProduct}
                  </th>
                  <th className="px-3 py-2 text-right font-semibold text-amber-950">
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
                      <td className="max-w-[55vw] px-3 py-2 break-words text-neutral-800 sm:max-w-none">
                        {l.name} × {l.quantity}
                      </td>
                      <td className="whitespace-nowrap px-3 py-2 text-right font-medium">
                        {formatMoney(l.sub)}
                      </td>
                    </tr>
                  ))
                )}
                {lines.length > 0 ? (
                  <>
                    <tr className="border-b border-amber-50">
                      <td className="px-3 py-2 font-medium text-neutral-800">{config.order.labels.rowSubtotal}</td>
                      <td className="px-3 py-2 text-right font-medium">{formatMoney(subtotal)}</td>
                    </tr>
                    <tr className="border-b border-amber-50">
                      <td className="px-3 py-2 text-neutral-800">{config.order.labels.rowShipment}</td>
                      <td className="px-3 py-2 text-right text-sm text-neutral-700">
                        {config.order.labels.shippingLinePrefix} {shippingCharge}৳
                      </td>
                    </tr>
                    <tr className="bg-amber-50/50">
                      <td className="px-3 py-3 font-bold text-amber-950">{config.order.labels.rowTotal}</td>
                      <td className="px-3 py-3 text-right font-bold text-orange-700">{formatMoney(total)}</td>
                    </tr>
                  </>
                ) : null}
              </tbody>
            </table>
          </div>
          </div>
          ) : null}

          {!hide("trustCod") ? (
          <div
            data-funnel-section="trustCod"
            className={`mt-8 rounded-xl border border-green-200 bg-green-50/80 p-4 ${funnelFocusRing(trustCodLit)}`}
          >
            {config.cod.media ? (
              <div className="mb-3">
                <FunnelSectionMedia media={config.cod.media} />
              </div>
            ) : null}
            <p className="font-bold text-green-900">{config.cod.title}</p>
            <p className="mt-2 text-sm leading-relaxed text-green-900/90 whitespace-pre-line">{config.cod.body}</p>
          </div>
          ) : null}

          {!hide("placeOrder") ? (
          <div
            data-funnel-section="placeOrder"
            className={`mt-6 space-y-6 ${funnelFocusRing(f === "placeOrder")}`}
          >
          {config.placeOrder.media ? (
            <div className="mt-0">
              <FunnelSectionMedia media={config.placeOrder.media} />
            </div>
          ) : null}
          <p className="mt-6 text-center text-sm text-neutral-700">{config.placeOrder.confirmHint}</p>
          <div className="mt-3 flex justify-center">
            <button
              type="button"
              disabled={lines.length === 0}
              onClick={placeOrderWhatsApp}
              className="w-full max-w-md rounded-xl bg-gradient-to-r from-green-600 to-emerald-600 px-6 py-4 text-base font-bold text-white shadow-lg transition hover:from-green-700 hover:to-emerald-700 disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
            >
              {config.placeOrder.buttonLabelPrefix} {lines.length > 0 ? formatMoney(total) : "—"}
            </button>
          </div>
          <p className="mt-3 text-center text-xs text-neutral-500">{config.placeOrder.whatsappFootnote}</p>
          </div>
          ) : null}

          {!hide("trustCod") ? (
          <ul
            className={`mt-8 flex flex-wrap justify-center gap-6 text-sm font-semibold text-amber-900 ${funnelFocusRing(trustCodLit)}`}
          >
            {config.trustBullets.map((line) => (
              <li key={line} className="flex items-center gap-2">
                <span className="text-green-600">✓</span>
                {line}
              </li>
            ))}
          </ul>
          ) : null}
        </section>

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
            className="inline-flex items-center gap-2 rounded-full border-2 border-green-600 bg-white px-6 py-3 font-bold text-green-700 transition hover:bg-green-50"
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

function FunnelSectionMedia({ media }: { media?: TaalPataliFunnelSectionMedia }) {
  const img = media?.imageUrl?.trim();
  const vid = media?.videoUrl?.trim();
  if (!img && !vid) return null;

  const widthCls =
    media?.width === "full"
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
          {/* eslint-disable-next-line @next/next/no-img-element -- merchant-supplied arbitrary CDN URLs */}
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
          <div
            className={`overflow-hidden rounded-xl border border-amber-200/80 bg-black ${frameCls}`}
          >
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
          <div
            className={`overflow-hidden rounded-xl border border-amber-200/80 bg-black ${frameCls}`}
          >
            <video
              src={vid}
              className="h-full w-full object-cover"
              controls
              playsInline
              preload="metadata"
            />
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

function Section({
  funnelSectionId,
  editorSectionFocus,
  sectionHidden,
  title,
  media,
  children,
}: {
  funnelSectionId: TaalPataliFunnelSectionId;
  editorSectionFocus: TaalPataliFunnelSectionId | null;
  sectionHidden?: boolean;
  title: string;
  media?: TaalPataliFunnelSectionMedia;
  children: ReactNode;
}) {
  if (sectionHidden) return null;
  const active = editorSectionFocus === funnelSectionId;
  return (
    <section
      data-funnel-section={funnelSectionId}
      className={`mt-12 ${funnelFocusRing(active)}`}
    >
      <h2 className="text-center font-display text-2xl font-bold text-amber-950">{title}</h2>
      <div className="mt-6 rounded-2xl border border-amber-100 bg-white/90 p-6 shadow-sm">
        <FunnelSectionMedia media={media} />
        {children}
      </div>
    </section>
  );
}

function OrderScrollButton({ label }: { label: string }) {
  return (
    <button
      type="button"
      onClick={scrollToOrder}
      className="rounded-xl bg-amber-600 px-8 py-2.5 text-sm font-bold text-white shadow transition hover:bg-amber-700"
    >
      {label}
    </button>
  );
}
