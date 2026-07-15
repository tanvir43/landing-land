import type { Metadata } from "next";
import { notFound } from "next/navigation";
import {
  landingMetadataFromPage,
  loadPublishedLandingViewModel,
  publishedThemeBlockedMetadata,
  PublishedLandingPageView,
  PublishedThemeUnavailablePage,
} from "@/lib/published-landing-load";
import { resolveTenantId } from "@/lib/tenant";

export const dynamic = "force-dynamic";

type Props = {
  params: Promise<{ slug: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export async function generateMetadata({ params, searchParams }: Props): Promise<Metadata> {
  const { slug } = await params;
  const sp = await searchParams;
  const isPreview = sp.preview === "1";
  const tenantId = await resolveTenantId(undefined, sp.tenant);
  const result = await loadPublishedLandingViewModel(slug, tenantId, { preview: isPreview });
  if (!result) {
    return { title: "Page not found | Maslama" };
  }
  if (result.status === "blocked") {
    return publishedThemeBlockedMetadata(result.reason);
  }
  return landingMetadataFromPage(result.model.page);
}

export default async function LandingSlugPage({ params, searchParams }: Props) {
  const { slug } = await params;
  const sp = await searchParams;
  const fromShowcase = sp.from === "sniporder";
  const isPreview = sp.preview === "1";
  const tenantId = await resolveTenantId(undefined, sp.tenant);

  const result = await loadPublishedLandingViewModel(slug, tenantId, { preview: isPreview });
  if (!result) {
    notFound();
  }
  if (result.status === "blocked") {
    return <PublishedThemeUnavailablePage reason={result.reason} />;
  }

  return (
    <PublishedLandingPageView
      model={result.model}
      landingPageId={result.model.page.id}
      fromShowcase={fromShowcase && !isPreview}
      preview={isPreview}
    />
  );
}
