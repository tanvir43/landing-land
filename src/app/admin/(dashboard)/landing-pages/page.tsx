import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { getTenantScopeOrRedirect } from "@/lib/admin-scope";
import { buildPublishedLandingLiveUrl } from "@/lib/published-landing-url";
import { getOrCreateSiteSettings } from "@/lib/settings";
import {
  isShowcaseGalleryLandingItem,
  parseShowcaseGallery,
} from "@/lib/showcase-gallery";
import { ShowcaseToggleButton } from "@/components/admin/ShowcaseToggleButton";

export const metadata = {
  title: "Landing pages | Sniporder Admin",
};

export default async function AdminLandingPagesListPage() {
  const { tenantId, role } = await getTenantScopeOrRedirect();
  const isSuperAdmin = role === "super_admin";

  const [pages, tenant, settings] = await Promise.all([
    prisma.landingPage.findMany({
      where: { tenantId },
      orderBy: { updatedAt: "desc" },
      include: {
        product: { select: { name: true, nameEn: true } },
      },
    }),
    prisma.tenant.findUnique({ where: { id: tenantId }, select: { slug: true } }),
    isSuperAdmin ? getOrCreateSiteSettings() : Promise.resolve(null),
  ]);

  const tenantSlug = tenant?.slug ?? "";
  const galleryKeys = new Set(
    settings
      ? parseShowcaseGallery(settings.showcaseGallery)
          .filter(isShowcaseGalleryLandingItem)
          .map((item) => `${item.tenantSlug}/${item.landingSlug}`)
      : [],
  );

  const liveUrls = new Map(
    await Promise.all(
      pages
        .filter((p) => p.isPublished)
        .map(async (p) => [p.id, await buildPublishedLandingLiveUrl(tenantId, p.slug)] as const),
    ),
  );

  return (
    <div>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-neutral-900">Landing pages</h1>
          <p className="mt-1 text-neutral-600">
            Campaign pages for a single product — public URL{" "}
            <code className="rounded bg-neutral-100 px-1 text-sm">/landing/your-slug</code>
          </p>
        </div>
        <Link
          href="/admin/landing-pages/new"
          className="inline-flex items-center justify-center rounded-lg bg-emerald-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-800"
        >
          New landing page
        </Link>
      </div>

      <div className="mt-8 overflow-hidden rounded-xl border border-neutral-200 bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead className="border-b border-neutral-200 bg-neutral-50 text-neutral-600">
              <tr>
                <th className="px-4 py-3 font-medium">Title</th>
                <th className="px-4 py-3 font-medium">Slug</th>
                <th className="px-4 py-3 font-medium">Product</th>
                <th className="px-4 py-3 font-medium">Status</th>
                {isSuperAdmin ? <th className="px-4 py-3 font-medium">Homepage</th> : null}
                <th className="px-4 py-3 font-medium">Analytics</th>
                <th className="px-4 py-3 font-medium">Updated</th>
                <th className="px-4 py-3 font-medium">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {pages.length === 0 ? (
                <tr>
                  <td
                    colSpan={isSuperAdmin ? 8 : 7}
                    className="px-4 py-12 text-center text-neutral-500"
                  >
                    No landing pages yet. Create one to start a product campaign.
                  </td>
                </tr>
              ) : (
                pages.map((p) => (
                  <tr key={p.id} className="hover:bg-neutral-50/80">
                    <td className="px-4 py-3 font-medium text-neutral-900">{p.title}</td>
                    <td className="px-4 py-3 font-mono text-neutral-600">{p.slug}</td>
                    <td className="px-4 py-3 text-neutral-800">{p.product.name}</td>
                    <td className="px-4 py-3">
                      {p.isPublished ? (
                        <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-xs font-semibold text-emerald-800">
                          Published
                        </span>
                      ) : (
                        <span className="rounded-full bg-neutral-100 px-2 py-0.5 text-xs font-medium text-neutral-600">
                          Draft
                        </span>
                      )}
                    </td>
                    {isSuperAdmin ? (
                      <td className="px-4 py-3">
                        {p.isPublished ? (
                          <ShowcaseToggleButton
                            tenantSlug={tenantSlug}
                            landingSlug={p.slug}
                            initialInGallery={galleryKeys.has(`${tenantSlug}/${p.slug}`)}
                          />
                        ) : (
                          <span className="text-xs text-neutral-400">Publish first</span>
                        )}
                      </td>
                    ) : null}
                    <td className="px-4 py-3">
                      {p.isPublished ? (
                        <Link
                          href={`/admin/landing-pages/${p.id}/analytics`}
                          className="font-medium text-emerald-700 hover:underline"
                        >
                          Open analytics
                        </Link>
                      ) : (
                        <span className="text-neutral-400">—</span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-neutral-500">
                      {p.updatedAt.toLocaleString("en-BD", {
                        dateStyle: "short",
                        timeStyle: "short",
                      })}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex flex-wrap gap-2">
                        <Link
                          href={`/admin/landing-pages/${p.id}`}
                          className="font-medium text-emerald-700 hover:underline"
                        >
                          Edit
                        </Link>
                        {p.isPublished ? (
                          <Link
                            href={liveUrls.get(p.id)!}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="font-medium text-neutral-600 hover:underline"
                          >
                            View live
                          </Link>
                        ) : null}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
