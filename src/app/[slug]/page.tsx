import type { Metadata } from "next";
import { headers } from "next/headers";
import { notFound } from "next/navigation";
import {
  landingMetadataFromPage,
  loadPublishedLandingViewModel,
  PublishedLandingPageView,
} from "@/lib/published-landing-load";
import { findTenantIdByCustomDomainHost } from "@/lib/tenant";

export const dynamic = "force-dynamic";

/** Same pattern as landing page slugs in admin (`/api/landing-pages`). */
const LANDING_SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

type Props = {
  params: Promise<{ slug: string }>;
};

function hostFromHeaders(): string | null {
  try {
    const h = headers();
    return (h.get("x-forwarded-host") ?? h.get("host") ?? "").toLowerCase() || null;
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
  const model = await loadPublishedLandingViewModel(slug, tenantId);
  if (!model) {
    return { title: "Page not found | Maslama" };
  }
  return landingMetadataFromPage(model.page);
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
  const model = await loadPublishedLandingViewModel(slug, tenantId);
  if (!model) {
    notFound();
  }

  return (
    <PublishedLandingPageView
      model={model}
      landingPageId={model.page.id}
      fromShowcase={false}
    />
  );
}
