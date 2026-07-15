"use client";

import { memo, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { Pencil, SlidersHorizontal } from "lucide-react";

import type { LandingTemplateProductPlan } from "@/lib/landing-templates/types";
import { formatBdtPrice } from "@/lib/template-pricing";
import type { ThemeBillingCopy } from "@/lib/template-billing-copy";
import { DEFAULT_THEME_BILLING_COPY } from "@/lib/template-billing-copy";

/** Desktop width the template is rendered at inside the preview before scaling down. */
const DESIGN_WIDTH = 1280;
/** Preview viewport aspect ratio (height / width). */
const ASPECT = 0.66;

const HOVER_MS = "duration-[180ms]";

export type CatalogStatusBadge = "best_seller" | "popular" | "new";

export type CatalogItem = {
  id: string;
  name: string;
  description: string;
  /** Filter + footer tier badge. `null` = tier badge hidden. */
  plan: LandingTemplateProductPlan | null;
  /** Built-in default before super-admin overrides. */
  defaultPlan: LandingTemplateProductPlan;
  previewHref: string;
  /** Super-admin deep link to catalog plan & price settings for this template. */
  catalogHref?: string;
  price: number | null;
  compareAtPrice: number | null;
  /** Optional thumbnail status badge (top-left). */
  statusBadge?: CatalogStatusBadge;
  /** Optional social proof line, e.g. "Used by 32 sellers". Omit when unknown. */
  socialProof?: string;
  /** Super-admin only: full click-to-edit sections on `/templates/[id]/preview`. */
  hasFullInlineEditor?: boolean;
  /** Owned theme subscription has lapsed (Your Themes). */
  expired?: boolean;
  /** Platform admin deactivated this purchase. */
  inactive?: boolean;
  /** Plan tier the tenant unlocked at purchase (for renew pricing). */
  entitlementPlan?: LandingTemplateProductPlan | null;
};

export type CatalogBillingCopy = Pick<
  ThemeBillingCopy,
  "expiredBadgeLabel" | "inactiveBadgeLabel" | "renewModalCta"
>;

const TIER_LABEL: Record<LandingTemplateProductPlan, string> = {
  regular: "রেগুলার",
  standard: "স্ট্যান্ডার্ড",
  premium: "প্রিমিয়াম",
};

const STATUS_BADGE: Record<
  CatalogStatusBadge,
  { label: string; className: string }
> = {
  best_seller: {
    label: "🔥 Best Seller",
    className:
      "bg-amber-50/95 text-amber-900 ring-amber-100/90",
  },
  popular: {
    label: "⭐ Popular",
    className:
      "bg-violet-50/95 text-violet-900 ring-violet-100/90",
  },
  new: {
    label: "🆕 New",
    className:
      "bg-emerald-50/95 text-emerald-900 ring-emerald-100/90",
  },
};

const TIER_BADGE_CLASS: Record<LandingTemplateProductPlan, string> = {
  regular: "bg-neutral-50 text-neutral-500 ring-neutral-200/70",
  standard: "bg-neutral-50 text-neutral-600 ring-neutral-200/70",
  premium: "bg-emerald-50/80 text-emerald-700 ring-emerald-100/80",
};

type PlanFilter = "all" | LandingTemplateProductPlan;

const PLAN_CHIPS: readonly { id: PlanFilter; label: string }[] = [
  { id: "all", label: "সব" },
  { id: "regular", label: "রেগুলার" },
  { id: "standard", label: "স্ট্যান্ডার্ড" },
  { id: "premium", label: "প্রিমিয়াম" },
];

const PreviewFrame = memo(function PreviewFrame({ item }: { item: CatalogItem }) {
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
      className="relative w-full overflow-hidden bg-neutral-100 ring-1 ring-inset ring-neutral-200/60"
      style={{ aspectRatio: `1 / ${ASPECT}` }}
    >
      <div
        className={`absolute inset-0 bg-gradient-to-br from-neutral-100 to-neutral-200/80 transition-opacity ease-out ${HOVER_MS} ${
          loaded ? "pointer-events-none opacity-0" : "opacity-100"
        }`}
        aria-hidden
      />
      {inView ? (
        <iframe
          src={item.previewHref}
          title={item.name}
          loading="lazy"
          tabIndex={-1}
          aria-hidden
          onLoad={() => setLoaded(true)}
          className={`pointer-events-none absolute left-0 top-0 origin-top-left border-0 transition-opacity ease-out ${HOVER_MS} ${
            loaded ? "opacity-100" : "opacity-0"
          }`}
          style={{
            width: `${DESIGN_WIDTH}px`,
            height: `${iframeHeight}px`,
            transform: `scale(${scale})`,
          }}
        />
      ) : null}
    </div>
  );
});

