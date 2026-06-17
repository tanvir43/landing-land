"use client";

import Image from "next/image";
import {
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
  type KeyboardEvent,
  type MouseEvent,
} from "react";
import type { LandingProduct } from "@/components/landing/types";
import type { LandingThemeLocale } from "@/lib/landing-blocks";
import { trackAddToCart } from "@/lib/tracking";
import {
  DEFAULT_UPSELL_MAX_QTY,
  findUpsellSelection,
  formatUpsellPrice,
  isUpsellSelected,
  type UpsellOffer,
  type UpsellSelection,
  upsellBenefitCopy,
  upsellOfferLabel,
  upsellSavingsBadgeText,
} from "@/lib/upsell-pricing";

export type { UpsellOffer, UpsellSelection };

export type UpsellPanelProps = {
  mainProductId: string;
  locale?: LandingThemeLocale;
  value: UpsellSelection[];
  onChange: (next: UpsellSelection[]) => void;
  /** When set, skips the client fetch (e.g. server-hydrated offers in a later step). */
  initialOffers?: UpsellOffer[];
  maxQuantityPerOffer?: number;
  className?: string;
};

function offerToLandingProduct(offer: UpsellOffer): LandingProduct {
  const hasDiscount = offer.offerPrice < offer.originalPrice;
  return {
    id: offer.product.id,
    name: offer.product.name,
    nameEn: offer.product.nameEn,
    description: "",
    images: offer.product.images,
    price: offer.originalPrice,
    discountPrice: hasDiscount ? offer.offerPrice : null,
    variants: [],
    category: "",
    displayOrder: 0,
  };
}

function trackUpsellAdd(offer: UpsellOffer, quantity: number): void {
  trackAddToCart({
    productId: offer.product.id,
    variantLabel: null,
    quantity,
    product: offerToLandingProduct(offer),
  });
}

type UpsellCardProps = {
  offer: UpsellOffer;
  locale: LandingThemeLocale;
  selected: boolean;
  quantity: number;
  maxQuantity: number;
  onToggle: () => void;
  onQuantityChange: (quantity: number) => void;
  compact?: boolean;
};

