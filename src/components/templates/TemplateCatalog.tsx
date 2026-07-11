"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { ExternalLink, Pencil, SlidersHorizontal } from "lucide-react";

import type { LandingTemplateProductPlan } from "@/lib/landing-templates/types";
import { formatBdtPrice } from "@/lib/template-pricing";

/** Desktop width the template is rendered at inside the preview before scaling down. */
const DESIGN_WIDTH = 1280;
/** Preview viewport aspect ratio (height / width). */
const ASPECT = 0.66;

export type CatalogItem = {
  id: string;
  name: string;
  description: string;
  /** `null` = plan badge hidden for this template. */
  plan: LandingTemplateProductPlan | null;
  /** Built-in default before super-admin overrides. */
  defaultPlan: LandingTemplateProductPlan;
  previewHref: string;
  /** Super-admin deep link to catalog plan & price settings for this template. */
  catalogHref?: string;
  price: number | null;
  compareAtPrice: number | null;
  /** Super-admin only: full click-to-edit sections on `/templates/[id]/preview`. */
  hasFullInlineEditor?: boolean;
};

const PLAN_LABEL: Record<LandingTemplateProductPlan, string> = {
  regular: "রেগুলার",
  standard: "স্ট্যান্ডার্ড",
  premium: "প্রিমিয়াম",
};

type PlanFilter = "all" | LandingTemplateProductPlan;

const PLAN_CHIPS: readonly { id: PlanFilter; label: string }[] = [
  { id: "all", label: "সব" },
  { id: "regular", label: "রেগুলার" },
  { id: "standard", label: "স্ট্যান্ডার্ড" },
  { id: "premium", label: "প্রিমিয়াম" },
];

function PreviewFrame({ item }: { item: CatalogItem }) {
  const frameRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0.3);
  const [loaded, setLoaded] = useState(false);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const el = frameRef.current;
    if (!el) return;
    const update = () => setScale(el.clientWidth / DESIGN_WIDTH);
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);

    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setInView(true);
          io.disconnect();
        }
      },
      { rootMargin: "300px" },
    );
    io.observe(el);

    return () => {
      ro.disconnect();
      io.disconnect();
    };
  }, []);

  const iframeHeight = frameRef.current
    ? (frameRef.current.clientWidth * ASPECT) / scale
    : DESIGN_WIDTH * ASPECT;

  return (
    <div
      ref={frameRef}
      className="relative w-full overflow-hidden bg-neutral-100"
      style={{ aspectRatio: `1 / ${ASPECT}` }}
    >
      {!loaded && (
        <div className="absolute inset-0 animate-pulse bg-gradient-to-br from-neutral-100 to-neutral-200" />
      )}
      {inView ? (
        <iframe
          src={item.previewHref}
          title={item.name}
          loading="lazy"
          tabIndex={-1}
          aria-hidden
          onLoad={() => setLoaded(true)}
          className="pointer-events-none absolute left-0 top-0 origin-top-left border-0"
          style={{
            width: `${DESIGN_WIDTH}px`,
            height: `${iframeHeight}px`,
            transform: `scale(${scale})`,
          }}
        />
      ) : null}
    </div>
  );
}

function PriceTag({ item }: { item: CatalogItem }) {
  if (item.price == null) return null;
  return (
    <span className="flex items-baseline gap-2">
      <span className="flex items-baseline gap-0.5">
        <span className="text-lg font-bold text-neutral-900">{formatBdtPrice(item.price)}</span>
        <span className="text-xs font-medium text-neutral-500">/মাস</span>
      </span>
      {item.compareAtPrice != null && (
        <span className="text-sm font-medium text-neutral-400 line-through">
          {formatBdtPrice(item.compareAtPrice)}
        </span>
      )}
    </span>
  );
}

