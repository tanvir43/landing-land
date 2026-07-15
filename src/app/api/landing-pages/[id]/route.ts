import { NextResponse } from "next/server";
import { Prisma } from "@/generated/prisma/client";
import { prisma } from "@/lib/prisma";
import { requireTenantScopedAdmin, tenantMayDelete } from "@/lib/api-helpers";
import { serializeLandingPage } from "@/lib/serialize";
import { mergeLandingPageTrackingForSave, validateBlocksArray } from "@/lib/landing-blocks";
import { getPublishedThemeAccess } from "@/lib/template-entitlements";

export const dynamic = "force-dynamic";

const SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

type Ctx = { params: Promise<{ id: string }> };

export async function GET(_request: Request, context: Ctx) {
  const { tenantId, response } = await requireTenantScopedAdmin();
  if (!tenantId) return response!;

  const { id } = await context.params;

  const page = await prisma.landingPage.findFirst({
    where: { id, tenantId },
    include: { product: { select: { id: true, name: true, nameEn: true } } },
  });
  if (!page) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  return NextResponse.json({
    ...serializeLandingPage(page),
    product: page.product,
  });
}

export async function PUT(request: Request, context: Ctx) {
  const { tenantId, response } = await requireTenantScopedAdmin();
  if (!tenantId) return response!;

  const { id } = await context.params;

  const existing = await prisma.landingPage.findFirst({
    where: { id, tenantId },
  });
  if (!existing) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  try {
    const body = await request.json();

    const title =
      typeof body.title === "string" ? body.title.trim() : existing.title;
    const slug =
      typeof body.slug === "string" ? body.slug.trim().toLowerCase() : existing.slug;

    if (!title) {
      return NextResponse.json({ error: "title is required" }, { status: 400 });
    }
    if (!SLUG_RE.test(slug)) {
      return NextResponse.json(
        { error: "slug must be lowercase letters, numbers, and hyphens only" },
        { status: 400 },
      );
    }

    const dup = await prisma.landingPage.findFirst({
      where: { tenantId, slug, NOT: { id } },
    });
    if (dup) {
      return NextResponse.json({ error: "Another page uses this slug" }, { status: 409 });
    }

    const nextPublished =
      typeof body.isPublished === "boolean" ? body.isPublished : existing.isPublished;
    if (nextPublished && existing.templateId) {
      const access = await getPublishedThemeAccess(tenantId, existing.templateId);
      if (!access.allowed) {
        const message =
          access.reason === "expired"
            ? "Theme subscription expired — renew before publishing this page."
            : access.reason === "inactive"
              ? "Theme is deactivated — contact platform admin before publishing."
              : "Theme is not licensed for this tenant.";
        return NextResponse.json(
          { error: message, code: `THEME_${access.reason.toUpperCase()}` },
          { status: 403 },
        );
      }
    }

    let productId = existing.productId;
    if (typeof body.productId === "string" && body.productId.trim()) {
      const p = await prisma.product.findFirst({
        where: { id: body.productId.trim(), tenantId },
      });
      if (!p) return NextResponse.json({ error: "Product not found" }, { status: 400 });
      productId = p.id;
    }

    let blocksJson: Prisma.InputJsonValue = existing.blocks as Prisma.InputJsonValue;
    if (body.blocks !== undefined) {
      const v = validateBlocksArray(body.blocks);
      if (!v.ok) return NextResponse.json({ error: v.error }, { status: 400 });
      blocksJson = v.blocks as unknown as Prisma.InputJsonValue;
    }

    const page = await prisma.landingPage.update({
      where: { id },
      data: {
        title,
        slug,
        productId,
        isPublished: typeof body.isPublished === "boolean" ? body.isPublished : existing.isPublished,
        theme: (typeof body.theme === "object" && body.theme != null
          ? body.theme
          : existing.theme) as Prisma.InputJsonValue,
        seo: (typeof body.seo === "object" && body.seo != null ? body.seo : existing.seo) as Prisma.InputJsonValue,
        tracking: (() => {
          if (typeof body.tracking !== "object" || body.tracking == null || Array.isArray(body.tracking)) {
            return existing.tracking as Prisma.InputJsonValue;
          }
          const incoming = body.tracking as Record<string, unknown>;
          const newTok =
            typeof body.metaConversionsAccessToken === "string"
              ? body.metaConversionsAccessToken.trim()
              : "";
          const merged = mergeLandingPageTrackingForSave(existing.tracking, incoming, {
            newToken: newTok.length >= 20 ? newTok : undefined,
            clearToken: body.clearMetaConversionsAccessToken === true,
          });
          return merged as Prisma.InputJsonValue;
        })(),
        announcementBar:
          body.announcementBar === undefined
            ? (existing.announcementBar as Prisma.InputJsonValue | typeof Prisma.JsonNull | undefined)
            : body.announcementBar === null
              ? Prisma.JsonNull
              : (body.announcementBar as Prisma.InputJsonValue),
        blocks: blocksJson,
        ...(body.funnelConfig !== undefined
          ? {
              funnelConfig: (body.funnelConfig == null
                ? {}
                : body.funnelConfig) as Prisma.InputJsonValue,
            }
          : {}),
      },
      include: { product: { select: { id: true, name: true, nameEn: true } } },
    });

    return NextResponse.json({
      ...serializeLandingPage(page),
      product: page.product,
    });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: "Failed to update landing page" }, { status: 500 });
  }
}

export async function DELETE(_request: Request, context: Ctx) {
  const { tenantId, role, response } = await requireTenantScopedAdmin();
  if (!tenantId) return response!;
  if (!tenantMayDelete(role)) {
    return NextResponse.json(
      { error: "Only the tenant super admin or platform admin can delete" },
      { status: 403 },
    );
  }

  const { id } = await context.params;

  const existing = await prisma.landingPage.findFirst({
    where: { id, tenantId },
  });
  if (!existing) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  await prisma.landingPage.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
