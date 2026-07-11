"use client";

import { useEffect, useMemo, useState } from "react";
import type { LandingBlock, AnnouncementBar, LandingTheme } from "@/lib/landing-blocks";
import type { LandingProduct, LandingSettings } from "@/components/landing/types";
import type { CartLine } from "@/components/landing/types";
import { landingThemeStyle } from "@/lib/landing-theme";
import { GenericBlockList, type GenericBlockContext } from "./GenericBlockList";
import { getBespokeRenderer, FULL_BLEED_BESPOKE_TEMPLATE_IDS } from "./templates/registry";
import type { TaalPataliFunnelConfig } from "@/lib/taal-patali-funnel-config";
import type { MaslamasLoittaShopFunnelConfig } from "@/lib/maslamas-loitta-shop-funnel-config";
import { parseTaalPataliFunnelConfig } from "@/lib/taal-patali-funnel-config";
import { parseMaslamasLoittaShopFunnelConfig } from "@/lib/maslamas-loitta-shop-funnel-config";
import type { BlockHighlight } from "./BlockHighlightWrap";
import { EditableText } from "./edit/EditableText";
import { MetaPixelProvider } from "@/lib/meta-pixel/MetaPixelProvider";
import type { ResolvedLandingMetaPixel } from "@/lib/meta-pixel/types";
import type { ResolvedLandingGA4 } from "@/lib/ga4/types";
import { GoogleAnalyticsProvider } from "@/components/tracking/GoogleAnalyticsProvider";
import { LandingFunnelTracking } from "@/components/tracking/LandingFunnelTracking";
import { Phone } from "lucide-react";
import type { ResolvedLandingLogoSlots } from "@/lib/tenant-branding";
import {
  TenantLandingLogo,
  TenantLandingLogoHeaderBar,
} from "@/components/landing-builder/TenantLandingLogo";
import { LandingTopBar } from "./LandingTopBar";

const LP_VIEW_SENT = "__maslama_lp_view_sent" as const;

function getOrCreateAnalyticsSessionId(): string {
  try {
    const key = "maslama_analytics_sid";
    let sid = sessionStorage.getItem(key);
    if (!sid) {
      sid =
        typeof crypto !== "undefined" && "randomUUID" in crypto
          ? crypto.randomUUID()
          : `${Date.now()}-${Math.random().toString(36).slice(2, 12)}`;
      sessionStorage.setItem(key, sid);
    }
    return sid;
  } catch {
    return `${Date.now()}-${Math.random().toString(36).slice(2, 12)}`;
  }
}