function UpsellCard({
  offer,
  locale,
  selected,
  quantity,
  maxQuantity,
  onToggle,
  onQuantityChange,
  compact = false,
}: UpsellCardProps) {
  const title = upsellOfferLabel(offer, locale);
  const benefit = upsellBenefitCopy(offer, locale);
  const savingsBadge = upsellSavingsBadgeText(offer, locale);
  const thumb = offer.product.images[0] ?? null;
  const checkboxId = useId();

  const stopStepper = (e: MouseEvent | KeyboardEvent) => {
    e.stopPropagation();
  };

  const decQty = (e: MouseEvent) => {
    stopStepper(e);
    onQuantityChange(Math.max(1, quantity - 1));
  };

  const incQty = (e: MouseEvent) => {
    stopStepper(e);
    onQuantityChange(Math.min(maxQuantity, quantity + 1));
  };

  const onCardKeyDown = (e: KeyboardEvent) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      onToggle();
    }
  };

  return (
    <li
      className={
        compact
          ? "w-[min(18rem,84vw)] shrink-0 snap-center"
          : "min-w-0"
      }
    >
      <div
        role="button"
        tabIndex={0}
        onClick={onToggle}
        onKeyDown={onCardKeyDown}
        aria-pressed={selected}
        className={`flex h-full cursor-pointer flex-col rounded-[var(--lp-radius-md)] border p-3 text-left transition sm:p-4 ${
          selected
            ? "border-[var(--lp-primary)] bg-[var(--lp-surface)] ring-1 ring-[var(--lp-primary)]"
            : "border-[var(--lp-border)] bg-[var(--lp-surface)] hover:border-[var(--lp-primary)]/40"
        }`}
      >
        <div className="flex gap-3">
          <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-[var(--lp-radius-sm)] bg-[var(--lp-muted)]/10">
            {thumb ? (
              <Image
                src={thumb}
                alt=""
                fill
                className="object-cover"
                sizes="64px"
              />
            ) : (
              <div
                className="flex h-full w-full items-center justify-center text-[10px] text-[var(--lp-muted)]"
                aria-hidden
              >
                —
              </div>
            )}
          </div>

          <div className="min-w-0 flex-1">
            <div className="flex items-start gap-2">
              <p className="min-w-0 flex-1 text-sm font-semibold leading-snug text-[var(--lp-text)] sm:text-base">
                {title}
              </p>
              <input
                id={checkboxId}
                type="checkbox"
                checked={selected}
                onChange={onToggle}
                onClick={stopStepper}
                className="mt-0.5 h-4 w-4 shrink-0 accent-[var(--lp-primary)]"
                aria-label={
                  locale === "bn" ? `${title} যোগ করুন` : `Add ${title}`
                }
              />
            </div>

            {benefit ? (
              <p className="mt-1 text-xs leading-relaxed text-[var(--lp-muted)] sm:text-sm">
                {benefit}
              </p>
            ) : null}

            <div className="mt-2 flex flex-wrap items-center gap-2">
              <span className="text-sm font-bold tabular-nums text-[var(--lp-text)] sm:text-base">
                {formatUpsellPrice(offer.offerPrice)}
              </span>
              {offer.originalPrice > offer.offerPrice ? (
                <span className="text-xs tabular-nums text-[var(--lp-muted)] line-through sm:text-sm">
                  {formatUpsellPrice(offer.originalPrice)}
                </span>
              ) : null}
              {savingsBadge ? (
                <span className="rounded-full bg-[var(--lp-primary)]/10 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-[var(--lp-primary)] sm:text-xs">
                  {savingsBadge}
                </span>
              ) : null}
            </div>
          </div>
        </div>

        {selected ? (
          <div
            className="mt-3 flex items-center justify-between gap-2 border-t border-[var(--lp-border)] pt-3"
            onClick={stopStepper}
            onKeyDown={stopStepper}
          >
            <span className="text-xs font-medium text-[var(--lp-muted)] sm:text-sm">
              {locale === "bn" ? "পরিমাণ" : "Quantity"}
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                className="flex h-8 w-8 items-center justify-center rounded-[var(--lp-radius-sm)] border border-[var(--lp-border)] text-base font-medium text-[var(--lp-text)] transition hover:bg-[var(--lp-muted)]/10 disabled:opacity-40"
                onClick={decQty}
                disabled={quantity <= 1}
                aria-label={locale === "bn" ? "পরিমাণ কমান" : "Decrease quantity"}
              >
                −
              </button>
              <span
                className="min-w-[1.5rem] text-center text-sm font-semibold tabular-nums text-[var(--lp-text)]"
                aria-live="polite"
              >
                {quantity}
              </span>
              <button
                type="button"
                className="flex h-8 w-8 items-center justify-center rounded-[var(--lp-radius-sm)] border border-[var(--lp-border)] text-base font-medium text-[var(--lp-text)] transition hover:bg-[var(--lp-muted)]/10 disabled:opacity-40"
                onClick={incQty}
                disabled={quantity >= maxQuantity}
                aria-label={locale === "bn" ? "পরিমাণ বাড়ান" : "Increase quantity"}
              >
                +
              </button>
            </div>
          </div>
        ) : null}
      </div>
    </li>
  );
}

/**
 * Checkout upsell rail: fetches public offers, checkbox + qty per card,
 * mobile scroll-snap carousel, desktop grid/list.
 */
