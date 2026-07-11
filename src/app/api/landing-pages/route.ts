import { NextResponse } from "next/server";
import { Prisma } from "@/generated/prisma/client";
import { prisma } from "@/lib/prisma";
import { requireTenantScopedAdmin } from "@/lib/api-helpers";
import { serializeLandingPage } from "@/lib/serialize";
import { parseTheme, validateBlocksArray } from "@/lib/landing-blocks";
import {
  assertCanUseTemplate,
  cloneTemplateBlocks,
  getTemplateById,
} from "@/lib/landing-templates";
import { mergeTemplateThemeWithVariant } from "@/lib/landing-theme-variants";
import { mergeTemplateThemeWithCategorySkin } from "@/lib/landing-category-skins";
import { loadTemplateGateContext } from "@/lib/load-template-gate";
import { tenantOwnsTemplate } from "@/lib/template-entitlements";
import type { LandingLocale } from "@/lib/landing-templates";

const LANDING_LOCALES: readonly LandingLocale[] = ["en", "bn"];

function parseLocale(value: unknown): LandingLocale | null {
  return typeof value === "string" && (LANDING_LOCALES as readonly string[]).includes(value)
    ? (value as LandingLocale)
    : null;
}

export const dynamic = "force-dynamic";

const SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export async function GET() {
  const { tenantId, response } = await requireTenantScopedAdmin();
  if (!tenantId) return response!;

  const pages = await prisma.landingPage.findMany({
    where: { tenantId },
    orderBy: { updatedAt: "desc" },
    include: {
      product: { select: { id: true, name: true, nameEn: true } },
    },
  });

  return NextResponse.json(
    pages.map((p) => ({
      ...serializeLandingPage(p),
      product: p.product,
    })),
  );
}

