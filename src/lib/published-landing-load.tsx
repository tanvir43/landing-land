import { prisma } from "@/lib/prisma";
import { whereTenant } from "@/lib/tenant-scope";
import { getOrCreateSiteSettings } from "@/lib/settings";
import { serializeProduct, serializeSettings } from "@/lib/serialize";
import {
  parseAnnouncementBar,
  parseBlocks,
  parseSeo,
  parseTheme,
  parseTracking,
} from "@/lib/landing-blocks";
import { parseTenantTrackingSettings } from "@/lib/tenant-tracking-settings";
import { resolveLandingMetaPixel } from "@/lib/meta-pixel/resolve-meta-pixel";
import { resolveLandingGA4 } from "@/lib/ga4/resolve-landing-ga4";
import {
  parseTenantBranding,
  resolveTenantLandingLogoSlots,
} from "@/lib/tenant-branding";
import { LandingPageView } from "@/components/landing-builder/LandingPageView";
import { LandingTrackingScripts } from "@/components/landing-builder/LandingTrackingScripts";
import { BackToSniporderBanner } from "@/components/showcase/BackToSniporderBanner";
import type { Metadata } from "next";

export async function loadPublishedLandingViewModel(slug: string, tenantId: string | null) {
  if (!tenantId) return null;

  const page = await prisma.landingPage.findFirst({
    where: { slug, isPublished: true, ...whereTenant(tenantId) },
    include: { product: true },
  });
  if (!page || !page.product.isActive) return null;

  const tenantKey = page.tenantId ?? page.product.tenantId;
  const [settingsRow, tenantRow] = await Promise.all([
    getOrCreateSiteSettings(),
    tenantKey
      ? prisma.tenant.findUnique({
          where: { id: tenantKey },
          select: { trackingSettings: true, branding: true, name: true },
        })
      : Promise.resolve(null),
  ]);

  const productJson = serializeProduct(page.product);
  const settings = serializeSettings(settingsRow);
  const blocks = parseBlocks(page.blocks);
  const theme = parseTheme(page.theme);
  const tracking = parseTracking(page.tracking);
  const announcementBar = parseAnnouncementBar(page.announcementBar);
  const tenantTracking = parseTenantTrackingSettings(tenantRow?.trackingSettings ?? {});
  const metaPixel = resolveLandingMetaPixel(tenantTracking, tracking);
  const ga4 = resolveLandingGA4(tenantTracking, tracking);
  const tenantBranding = parseTenantBranding(tenantRow?.branding);
  const tenantLandingLogo = resolveTenantLandingLogoSlots(
    tenantBranding,
    page.templateId,
    settings.footerCompanyName || tenantRow?.name || "Store",
  );

  return {
    page,
    productJson,
    settings,
    blocks,
    theme,
    tracking,
    announcementBar,
    metaPixel,
    ga4,
    tenantLandingLogo,
  };
}

export function landingMetadataFromPage(page: {
  title: string;
  seo: unknown;
  product: { description: string };
}): Metadata {
  const seo = parseSeo(page.seo);
  const title = seo.title ?? `${page.title} | Maslama`;
  const description =
    seo.description ??
    (page.product.description.length > 160
      ? `${page.product.description.slice(0, 157)}…`
      : page.product.description);
  return {
    title,
    description,
    openGraph: {
      title,
      description,
      ...(seo.ogImageUrl ? { images: [{ url: seo.ogImageUrl }] } : {}),
    },
  };
}

type ViewModel = NonNullable<Awaited<ReturnType<typeof loadPublishedLandingViewModel>>>;

export function PublishedLandingPageView(props: {
  model: ViewModel;
  landingPageId: string;
  fromShowcase: boolean;
  /**
   * When true the page is being rendered inside a non-interactive showcase
   * preview (e.g. the homepage gallery iframe). All third-party tracking is
   * suppressed: GA4 script tags are not injected and Meta Pixel / GA4 events
   * and CAPI are disabled downstream via the `preview` flag.
   */
  preview?: boolean;
}) {
  const { model, landingPageId, fromShowcase, preview = false } = props;
  return (
    <>
      {preview ? null : <LandingTrackingScripts ga4={model.ga4} />}
      {fromShowcase ? <BackToSniporderBanner /> : null}
      <LandingPageView
        blocks={model.blocks}
        product={model.productJson}
        settings={model.settings}
        landingPageId={landingPageId}
        theme={model.theme}
        announcementBar={model.announcementBar}
        templateId={model.page.templateId}
        locale={model.page.locale === "bn" ? "bn" : "en"}
        funnelConfig={model.page.funnelConfig}
        metaPixel={model.metaPixel}
        ga4={model.ga4}
        tenantLandingLogo={model.tenantLandingLogo}
        preview={preview}
      />
    </>
  );
}