function Card({ item, showInlineFlags }: { item: CatalogItem; showInlineFlags?: boolean }) {
  const hasPrice = item.price != null;

  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-neutral-200 bg-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
      <a
        href={item.previewHref}
        target="_blank"
        rel="noopener noreferrer"
        className="relative block"
      >
        <PreviewFrame item={item} />
        <div className="absolute inset-0 bg-transparent transition group-hover:bg-emerald-900/5" />
        {item.plan != null ? (
          <span className="absolute left-3 top-3 rounded-full bg-white/90 px-2.5 py-1 text-xs font-semibold text-emerald-700 shadow-sm backdrop-blur">
            {PLAN_LABEL[item.plan]}
          </span>
        ) : null}
        {showInlineFlags && item.hasFullInlineEditor ? (
          <span
            className="absolute bottom-3 left-3 inline-flex items-center gap-1 rounded-full bg-violet-600/95 px-2.5 py-1 text-[11px] font-semibold text-white shadow-sm backdrop-blur"
            title="পূর্ণ ইনলাইন এডিটর — প্রিভিউতে টেক্সট ও ছবি ক্লিক করে এডিট করা যায়"
          >
            <Pencil className="h-3 w-3" aria-hidden />
            ইনলাইন এডিটর
          </span>
        ) : showInlineFlags ? (
          <span
            className="absolute bottom-3 left-3 rounded-full bg-neutral-800/80 px-2.5 py-1 text-[11px] font-medium text-white/90 shadow-sm backdrop-blur"
            title="শুধু প্রিভিউ — পূর্ণ ইনলাইন সেকশন এডিট এখনো নেই"
          >
            প্রিভিউ মাত্র
          </span>
        ) : null}
        <span className="absolute right-3 top-3 inline-flex items-center gap-1 rounded-full bg-white/90 px-2.5 py-1 text-xs font-medium text-neutral-700 opacity-0 shadow-sm backdrop-blur transition group-hover:opacity-100">
          <ExternalLink className="h-3.5 w-3.5" />
          লাইভ দেখুন
        </span>
      </a>
      <div className="flex flex-1 flex-col gap-2 px-5 py-4">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <p className="min-w-0 truncate text-base font-semibold text-neutral-900">{item.name}</p>
            {showInlineFlags && item.hasFullInlineEditor ? (
              <span className="inline-flex shrink-0 items-center gap-1 rounded-md bg-violet-50 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-violet-800">
                <Pencil className="h-3 w-3" aria-hidden />
                Inline
              </span>
            ) : null}
          </div>
          <p className="mt-0.5 line-clamp-2 text-sm leading-relaxed text-neutral-500">
            {item.description}
          </p>
        </div>
        {hasPrice || item.catalogHref ? (
          <div className="mt-auto flex items-center justify-between gap-3 pt-2">
            <PriceTag item={item} />
            {item.catalogHref ? (
              <Link
                href={item.catalogHref}
                className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-emerald-200 bg-emerald-50 px-2.5 py-1.5 text-xs font-semibold text-emerald-900 transition hover:border-emerald-300 hover:bg-emerald-100"
                title="প্ল্যান ও মূল্য সম্পাদনা"
              >
                <SlidersHorizontal className="h-3.5 w-3.5" />
                প্ল্যান ও মূল্য
              </Link>
            ) : null}
          </div>
        ) : null}
      </div>
    </article>
  );
}

export function TemplateCatalog({
  items,
  showInlineEditorFlags = false,
}: {
  items: CatalogItem[];
  /** Super-admin catalog: show which themes support full inline preview editing. */
  showInlineEditorFlags?: boolean;
}) {
  const [plan, setPlan] = useState<PlanFilter>("all");

  const filtered = useMemo(
    () => (plan === "all" ? items : items.filter((i) => i.plan === plan)),
    [items, plan],
  );

  const inlineCount = useMemo(
    () => items.filter((i) => i.hasFullInlineEditor).length,
    [items],
  );

  return (
    <div className="space-y-8">
      {showInlineEditorFlags ? (
        <div className="mx-auto max-w-2xl rounded-xl border border-violet-200 bg-violet-50/60 px-4 py-3 text-sm text-violet-950">
          <p className="font-semibold">সুপার অ্যাডমিন — ইনলাইন এডিটর স্ট্যাটাস</p>
          <p className="mt-1 text-violet-900/90">
            <span className="inline-flex items-center gap-1 font-medium">
              <Pencil className="h-3.5 w-3.5" aria-hidden />
              ইনলাইন এডিটর
            </span>{" "}
            ব্যাজ = প্রিভিউতে টেক্সট/ছবি ক্লিক করে এডিট ({inlineCount}/{items.length})।{" "}
            <span className="font-medium">প্রিভিউ মাত্র</span> = শুধু দেখা যায়, পূর্ণ সেকশন এডিট
            নেই।
          </p>
        </div>
      ) : null}
      <div className="flex flex-wrap items-center justify-center gap-2">
        {PLAN_CHIPS.map((chip) => (
          <button
            key={chip.id}
            type="button"
            onClick={() => setPlan(chip.id)}
            className={
              plan === chip.id
                ? "rounded-full border border-emerald-700 bg-emerald-700 px-4 py-1.5 text-sm font-semibold text-white"
                : "rounded-full border border-neutral-300 bg-white px-4 py-1.5 text-sm font-medium text-neutral-700 transition hover:border-neutral-400"
            }
          >
            {chip.label}
          </button>
        ))}
      </div>

      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {filtered.map((item) => (
          <Card key={item.id} item={item} showInlineFlags={showInlineEditorFlags} />
        ))}
      </div>

      {filtered.length === 0 && (
        <p className="rounded-xl border border-dashed border-neutral-300 px-4 py-12 text-center text-sm text-neutral-500">
          এই প্ল্যানে কোনো টেমপ্লেট নেই।
        </p>
      )}
    </div>
  );
}