export async function POST(request: Request) {
  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const scopedTenantId =
    typeof body.scopedTenantId === "string" ? body.scopedTenantId.trim() : null;
  const { tenantId, response } = await requireTenantScopedAdmin({
    explicitTenantId: scopedTenantId,
  });
  if (!tenantId) return response!;

  try {
    const title = typeof body.title === "string" ? body.title.trim() : "";
    const slug = typeof body.slug === "string" ? body.slug.trim().toLowerCase() : "";
    const productId = typeof body.productId === "string" ? body.productId.trim() : "";

    if (!title || !slug || !productId) {
      return NextResponse.json(
        { error: "title, slug, and productId are required" },
        { status: 400 },
      );
    }
    if (!SLUG_RE.test(slug)) {
      return NextResponse.json(
        { error: "slug must be lowercase letters, numbers, and hyphens only" },
        { status: 400 },
      );
    }

    const dup = await prisma.landingPage.findFirst({
      where: { tenantId, slug },
    });
    if (dup) {
      return NextResponse.json({ error: "A landing page with this slug already exists" }, { status: 409 });
    }

    const product = await prisma.product.findFirst({ where: { id: productId, tenantId } });
    if (!product) {
      return NextResponse.json({ error: "Product not found" }, { status: 400 });
    }

    const templateId =
      typeof body.templateId === "string" && body.templateId.trim()
        ? body.templateId.trim()
        : null;

    const requestedLocale = parseLocale(body.locale);
    if (body.locale !== undefined && body.locale !== null && !requestedLocale) {
      return NextResponse.json(
        { error: 'locale must be "en" or "bn"' },
        { status: 400 },
      );
    }

    // Template create: default blocks/theme come from the catalog unless the
    // client sends edited `blocks` (template preview save) — then keep the
    // preview theme so surfaces match what the user saw while editing.
    let blocksPayload: Prisma.InputJsonValue = [];
    let themePayload: Prisma.InputJsonValue =
      typeof body.theme === "object" && body.theme != null
        ? (body.theme as Prisma.InputJsonValue)
        : {};
    // Templates pick their own default locale; standalone pages default to English.
    let localePayload: LandingLocale = requestedLocale ?? "en";

    if (templateId) {
      const ctx = await loadTemplateGateContext(tenantId);
      if (!ctx) {
        return NextResponse.json({ error: "Tenant not found" }, { status: 404 });
      }
      const check = assertCanUseTemplate(
        ctx.tenant,
        getTemplateById(templateId),
        ctx.gate,
      );
      let templateForCreate = check.ok ? check.template : undefined;
      if (!check.ok) {
        if (check.code === "TEMPLATE_NOT_FOUND" || check.code === "THEME_HIDDEN") {
          return NextResponse.json(
            { error: "Template not found", code: "TEMPLATE_NOT_FOUND" },
            { status: 404 },
          );
        }
        if (check.code === "THEME_LOCKED") {
          const owned = await tenantOwnsTemplate(tenantId, templateId);
          if (!owned) {
            return NextResponse.json(
              { error: "Theme locked", code: "THEME_LOCKED" },
              { status: 403 },
            );
          }
          templateForCreate = getTemplateById(templateId);
          if (!templateForCreate) {
            return NextResponse.json(
              { error: "Template not found", code: "TEMPLATE_NOT_FOUND" },
              { status: 404 },
            );
          }
        } else {
          return NextResponse.json(
            { error: "Theme locked", code: "THEME_LOCKED" },
            { status: 403 },
          );
        }
      }
      localePayload = requestedLocale ?? templateForCreate!.defaultLocale;
      if (body.blocks !== undefined) {
        const v = validateBlocksArray(body.blocks);
        if (!v.ok) return NextResponse.json({ error: v.error }, { status: 400 });
        blocksPayload = v.blocks as unknown as Prisma.InputJsonValue;
      } else {
        blocksPayload = cloneTemplateBlocks(
          templateForCreate!,
          localePayload,
        ) as unknown as Prisma.InputJsonValue;
      }
      const requestedSkin =
        typeof body.commerceCategorySkin === "string"
          ? body.commerceCategorySkin.trim()
          : "";
      if (requestedSkin) {
        themePayload = mergeTemplateThemeWithCategorySkin(
          templateForCreate!.theme,
          templateId,
          requestedSkin,
        ) as unknown as Prisma.InputJsonValue;
      } else if (
        body.blocks !== undefined &&
        typeof body.theme === "object" &&
        body.theme != null
      ) {
        themePayload = parseTheme(body.theme) as unknown as Prisma.InputJsonValue;
      } else {
        themePayload = mergeTemplateThemeWithVariant(
          templateForCreate!.theme,
          templateId,
          typeof body.themeVariant === "string" ? body.themeVariant : undefined,
        ) as unknown as Prisma.InputJsonValue;
      }
    } else if (body.blocks !== undefined) {
      const v = validateBlocksArray(body.blocks);
      if (!v.ok) return NextResponse.json({ error: v.error }, { status: 400 });
      blocksPayload = v.blocks as unknown as Prisma.InputJsonValue;
    }

    const page = await prisma.landingPage.create({
      data: {
        tenantId,
        slug,
        title,
        productId,
        templateId,
        isPublished: Boolean(body.isPublished),
        theme: themePayload,
        seo:
          (typeof body.seo === "object" && body.seo != null ? body.seo : {}) as Prisma.InputJsonValue,
        tracking:
          (typeof body.tracking === "object" && body.tracking != null
            ? body.tracking
            : {}) as Prisma.InputJsonValue,
        announcementBar:
          body.announcementBar === null || body.announcementBar === undefined
            ? undefined
            : (body.announcementBar as Prisma.InputJsonValue),
        blocks: blocksPayload,
        locale: localePayload,
        ...(typeof body.funnelConfig === "object" && body.funnelConfig != null
          ? { funnelConfig: body.funnelConfig as Prisma.InputJsonValue }
          : {}),
      },
      include: { product: { select: { id: true, name: true, nameEn: true } } },
    });

    return NextResponse.json(
      {
        ...serializeLandingPage(page),
        product: page.product,
      },
      { status: 201 },
    );
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: "Failed to create landing page" }, { status: 500 });
  }
}
