import type { Metadata } from "next";
import { headers } from "next/headers";
import { notFound } from "next/navigation";
import {
  landingMetadataFromPage,
  loadPublishedLandingViewModel,
  publishedThemeBlockedMetadata,
  PublishedLandingPageView,
  PublishedThemeUnavailablePage,
} from "@/lib/published-landing-load";
import { findTenantIdByCustomDomainHost, getRequestHostFromHeaders } from "@/lib/tenant";

export const dynamic = "force-dynamic";

/** Same pattern as landing page slugs in admin (`/api/landing-pages`). */
const LANDING_SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

type Props = {
  params: Promise<{ slug: string }>;
};

function hostFromHeaders(): string | null {
  try {
    return getRequestHostFromHeaders(headers());
  } catch {
    return null;
  }
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  if (!LANDING_SLUG_RE.test(slug)) {
    return { title: "Page not found | Maslama" };
  }
  const tenantId = await findTenantIdByCustomDomainHost(hostFromHeaders());
  if (!tenantId) {
    return { title: "Page not found | Maslama" };
  }
  const result = await loadPublishedLandingViewModel(slug, tenantId);
  if (!result) {
    return { title: "Page not found | Maslama" };
  }
  if (result.status === "blocked") {
    return publishedThemeBlockedMetadata(result.reason);
  }
  return landingMetadataFromPage(result.model.page);
}

/**
 * Short public URL on a tenant’s own hostname only, e.g. `https://maslama.com/shutki`.
 * Platform hostnames without a matching `Tenant.customDomain` return 404 here — use `/landing/{slug}` instead.
 */
export default async function CustomDomainRootLandingPage({ params }: Props) {
  const { slug } = await params;
  if (!LANDING_SLUG_RE.test(slug)) {
    notFound();
  }
  const tenantId = await findTenantIdByCustomDomainHost(hostFromHeaders());
  if (!tenantId) {
    notFound();
  }
  const result = await loadPublishedLandingViewModel(slug, tenantId);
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
      fromShowcase={false}
    />
  );
}
