import { NextResponse } from "next/server";

import { requireSuperAdmin } from "@/lib/api-helpers";
import { prisma } from "@/lib/prisma";
import type { Prisma } from "@/generated/prisma/client";
import { getTemplateById } from "@/lib/landing-templates";
import { getOrCreateSiteSettings } from "@/lib/settings";
import {
  isShowcaseGalleryLandingItem,
  parseShowcaseGallery,
  setTemplateInShowcaseGallery,
  type ShowcaseGalleryItem,
} from "@/lib/showcase-gallery";

export const dynamic = "force-dynamic";

const SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

/**
 * Super-admin: add or remove a landing page or catalog template from the public
 * homepage gallery. Template toggles are used from Plan & Price; landing toggles
 * remain for the landing-pages list. Added entries are appended.
 */
export async function POST(request: Request) {
  const { session, response } = await requireSuperAdmin();
  if (!session) return response;

  let body: {
    tenantSlug?: unknown;
    landingSlug?: unknown;
    templateId?: unknown;
    inGallery?: unknown;
  };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const desiredInGallery = Boolean(body.inGallery);
  const templateId = String(body.templateId ?? "").trim();

  if (templateId) {
    if (!getTemplateById(templateId)) {
      return NextResponse.json({ error: "Unknown template." }, { status: 404 });
    }
    try {
      const result = await setTemplateInShowcaseGallery(templateId, desiredInGallery);
      return NextResponse.json({
        ok: true,
        inGallery: result.inGallery,
        gallery: result.gallery,
      });
    } catch {
      return NextResponse.json({ error: "Could not update gallery." }, { status: 500 });
    }
  }

  const tenantSlug = String(body.tenantSlug ?? "").trim().toLowerCase();
  const landingSlug = String(body.landingSlug ?? "").trim().toLowerCase();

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
    (item) =>
      !(
        isShowcaseGalleryLandingItem(item) &&
        item.tenantSlug === tenantSlug &&
        item.landingSlug === landingSlug
      ),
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
