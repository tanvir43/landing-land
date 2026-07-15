import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { sanitizeLandingTrackingJsonForClient } from "@/lib/landing-blocks";
import { getTenantScopeOrRedirect } from "@/lib/admin-scope";
import { tenantMayDelete } from "@/lib/api-helpers";
import { serializeProduct, serializeSettings } from "@/lib/serialize";
import { getOrCreateSiteSettings } from "@/lib/settings";
import { buildPublishedLandingLiveUrl } from "@/lib/published-landing-url";
import { parseTenantTrackingSettings } from "@/lib/tenant-tracking-settings";
import { parseTenantBranding } from "@/lib/tenant-branding";
import {
  isShowcaseGalleryLandingItem,
  parseShowcaseGallery,
} from "@/lib/showcase-gallery";
import { LandingPageEditor } from "@/components/admin/LandingPageEditor";
import { ShowcaseToggleButton } from "@/components/admin/ShowcaseToggleButton";

type Props = { params: Promise<{ id: string }>; searchParams: Promise<Record<string, string | string[] | undefined>> };

export const metadata = {
  title: "Edit landing page | Sniporder Admin",
};

export default async function EditLandingPagePage({ params, searchParams }: Props) {
  const { tenantId, role } = await getTenantScopeOrRedirect();
  const canPurgeTenantImages = tenantMayDelete(role);
  const { id } = await params;
  const sp = await searchParams;
  const fromTemplate = sp.from === "template";

  const page = await prisma.landingPage.findFirst({
    where: { id, tenantId },
  });
  if (!page) notFound();

  const [products, settingsRow, tenantRow] = await Promise.all([
    prisma.product.findMany({
      where: { tenantId },
      orderBy: [{ displayOrder: "asc" }, { createdAt: "desc" }],
    }),
    getOrCreateSiteSettings(),
    prisma.tenant.findUnique({
      where: { id: tenantId },
      select: { slug: true, trackingSettings: true, branding: true },
    }),
  ]);

  const productsJson = products.map(serializeProduct);
  const settings = serializeSettings(settingsRow);
  const tenantTracking = parseTenantTrackingSettings(tenantRow?.trackingSettings ?? {});
  const tenantBranding = parseTenantBranding(tenantRow?.branding);
  const liveUrl = page.isPublished
    ? await buildPublishedLandingLiveUrl(tenantId, page.slug)
    : null;

  const isSuperAdmin = role === "super_admin";
  const tenantSlug = tenantRow?.slug ?? "";
  const inShowcaseGallery =
    isSuperAdmin &&
    parseShowcaseGallery(settingsRow.showcaseGallery).some(
      (item) =>
        isShowcaseGalleryLandingItem(item) &&
        item.tenantSlug === tenantSlug &&
        item.landingSlug === page.slug,
    );

  return (
    <div>
      <div className="mb-2 flex flex-wrap items-center gap-3">
        <h1 className="text-2xl font-bold text-neutral-900">Edit: {page.title}</h1>
        {page.isPublished ? (
          <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-semibold text-emerald-800">
            Published
          </span>
        ) : (
          <span className="rounded-full bg-neutral-100 px-2.5 py-0.5 text-xs font-medium text-neutral-600">
            Draft
          </span>
        )}
        {page.isPublished ? (
          <span className="flex flex-wrap items-center gap-3">
            <Link
              href={`/admin/landing-pages/${page.id}/analytics`}
              className="text-sm font-medium text-emerald-700 hover:underline"
            >
              Analytics
            </Link>
            <Link
              href={liveUrl!}
              target="_blank"
              rel="noopener noreferrer"
              className="text-sm font-medium text-emerald-700 hover:underline"
            >
              View live →
            </Link>
            {isSuperAdmin ? (
              <ShowcaseToggleButton
                tenantSlug={tenantSlug}
                landingSlug={page.slug}
                initialInGallery={inShowcaseGallery}
              />
            ) : null}
          </span>
        ) : isSuperAdmin ? (
          <span className="text-sm text-neutral-500">
            Publish this page to showcase it on the homepage.
          </span>
        ) : null}
      </div>
      <LandingPageEditor
        canPersistGlobalSiteSettings={role === "super_admin"}
        initial={{
          id: page.id,
          slug: page.slug,
          title: page.title,
          productId: page.productId,
          isPublished: page.isPublished,
          theme: page.theme,
          seo: page.seo,
          tracking: sanitizeLandingTrackingJsonForClient(page.tracking),
          announcementBar: page.announcementBar,
          blocks: page.blocks,
          locale: page.locale,
          templateId: page.templateId,
          funnelConfig: page.funnelConfig,
          updatedAt: page.updatedAt.toISOString(),
        }}
        products={productsJson}
        settings={settings}
        uploadScopedTenantId={tenantId}
        canPurgeTenantImages={canPurgeTenantImages}
        tenantTracking={tenantTracking}
        tenantBranding={tenantBranding}
        initialDrawerOpen={fromTemplate}
        initialTab={fromTemplate ? "blocks" : "settings"}
      />
    </div>
  );
}
