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
import {
  getPublishedThemeAccess,
  type PublishedThemeBlockReason,
} from "@/lib/template-entitlements";
import type { Metadata } from "next";

export type PublishedLandingLoadResult =
  | { status: "ok"; model: PublishedLandingPageModel }
  | { status: "blocked"; reason: PublishedThemeBlockReason };

type LoadOptions = {
  /** Showcase / admin iframe previews skip subscription gating. */
  preview?: boolean;
};

type LandingPageWithProduct = NonNullable<
  Awaited<
    ReturnType<
      typeof prisma.landingPage.findFirst<{
        include: { product: true };
      }>
    >
  >
>;

export type PublishedLandingPageModel = {
  page: LandingPageWithProduct;
  productJson: ReturnType<typeof serializeProduct>;
  settings: ReturnType<typeof serializeSettings>;
  blocks: ReturnType<typeof parseBlocks>;
  theme: ReturnType<typeof parseTheme>;
  tracking: ReturnType<typeof parseTracking>;
  announcementBar: ReturnType<typeof parseAnnouncementBar>;
  metaPixel: ReturnType<typeof resolveLandingMetaPixel>;
  ga4: ReturnType<typeof resolveLandingGA4>;
  tenantLandingLogo: ReturnType<typeof resolveTenantLandingLogoSlots>;
};

export async function loadPublishedLandingViewModel(
  slug: string,
  tenantId: string | null,
  options?: LoadOptions,
): Promise<PublishedLandingLoadResult | null> {
  if (!tenantId) return null;

  const page = await prisma.landingPage.findFirst({
    where: { slug, isPublished: true, ...whereTenant(tenantId) },
    include: { product: true },
  });
  if (!page || !page.product.isActive) return null;

  const tenantKey = page.tenantId ?? page.product.tenantId;
  if (!options?.preview && page.templateId && tenantKey) {
    const access = await getPublishedThemeAccess(tenantKey, page.templateId);
    if (!access.allowed) {
      return { status: "blocked", reason: access.reason };
    }
  }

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
    status: "ok",
    model: {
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
    },
  };
}

const BLOCKED_COPY: Record<
  PublishedThemeBlockReason,
  { title: string; body: string; metadataTitle: string }
> = {
  expired: {
    title: "এই পেজের মেয়াদ শেষ",
    body: "থিম সাবস্ক্রিপশন শেষ হওয়ায় লাইভ পেজ বন্ধ আছে। আবার চালু করতে থিম রিনিউ করুন।",
    metadataTitle: "Page expired",
  },
  inactive: {
    title: "এই পেজ সাময়িকভাবে বন্ধ",
    body: "এই থিম প্ল্যাটফর্ম অ্যাডমিন দ্বারা নিষ্ক্রিয় করা হয়েছে। সহায়তার জন্য যোগাযোগ করুন।",
    metadataTitle: "Page unavailable",
  },
  not_licensed: {
    title: "এই পেজ লাইভ নয়",
    body: "এই থিমের জন্য সক্রিয় লাইসেন্স নেই। থিম আনলক বা রিনিউ করার পর পেজ আবার চালু হবে।",
    metadataTitle: "Page unavailable",
  },
};

export function publishedThemeBlockedMetadata(reason: PublishedThemeBlockReason): Metadata {
  return { title: `${BLOCKED_COPY[reason].metadataTitle} | Maslama` };
}

export function PublishedThemeUnavailablePage({
  reason,
}: {
  reason: PublishedThemeBlockReason;
}) {
  const copy = BLOCKED_COPY[reason];
  return (
    <div className="flex min-h-screen items-center justify-center bg-neutral-50 px-4 py-12">
      <div className="w-full max-w-md rounded-2xl border border-neutral-200 bg-white p-8 text-center shadow-sm">
        <p className="text-xs font-semibold uppercase tracking-widest text-amber-700">
          Unavailable
        </p>
        <h1 className="mt-2 text-xl font-bold text-neutral-900">{copy.title}</h1>
        <p className="mt-3 text-sm leading-relaxed text-neutral-600">{copy.body}</p>
      </div>
    </div>
  );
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

export function PublishedLandingPageView(props: {
  model: PublishedLandingPageModel;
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
