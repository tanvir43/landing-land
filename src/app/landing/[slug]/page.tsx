import type { Metadata } from "next";
import { notFound } from "next/navigation";
import {
  landingMetadataFromPage,
  loadPublishedLandingViewModel,
  PublishedLandingPageView,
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
  const tenantId = await resolveTenantId(undefined, sp.tenant);
  const model = await loadPublishedLandingViewModel(slug, tenantId);
  if (!model) {
    return { title: "Page not found | Maslama" };
  }
  return landingMetadataFromPage(model.page);
}

export default async function LandingSlugPage({ params, searchParams }: Props) {
  const { slug } = await params;
  const sp = await searchParams;
  const fromShowcase = sp.from === "sniporder";
  const isPreview = sp.preview === "1";
  const tenantId = await resolveTenantId(undefined, sp.tenant);

  const model = await loadPublishedLandingViewModel(slug, tenantId);
  if (!model) {
    notFound();
  }

  return (
    <PublishedLandingPageView
      model={model}
      landingPageId={model.page.id}
      fromShowcase={fromShowcase && !isPreview}
      preview={isPreview}
    />
  );
}