export function LandingPageView({
  blocks,
  product,
  settings,
  landingPageId,
  theme,
  announcementBar,
  preview,
  previewViewport,
  templateId,
  locale,
  highlight,
  funnelConfig,
  funnelEditorSection,
  metaPixel,
  ga4,
  tenantLandingLogo,
}: {
  blocks: LandingBlock[];
  product: LandingProduct;
  settings: LandingSettings;
  landingPageId: string;
  theme: LandingTheme;
  announcementBar: AnnouncementBar | null;
  preview?: boolean;
  previewViewport?: "mobile" | "desktop";
  /**
   * Soft reference to the template the page was cloned from. When it
   * matches a key in the bespoke renderer registry the page body is
   * rendered by that bespoke layout; otherwise the generic block loop
   * is used.
   */
  templateId?: string | null;
  /**
   * Current copy locale of the page (`"en"` or `"bn"`). Drives the
   * `lang` attribute on the page shell and selects between
   * `--lp-font-sans-en` / `--lp-font-sans-bn` so Bengali pages render
   * with a Bengali-safe font stack without affecting English pages.
   * Defaults to `"en"` when omitted (e.g. legacy callers).
   */
  locale?: "en" | "bn";
  /**
   * Opt-in focus-linking hookup used by the admin editor. When supplied,
   * each rendered block is wrapped with hover/click affordances that
   * mirror selection to/from the Blocks list. Public landing pages omit
   * this prop so no extra wrappers or listeners are introduced.
   */
  highlight?: BlockHighlight;
  /** Raw JSON from `LandingPage.funnelConfig` (bespoke funnels only). */
  funnelConfig?: unknown;
  /** Admin: highlight matching region in bespoke funnel preview. */
  funnelEditorSection?: string | null;
  /** Resolved Meta Pixel for this page (tenant default + optional page override). */
  metaPixel?: ResolvedLandingMetaPixel;
  /** Resolved GA4 measurement id (tenant default + optional page override). */
  ga4?: ResolvedLandingGA4;
  /** Tenant store logo placement (header/footer) from workspace branding. */
  tenantLandingLogo?: ResolvedLandingLogoSlots | null;
}) {
  const [cartOpen, setCartOpen] = useState(false);
  const [cart, setCart] = useState<CartLine[]>([]);

  useEffect(() => {
    if (preview || typeof window === "undefined") return;
    const w = window as Window & { [LP_VIEW_SENT]?: Set<string> };
    if (!w[LP_VIEW_SENT]) w[LP_VIEW_SENT] = new Set<string>();
    if (w[LP_VIEW_SENT].has(landingPageId)) return;
    w[LP_VIEW_SENT].add(landingPageId);

    const sessionId = getOrCreateAnalyticsSessionId();
    const body = JSON.stringify({ landingPageId, sessionId });
    const url = "/api/public/landing-page-view";

    if (navigator.sendBeacon) {
      const ok = navigator.sendBeacon(
        url,
        new Blob([body], { type: "application/json" }),
      );
      if (ok) return;
    }

    void fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body,
      keepalive: true,
    }).catch(() => {});
  }, [landingPageId, preview]);

  const checkoutAnchorId = useMemo(
    () => blocks.find((b) => b.type === "checkout")?.id ?? null,
    [blocks],
  );

  const pageLocale: "en" | "bn" = locale ?? "en";
  const style = useMemo(() => {
    const base = landingThemeStyle(theme, templateId);
    return {
      ...base,
      fontFamily:
        pageLocale === "bn"
          ? "var(--lp-font-sans-bn)"
          : "var(--lp-font-sans-en)",
    };
  }, [theme, pageLocale, templateId]);

  const isDark = theme.bgStyle === "dark";
  const waDigits = settings.whatsappNumber.replace(/\D/g, "");
  const waHref = `https://wa.me/${waDigits}`;
  const telHref = `tel:${settings.phoneNumber.replace(/\s/g, "")}`;
  const year = new Date().getFullYear();
  const footerCopyLine = settings.footerCopyrightLine?.trim()
    ? settings.footerCopyrightLine.trim()
    : `© ${year} ${settings.footerCompanyName}. All rights reserved.`;
  const showMainStore = Boolean(settings.footerStoreUrl?.trim());
  const showTenantHeaderLogo = Boolean(tenantLandingLogo?.header);
  const showTenantFooterLogo = Boolean(tenantLandingLogo?.footer);

  const BespokeRenderer = getBespokeRenderer(templateId);
  const fullBleedBespoke =
    Boolean(templateId) && FULL_BLEED_BESPOKE_TEMPLATE_IDS.has(String(templateId));

  /** Mobile sticky bottom rails (< md) — extra footer inset so legal/footer isn’t hidden */
  const stickyMobileFooterPad =
    templateId === "minimal-fast-commerce" ||
    templateId === "flash-deal-funnel" ||
    templateId === "structured-trust-commerce" ||
    templateId === "conversion-story-funnel" ||
    templateId === "luxury-brand-commerce" ||
    templateId === "bd-organic-commerce-elite" ||
    templateId === "bd-flash-sale-conversion-pro" ||
    templateId === "bd-trusted-brand-story-commerce" ||
    templateId === "bd-video-sales-funnel-elite";

  const parsedFunnel: TaalPataliFunnelConfig | MaslamasLoittaShopFunnelConfig | null =
    templateId === "bd-taal-patali-funnel"
      ? parseTaalPataliFunnelConfig(funnelConfig)
      : templateId === "bd-maslamas-loitta-shop-funnel"
        ? parseMaslamasLoittaShopFunnelConfig(funnelConfig)
        : null;

  const blockCtx: GenericBlockContext = {
    product,
    settings,
    theme,
    landingPageId,
    checkoutAnchorId,
    preview,
    previewViewport,
    isDark,
    cartOpen,
    setCartOpen,
    cart,
    setCart,
    highlight,
  };

  const inner = (
    <div
      lang={pageLocale}
      className={
        fullBleedBespoke
          ? "min-h-screen w-full min-w-0 overflow-x-hidden break-words bg-transparent text-[var(--lp-text)]"
          : "min-h-screen w-full min-w-0 overflow-x-hidden break-words bg-[var(--lp-bg)] text-[var(--lp-text)]"
      }
      style={style}
    >
      {showTenantHeaderLogo && tenantLandingLogo ? (
        <TenantLandingLogoHeaderBar
          logoUrl={tenantLandingLogo.logoUrl}
          displayName={tenantLandingLogo.displayName}
        />
      ) : null}

      {fullBleedBespoke ? null : (
        <LandingTopBar
          announcementBar={announcementBar}
          settings={settings}
          waHref={waHref}
          telHref={telHref}
          preview={preview}
        />
      )}

      <div
        className={
          fullBleedBespoke
            ? "pt-0"
            : announcementBar?.hidden === true && !preview
              ? "pt-0"
              : announcementBar?.enabled === false && !announcementBar?.text
              ? "pt-0"
              : ""
        }
      >
        {BespokeRenderer ? (
          <BespokeRenderer
            blocks={blocks}
            product={product}
            settings={settings}
            landingPageId={landingPageId}
            theme={theme}
            announcementBar={announcementBar}
            preview={preview}
            previewViewport={previewViewport}
            checkoutAnchorId={checkoutAnchorId}
            isDark={isDark}
            locale={pageLocale}
            cartOpen={cartOpen}
            setCartOpen={setCartOpen}
            cart={cart}
            setCart={setCart}
            highlight={highlight}
            funnelConfig={parsedFunnel}
            funnelEditorSection={funnelEditorSection}
          />
        ) : (
          <GenericBlockList blocks={blocks} ctx={blockCtx} />
        )}
      </div>

      {fullBleedBespoke && showTenantFooterLogo && tenantLandingLogo ? (
        <footer
          className="border-t border-[var(--lp-border)] bg-[var(--lp-surface)] py-8 text-[var(--lp-text)]"
          data-tenant-landing-logo="footer"
        >
          <div className="mx-auto flex min-w-0 max-w-5xl flex-col items-center gap-3 px-4 text-center">
            <TenantLandingLogo
              logoUrl={tenantLandingLogo.logoUrl}
              displayName={tenantLandingLogo.displayName}
              variant="footer"
            />
            <p className="text-xs text-[var(--lp-muted)]">{footerCopyLine}</p>
          </div>
        </footer>
      ) : null}

      {fullBleedBespoke ? null : (
        <footer
          className={
            stickyMobileFooterPad
              ? "border-t border-[var(--lp-border)] bg-[var(--lp-surface)] pt-10 pb-[calc(7rem+env(safe-area-inset-bottom,0px))] text-[var(--lp-text)] md:py-10"
              : "border-t border-[var(--lp-border)] bg-[var(--lp-surface)] py-10 text-[var(--lp-text)]"
          }
          data-tenant-landing-logo={showTenantFooterLogo ? "footer" : undefined}
        >
          <div className="mx-auto flex min-w-0 max-w-5xl flex-col gap-6 px-4 sm:flex-row sm:justify-between">
            <div className="min-w-0">
              {showTenantFooterLogo && tenantLandingLogo ? (
                <TenantLandingLogo
                  logoUrl={tenantLandingLogo.logoUrl}
                  displayName={tenantLandingLogo.displayName}
                  variant="footer"
                  className="mb-3"
                />
              ) : null}
              <EditableText
                as="p"
                blockId="__footer__"
                path="footerCompanyName"
                settingsKey="footerCompanyName"
                value={settings.footerCompanyName}
                placeholder="Company name"
                ariaLabel="Footer company name"
                className="text-lg font-bold text-[var(--lp-text)]"
              />
              <EditableText
                as="p"
                blockId="__footer__"
                path="footerAddress"
                settingsKey="footerAddress"
                value={settings.footerAddress}
                multiline
                placeholder="Address"
                ariaLabel="Footer address"
                className="mt-1 whitespace-pre-line text-sm text-[var(--lp-muted)]"
              />
              {settings.footerNote ? (
                <p className="mt-2 text-sm text-[var(--lp-muted)]">{settings.footerNote}</p>
              ) : null}
            </div>
            <div className="min-w-0 text-sm">
              <EditableText
                as="p"
                blockId="__footer__"
                path="footerContactHeading"
                settingsKey="footerContactHeading"
                value={settings.footerContactHeading}
                placeholder="Contact heading"
                ariaLabel="Footer contact heading"
                className="font-semibold text-[var(--lp-text)]"
              />
              <p className="mt-2">
                <a
                  href={telHref}
                  className="flex min-w-0 items-start gap-2 break-all text-[var(--lp-primary)] hover:underline"
                >
                  <Phone className="mt-0.5 h-4 w-4 shrink-0" />
                  <EditableText
                    as="span"
                    blockId="__footer__"
                    path="phoneNumber"
                    settingsKey="phoneNumber"
                    value={settings.phoneNumber}
                    placeholder="Phone number"
                    ariaLabel="Footer phone number"
                  />
                </a>
              </p>
              <p className="mt-1 break-words">
                <a href={waHref} className="text-[var(--lp-primary)] hover:underline">
                  WhatsApp:{" "}
                  <EditableText
                    as="span"
                    blockId="__footer__"
                    path="whatsappNumber"
                    settingsKey="whatsappNumber"
                    value={settings.whatsappNumber}
                    placeholder="WhatsApp number"
                    ariaLabel="Footer WhatsApp number"
                  />
                </a>
              </p>
              {showMainStore ? (
                <p className="mt-3 text-[var(--lp-muted)]">
                  <EditableText
                    as="span"
                    blockId="__footer__"
                    path="footerStoreLabel"
                    settingsKey="footerStoreLabel"
                    value={settings.footerStoreLabel}
                    placeholder="Store label"
                    ariaLabel="Footer store label"
                  />{" "}
                  <a
                    href={settings.footerStoreUrl.trim()}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[var(--lp-primary)] underline"
                  >
                    <EditableText
                      as="span"
                      blockId="__footer__"
                      path="footerStoreLinkText"
                      settingsKey="footerStoreLinkText"
                      value={settings.footerStoreLinkText}
                      placeholder="Store link text"
                      ariaLabel="Footer store link text"
                    />
                  </a>
                </p>
              ) : null}
            </div>
          </div>
          <EditableText
            as="p"
            blockId="__footer__"
            path="footerCopyrightLine"
            settingsKey="footerCopyrightLine"
            value={footerCopyLine}
            placeholder="© 2025 Company"
            ariaLabel="Footer copyright line"
            className="mt-8 text-center text-xs text-[var(--lp-muted)]"
          />
        </footer>
      )}
    </div>
  );

  const trackingActive = metaPixel?.active === true || ga4?.active === true;

  return (
    <MetaPixelProvider
      active={metaPixel?.active === true}
      pixelId={metaPixel?.pixelId ?? null}
      preview={preview}
      product={product}
      deliveryCharge={settings.deliveryChargeDefault}
    >
      <GoogleAnalyticsProvider
        active={ga4?.active === true}
        measurementId={ga4?.measurementId ?? null}
        preview={preview}
      >
        <LandingFunnelTracking active={trackingActive} preview={preview} product={product} />
        {inner}
      </GoogleAnalyticsProvider>
    </MetaPixelProvider>
  );
}
