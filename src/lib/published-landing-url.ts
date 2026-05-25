import { prisma } from "@/lib/prisma";
import { getPrimaryActiveDomain } from "@/server/tenant-domains";
import { getRootDomain } from "@/lib/tenant/host";

/**
 * Public URL for a published landing page (admin "View live", order links).
 * Prefers the tenant's active custom domain, then tenant subdomain, then
 * `/landing/{slug}?tenant=` for platform hosts like shops.sniporder.com.
 */
export async function buildPublishedLandingLiveUrl(
  tenantId: string,
  slug: string,
): Promise<string> {
  const encodedSlug = encodeURIComponent(slug);

  const [primaryDomain, tenant] = await Promise.all([
    getPrimaryActiveDomain(tenantId),
    prisma.tenant.findUnique({
      where: { id: tenantId },
      select: { slug: true, customDomain: true },
    }),
  ]);

  const hostname = primaryDomain?.hostname ?? tenant?.customDomain?.trim().toLowerCase();
  if (hostname) {
    return `https://${hostname}/landing/${encodedSlug}`;
  }

  const rootDomain = getRootDomain();
  if (rootDomain && tenant?.slug) {
    return `https://${tenant.slug}.${rootDomain}/landing/${encodedSlug}`;
  }

  if (tenant?.slug) {
    return `/landing/${encodedSlug}?tenant=${encodeURIComponent(tenant.slug)}`;
  }

  return `/landing/${encodedSlug}`;
}