export function UpsellPanel({
  mainProductId,
  locale = "bn",
  value,
  onChange,
  initialOffers,
  maxQuantityPerOffer = DEFAULT_UPSELL_MAX_QTY,
  className = "",
}: UpsellPanelProps) {
  const [offers, setOffers] = useState<UpsellOffer[]>(initialOffers ?? []);
  const [loading, setLoading] = useState(initialOffers === undefined);
  const defaultsAppliedRef = useRef(false);

  useEffect(() => {
    if (initialOffers !== undefined) {
      setOffers(initialOffers);
      setLoading(false);
      return;
    }

    let cancelled = false;
    setLoading(true);

    void (async () => {
      try {
        const res = await fetch(`/api/public/upsells/${encodeURIComponent(mainProductId)}`, {
          cache: "no-store",
        });
        if (!res.ok) {
          if (!cancelled) setOffers([]);
          return;
        }
        const data = (await res.json()) as UpsellOffer[];
        if (!cancelled) {
          setOffers(Array.isArray(data) ? data : []);
        }
      } catch {
        if (!cancelled) setOffers([]);
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [mainProductId, initialOffers]);

  const applySelection = useCallback(
    (next: UpsellSelection[], trackOffer?: UpsellOffer) => {
      onChange(next);
      if (trackOffer) {
        const line = findUpsellSelection(next, trackOffer.id);
        if (line) trackUpsellAdd(trackOffer, line.quantity);
      }
    },
    [onChange],
  );

  useEffect(() => {
    if (loading || offers.length === 0 || defaultsAppliedRef.current) return;
    if (value.length > 0) {
      defaultsAppliedRef.current = true;
      return;
    }

    const defaultOffer = offers.find((o) => o.defaultSelected);
    defaultsAppliedRef.current = true;
    if (!defaultOffer) return;

    applySelection(
      [
        {
          ruleId: defaultOffer.id,
          productId: defaultOffer.product.id,
          quantity: 1,
        },
      ],
      defaultOffer,
    );
  }, [loading, offers, value.length, applySelection]);

  const toggleOffer = useCallback(
    (offer: UpsellOffer) => {
      const selected = isUpsellSelected(value, offer.id);
      if (selected) {
        onChange(value.filter((s) => s.ruleId !== offer.id));
        return;
      }

      const existing = findUpsellSelection(value, offer.id);
      const next: UpsellSelection[] = [
        ...value,
        {
          ruleId: offer.id,
          productId: offer.product.id,
          quantity: existing?.quantity ?? 1,
        },
      ];
      applySelection(next, offer);
    },
    [value, onChange, applySelection],
  );

  const setOfferQuantity = useCallback(
    (offer: UpsellOffer, quantity: number) => {
      const qty = Math.min(maxQuantityPerOffer, Math.max(1, quantity));
      onChange(
        value.map((s) =>
          s.ruleId === offer.id ? { ...s, quantity: qty } : s,
        ),
      );
    },
    [value, onChange, maxQuantityPerOffer],
  );

  if (loading || offers.length === 0) {
    return null;
  }

  const heading =
    locale === "bn" ? "আরও যোগ করুন" : "Add more to your order";
  const swipeHint =
    locale === "bn"
      ? "সোয়াইপ করে আরও অফার দেখুন →"
      : "Swipe to see more offers →";
  const listLayout = offers.some((o) => o.displayType === "list");

  const cardProps = (offer: UpsellOffer, compact: boolean) => {
    const selected = isUpsellSelected(value, offer.id);
    const line = findUpsellSelection(value, offer.id);
    return {
      offer,
      locale,
      selected,
      quantity: line?.quantity ?? 1,
      maxQuantity: maxQuantityPerOffer,
      compact,
      onToggle: () => toggleOffer(offer),
      onQuantityChange: (qty: number) => setOfferQuantity(offer, qty),
    };
  };

  return (
    <section
      className={`min-w-0 ${className}`}
      aria-label={heading}
      data-maslama-vc="upsell-panel"
    >
      <h3 className="text-base font-semibold text-[var(--lp-text)] sm:text-lg">
        {heading}
      </h3>

      {/* Mobile: horizontal scroll-snap carousel */}
      <div className="mt-4 md:hidden">
        <div className="-mx-4 overflow-x-auto overscroll-x-contain px-4 touch-pan-x [-webkit-overflow-scrolling:touch] [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          <ul
            className="flex snap-x snap-mandatory gap-3 pb-1"
            role="list"
            aria-label={heading}
          >
            {offers.map((offer) => (
              <UpsellCard key={offer.id} {...cardProps(offer, true)} />
            ))}
          </ul>
        </div>
        {offers.length > 1 ? (
          <p className="mt-2 text-center text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--lp-muted)]">
            {swipeHint}
          </p>
        ) : null}
      </div>

      {/* Desktop: grid or vertical list */}
      <ul
        className={`mt-4 hidden min-w-0 md:grid ${
          listLayout ? "grid-cols-1 gap-3" : "grid-cols-2 gap-4"
        }`}
        role="list"
        aria-label={heading}
      >
        {offers.map((offer) => (
          <UpsellCard key={offer.id} {...cardProps(offer, false)} />
        ))}
      </ul>
    </section>
  );
}