function PriceTag({ item }: { item: CatalogItem }) {
  if (item.price == null) return null;
  return (
    <span className="flex items-baseline gap-2">
      <span className="flex items-baseline gap-0.5">
        <span className="text-lg font-bold tracking-tight text-neutral-900">
          {formatBdtPrice(item.price)}
        </span>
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

function TierBadge({ tier }: { tier: LandingTemplateProductPlan }) {
  return (
    <span
      className={`inline-flex shrink-0 items-center rounded px-1.5 py-px text-[10px] font-medium uppercase tracking-wide ring-1 ${TIER_BADGE_CLASS[tier]}`}
    >
      {TIER_LABEL[tier]}
    </span>
  );
}

function StatusBadge({ badge }: { badge: CatalogStatusBadge }) {
  const config = STATUS_BADGE[badge];
  return (
    <span
      className={`absolute left-3 top-3 z-10 rounded-full px-2.5 py-1 text-[11px] font-semibold shadow-sm ring-1 backdrop-blur-sm ${config.className}`}
    >
      {config.label}
    </span>
  );
}

function ExpiredBadge({ label }: { label: string }) {
  return (
    <span className="absolute right-3 top-3 z-10 rounded-full bg-red-50/95 px-2.5 py-1 text-[11px] font-semibold text-red-800 shadow-sm ring-1 ring-red-200/90 backdrop-blur-sm">
      {label}
    </span>
  );
}

function InactiveBadge({ label, stacked }: { label: string; stacked?: boolean }) {
  return (
    <span
      className={`absolute right-3 z-10 rounded-full bg-amber-50/95 px-2.5 py-1 text-[11px] font-semibold text-amber-900 shadow-sm ring-1 ring-amber-200/90 backdrop-blur-sm ${
        stacked ? "top-12" : "top-3"
      }`}
    >
      {label}
    </span>
  );
}

const Card = memo(function Card({
  item,
  showInlineFlags,
  billingCopy = DEFAULT_THEME_BILLING_COPY,
  onExpiredClick,
  onInactiveClick,
}: {
  item: CatalogItem;
  showInlineFlags?: boolean;
  billingCopy?: CatalogBillingCopy;
  onExpiredClick?: (item: CatalogItem) => void;
  onInactiveClick?: (item: CatalogItem) => void;
}) {
  const hasPrice = item.price != null;
  const showFooter = hasPrice || item.plan != null || item.catalogHref != null;
  const isExpired = Boolean(item.expired);
  const isInactive = Boolean(item.inactive);
  const isBlocked = isExpired || isInactive;

  function handleCardAction() {
    if (isExpired) {
      onExpiredClick?.(item);
      return;
    }
    if (isInactive) {
      onInactiveClick?.(item);
    }
  }

  const thumbnail = (
    <>
      <PreviewFrame item={item} />
      {item.statusBadge ? <StatusBadge badge={item.statusBadge} /> : null}
      {isExpired ? <ExpiredBadge label={billingCopy.expiredBadgeLabel} /> : null}
      {isInactive ? (
        <InactiveBadge label={billingCopy.inactiveBadgeLabel} stacked={isExpired} />
      ) : null}
      {isExpired ? (
        <div
          className="absolute inset-0 z-20 flex items-center justify-center bg-red-950/25 backdrop-blur-[1px]"
          aria-hidden
        >
          <span className="rounded-full bg-white px-4 py-2 text-sm font-bold text-red-800 shadow-md ring-1 ring-red-100">
            {billingCopy.renewModalCta}
          </span>
        </div>
      ) : null}
      {showInlineFlags && item.hasFullInlineEditor ? (
        <span
          className="absolute bottom-3 left-3 z-10 inline-flex items-center gap-1 rounded-full bg-violet-600/95 px-2.5 py-1 text-[11px] font-semibold text-white shadow-sm backdrop-blur-sm"
          title="পূর্ণ ইনলাইন এডিটর — প্রিভিউতে টেক্সট ও ছবি ক্লিক করে এডিট করা যায়"
        >
          <Pencil className="h-3 w-3" aria-hidden />
          ইনলাইন এডিটর
        </span>
      ) : showInlineFlags ? (
        <span
          className="absolute bottom-3 left-3 z-10 rounded-full bg-neutral-800/85 px-2.5 py-1 text-[11px] font-medium text-white/90 shadow-sm backdrop-blur-sm"
          title="শুধু প্রিভিউ — পূর্ণ ইনলাইন সেকশন এডিট এখনো নেই"
        >
          প্রিভিউ মাত্র
        </span>
      ) : null}
    </>
  );

  return (
    <article
      role={isBlocked ? "button" : undefined}
      tabIndex={isBlocked ? 0 : undefined}
      onClick={isBlocked ? handleCardAction : undefined}
      onKeyDown={
        isBlocked
          ? (e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                handleCardAction();
              }
            }
          : undefined
      }
      className={`flex flex-col overflow-hidden rounded-2xl border bg-white shadow-sm transition-[border-color,box-shadow,transform] ease-out ${HOVER_MS} ${
        isBlocked
          ? `cursor-pointer opacity-95 hover:shadow-[0_6px_20px_-8px_rgba(0,0,0,0.1)] ${
              isExpired
                ? "border-red-200/80 hover:border-red-300"
                : "border-amber-200/80 hover:border-amber-300"
            }`
          : "cursor-pointer border-neutral-200/80 hover:-translate-y-0.5 hover:border-[#059669] hover:shadow-[0_6px_20px_-8px_rgba(0,0,0,0.12),0_2px_8px_-4px_rgba(5,150,105,0.08)]"
      }`}
    >
      {isBlocked ? (
        <div className="relative block w-full text-left">{thumbnail}</div>
      ) : (
        <a href={item.previewHref} className="relative block">
          {thumbnail}
        </a>
      )}

      <div className="flex flex-1 flex-col gap-2 border-t border-neutral-100 px-5 py-4">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <p className="min-w-0 truncate text-base font-semibold tracking-tight text-neutral-900">
              {item.name}
            </p>
            {showInlineFlags && item.hasFullInlineEditor ? (
              <span className="inline-flex shrink-0 items-center gap-1 rounded-md bg-violet-50 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-violet-800 ring-1 ring-violet-100">
                <Pencil className="h-3 w-3" aria-hidden />
                Inline
              </span>
            ) : null}
          </div>
          <p className="mt-1 line-clamp-2 text-sm leading-relaxed text-neutral-500">
            {item.description}
          </p>
          {item.socialProof ? (
            <p className="mt-1.5 text-[11px] leading-snug text-neutral-400">
              {item.socialProof}
            </p>
          ) : null}
        </div>

        {showFooter ? (
          <div className="mt-auto flex items-center justify-between gap-3 pt-3">
            <div className="flex min-w-0 flex-wrap items-center gap-2">
              <PriceTag item={item} />
              {item.plan != null ? <TierBadge tier={item.plan} /> : null}
            </div>
            <div className="flex shrink-0 items-center gap-2">
              {isExpired ? (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onExpiredClick?.(item);
                  }}
                  className="inline-flex items-center rounded-lg bg-gradient-to-r from-emerald-600 to-teal-600 px-3 py-1.5 text-xs font-bold text-white shadow-sm transition hover:brightness-105"
                >
                  {billingCopy.renewModalCta}
                </button>
              ) : null}
              {item.catalogHref ? (
                <Link
                  href={item.catalogHref}
                  onClick={(e) => e.stopPropagation()}
                  className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-emerald-200/80 bg-emerald-50 px-2.5 py-1.5 text-xs font-semibold text-emerald-900 transition-[background-color,border-color] duration-200 ease-out hover:border-emerald-300 hover:bg-emerald-100"
                  title="প্ল্যান ও মূল্য সম্পাদনা"
                >
                  <SlidersHorizontal className="h-3.5 w-3.5" />
                  প্ল্যান ও মূল্য
                </Link>
              ) : null}
            </div>
          </div>
        ) : isExpired ? (
          <div className="mt-auto pt-3">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onExpiredClick?.(item);
              }}
              className="inline-flex w-full items-center justify-center rounded-lg bg-gradient-to-r from-emerald-600 to-teal-600 px-3 py-2.5 text-sm font-bold text-white shadow-sm transition hover:brightness-105"
            >
              {billingCopy.renewModalCta}
            </button>
          </div>
        ) : null}
      </div>
    </article>
  );
});

