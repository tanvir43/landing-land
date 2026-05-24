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
          select: { trackingSettings: true },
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

  return {
    page,
    productJson,
    settings,
    blocks,
    theme,
    tracking,
    announcementBar,
    metaPixel,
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
}) {
  const { model, landingPageId, fromShowcase } = props;
  return (
    <>
      <LandingTrackingScripts tracking={model.tracking} />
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
      />
    </>
  );
}
