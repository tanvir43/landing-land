import { NextResponse } from "next/server";

import { requireSuperAdmin } from "@/lib/api-helpers";
import { prisma } from "@/lib/prisma";
import type { Prisma } from "@/generated/prisma/client";
import { getOrCreateSiteSettings } from "@/lib/settings";
import { parseShowcaseGallery, type ShowcaseGalleryItem } from "@/lib/showcase-gallery";

export const dynamic = "force-dynamic";

const SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

/**
 * Super-admin: add or remove a single landing page from the public homepage gallery.
 * Used by the per-page "Showcase" toggle in the landing pages list. Added entries are
 * appended to the end so existing order is preserved.
 */
export async function POST(request: Request) {
  const { session, response } = await requireSuperAdmin();
  if (!session) return response;

  let body: { tenantSlug?: unknown; landingSlug?: unknown; inGallery?: unknown };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const tenantSlug = String(body.tenantSlug ?? "").trim().toLowerCase();
  const landingSlug = String(body.landingSlug ?? "").trim().toLowerCase();
  const desiredInGallery = Boolean(body.inGallery);

  if (!SLUG_RE.test(tenantSlug) || !SLUG_RE.test(landingSlug)) {
    return NextResponse.json({ error: "Invalid tenant or landing slug." }, { status: 400 });
  }

  if (desiredInGallery) {
    const tenant = await prisma.tenant.findUnique({
      where: { slug: tenantSlug },
      select: { id: true },
    });
    if (!tenant) {
      return NextResponse.json({ error: `Tenant "${tenantSlug}" not found.` }, { status: 404 });
    }
    const page = await prisma.landingPage.findFirst({
      where: { tenantId: tenant.id, slug: landingSlug, isPublished: true },
      select: { id: true },
    });
    if (!page) {
      return NextResponse.json(
        { error: "Only published landing pages can be showcased." },
        { status: 400 },
      );
    }
  }

  const current = await getOrCreateSiteSettings();
  const gallery = parseShowcaseGallery(current.showcaseGallery);
  const without = gallery.filter(
    (item) => !(item.tenantSlug === tenantSlug && item.landingSlug === landingSlug),
  );

  const next: ShowcaseGalleryItem[] = desiredInGallery
    ? [...without, { tenantSlug, landingSlug }]
    : without;

  const updated = await prisma.siteSettings.update({
    where: { id: "site" },
    data: { showcaseGallery: next as unknown as Prisma.InputJsonValue },
    select: { showcaseGallery: true },
  });

  return NextResponse.json({
    ok: true,
    inGallery: desiredInGallery,
    gallery: parseShowcaseGallery(updated.showcaseGallery),
  });
}