export function TemplateCatalog({
  items,
  showInlineEditorFlags = false,
  billingCopy,
  onExpiredClick,
  onInactiveClick,
}: {
  items: CatalogItem[];
  /** Super-admin catalog: show which themes support full inline preview editing. */
  showInlineEditorFlags?: boolean;
  billingCopy?: CatalogBillingCopy;
  /** Your Themes: open renew flow when an expired card is clicked. */
  onExpiredClick?: (item: CatalogItem) => void;
  /** Your Themes: notify when an inactive card is clicked. */
  onInactiveClick?: (item: CatalogItem) => void;
}) {
  const copy = billingCopy ?? DEFAULT_THEME_BILLING_COPY;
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
    <div className="space-y-10">
      {showInlineEditorFlags ? (
        <div className="mx-auto max-w-2xl rounded-xl border border-violet-200/80 bg-violet-50/50 px-4 py-3.5 text-sm text-violet-950">
          <p className="font-semibold">সুপার অ্যাডমিন — ইনলাইন এডিটর স্ট্যাটাস</p>
          <p className="mt-1 leading-relaxed text-violet-900/90">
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
        {PLAN_CHIPS.map((chip) => {
          const isActive = plan === chip.id;
          return (
            <button
              key={chip.id}
              type="button"
              onClick={() => setPlan(chip.id)}
              className={`rounded-full border px-4 py-1.5 text-sm font-medium transition-[color,background-color,border-color,box-shadow] ease-out ${HOVER_MS} ${
                isActive
                  ? "border-[#047857] bg-[#059669] font-semibold text-white shadow-[0_2px_12px_-2px_rgba(5,150,105,0.5)] ring-1 ring-[#047857]/20"
                  : "border-neutral-200 bg-white text-neutral-600 hover:border-neutral-300 hover:text-neutral-900"
              }`}
            >
              {chip.label}
            </button>
          );
        })}
      </div>

      <div className="grid gap-5 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3">
        {filtered.map((item) => (
          <Card
            key={item.id}
            item={item}
            showInlineFlags={showInlineEditorFlags}
            billingCopy={copy}
            onExpiredClick={onExpiredClick}
            onInactiveClick={onInactiveClick}
          />
        ))}
      </div>

      {filtered.length === 0 && (
        <p className="rounded-2xl border border-dashed border-neutral-300/80 bg-white/60 px-4 py-14 text-center text-sm text-neutral-500">
          এই প্ল্যানে কোনো টেমপ্লেট নেই।
        </p>
      )}
    </div>
  );
}
