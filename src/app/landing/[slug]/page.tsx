import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getOrCreateSiteSettings } from "@/lib/settings";
import { serializeProduct, serializeSettings } from "@/lib/serialize";
import {
  parseBlocks,
  parseTheme,
  parseSeo,
  parseTracking,
  parseAnnouncementBar,
} from "@/lib/landing-blocks";
import { resolveTenantId } from "@/lib/tenant";
import { LandingPageView } from "@/components/landing-builder/LandingPageView";
import { LandingTrackingScripts } from "@/components/landing-builder/LandingTrackingScripts";
import { BackToSniporderBanner } from "@/components/showcase/BackToSniporderBanner";

export const dynamic = "force-dynamic";

type Props = {
  params: Promise<{ slug: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export async function generateMetadata({ params, searchParams }: Props): Promise<Metadata> {
  const { slug } = await params;
  const sp = await searchParams;
  const tenantId = await resolveTenantId(undefined, sp.tenant);
  const page = await prisma.landingPage.findFirst({
    where: { slug, tenantId, isPublished: true },
    include: { product: true },
  });
  if (!page) {
    return { title: "Page not found | Maslama" };
  }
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

export default async function LandingSlugPage({ params, searchParams }: Props) {
  const { slug } = await params;
  const sp = await searchParams;
  const fromShowcase = sp.from === "sniporder";
  const tenantId = await resolveTenantId(undefined, sp.tenant);

  const page = await prisma.landingPage.findFirst({
    where: { slug, tenantId, isPublished: true },
    include: { product: true },
  });

  if (!page || !page.product.isActive) {
    notFound();
  }

  const [settingsRow] = await Promise.all([getOrCreateSiteSettings()]);

  const productJson = serializeProduct(page.product);
  const settings = serializeSettings(settingsRow);
  const blocks = parseBlocks(page.blocks);
  const theme = parseTheme(page.theme);
  const tracking = parseTracking(page.tracking);
  const announcementBar = parseAnnouncementBar(page.announcementBar);

  return (
    <>
      <LandingTrackingScripts tracking={tracking} />
      {fromShowcase ? <BackToSniporderBanner /> : null}
      <LandingPageView
        blocks={blocks}
        product={productJson}
        settings={settings}
        landingPageId={page.id}
        theme={theme}
        announcementBar={announcementBar}
        templateId={page.templateId}
        locale={page.locale === "bn" ? "bn" : "en"}
        funnelConfig={page.funnelConfig}
      />
    </>
  );
}
