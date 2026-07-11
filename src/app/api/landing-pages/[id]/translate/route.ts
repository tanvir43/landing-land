import { NextResponse } from "next/server";
import { Prisma } from "@/generated/prisma/client";
import { prisma } from "@/lib/prisma";
import { requireTenantScopedAdmin } from "@/lib/api-helpers";
import { serializeLandingPage } from "@/lib/serialize";
import { parseBlocks } from "@/lib/landing-blocks";
import { type LandingLocale } from "@/lib/landing-templates";
import { translateBlocksToLocale } from "@/lib/translate-landing-blocks";

export const dynamic = "force-dynamic";

const LANDING_LOCALES: readonly LandingLocale[] = ["en", "bn"];

type Ctx = { params: Promise<{ id: string }> };

function parseLocale(value: unknown): LandingLocale | null {
  return typeof value === "string" &&
    (LANDING_LOCALES as readonly string[]).includes(value)
    ? (value as LandingLocale)
    : null;
}

/**
 * POST /api/landing-pages/[id]/translate
 *
 * Swaps a landing page's block copy to the other locale in place. Body:
 * `{ locale: "en" | "bn" }`.
 *
 * Behaviour, matching the bilingual-template plan:
 * - Looks up the page's `templateId` in the code-side registry and resolves
 *   the template's block preset for the requested locale.
 * - Walks the page's current blocks; for each block that carries a
 *   `sourceKey` matching a template block in the target locale (by shared
 *   `sourceKey` and same `type`), replaces the block's copy in place while
 *   preserving its `id`.
 * - Blocks without a `sourceKey`, or whose `sourceKey` has no counterpart in
 *   the target locale (or whose type drifted), pass through untouched.
 * - Always writes the requested `locale` onto the page even when no blocks
 *   matched — that keeps the editor's language indicator in sync for pages
 *   whose template was removed from the registry or whose blocks predate
 *   `sourceKey`.
 *
 * Callers should warn the merchant that this overwrites their custom copy
 * for template-seeded blocks; this endpoint does not try to preserve user
 * edits to matched blocks.
 */
export async function POST(request: Request, context: Ctx) {
  const { tenantId, response } = await requireTenantScopedAdmin();
  if (!tenantId) return response!;

  const { id } = await context.params;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const locale = parseLocale(
    (body as { locale?: unknown } | null)?.locale,
  );
  if (!locale) {
    return NextResponse.json(
      { error: 'locale must be "en" or "bn"' },
      { status: 400 },
    );
  }

  const existing = await prisma.landingPage.findFirst({
    where: { id, tenantId },
  });
  if (!existing) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const currentBlocks = parseBlocks(existing.blocks);
  const nextBlocks =
    existing.templateId
      ? translateBlocksToLocale(
          currentBlocks,
          String(existing.templateId),
          locale,
        )
      : currentBlocks;

  try {
    const updated = await prisma.landingPage.update({
      where: { id: existing.id },
      data: {
        blocks: nextBlocks as unknown as Prisma.InputJsonValue,
        locale,
      },
      include: { product: { select: { id: true, name: true, nameEn: true } } },
    });

    return NextResponse.json({
      ...serializeLandingPage(updated),
      product: updated.product,
      locale: updated.locale,
    });
  } catch (e) {
    console.error(e);
    return NextResponse.json(
      { error: "Failed to translate landing page" },
      { status: 500 },
    );
  }
}
