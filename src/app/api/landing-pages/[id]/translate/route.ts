import { NextResponse } from "next/server";
import { Prisma } from "@/generated/prisma/client";
import { prisma } from "@/lib/prisma";
import { requireTenantScopedAdmin } from "@/lib/api-helpers";
import { serializeLandingPage } from "@/lib/serialize";
import { parseBlocks, type LandingBlock } from "@/lib/landing-blocks";
import {
  defaultCheckoutBlockForLocale,
  getTemplateById,
  type LandingLocale,
} from "@/lib/landing-templates";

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
 * Deep-enough copy of a template block, reusing the caller-provided `id` so
 * the translated page keeps the same block identity as before. We don't
 * regenerate ids here (unlike `cloneTemplateBlocks`) because the point of
 * translate is an in-place copy swap: the editor's React keys, any lead/order
 * references, and the stored block ordering all stay untouched.
 */
function cloneTemplateBlockWithId(
  source: LandingBlock,
  id: string,
): LandingBlock {
  switch (source.type) {
    case "hero":
      return { ...source, id };
    case "feature-grid":
      return { ...source, id, items: source.items.map((it) => ({ ...it })) };
    case "package-grid":
      return { ...source, id, items: source.items.map((it) => ({ ...it })) };
    case "section-nav":
      return { ...source, id, items: source.items.map((it) => ({ ...it })) };
    case "image-text":
      return { ...source, id };
    case "bullet-list":
      return { ...source, id, items: [...source.items] };
    case "usecases":
      return { ...source, id, items: source.items.map((it) => ({ ...it })) };
    case "testimonials":
      return { ...source, id, items: source.items.map((it) => ({ ...it })) };
    case "faq":
      return { ...source, id, items: source.items.map((it) => ({ ...it })) };
    case "cta":
      return { ...source, id };
    case "checkout":
      return { ...source, id };
    case "logo-strip":
      return { ...source, id, items: source.items.map((it) => ({ ...it })) };
    case "metrics":
      return { ...source, id, items: source.items.map((it) => ({ ...it })) };
    case "integrations":
      return {
        ...source,
        id,
        ...(source.categories ? { categories: [...source.categories] } : {}),
        items: source.items.map((it) => ({ ...it })),
      };
    case "comparison":
      return {
        ...source,
        id,
        columns: source.columns.map((c) => ({ ...c })),
        rows: source.rows.map((r) => ({ ...r, values: [...r.values] })),
      };
  }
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
  const template = existing.templateId
    ? getTemplateById(existing.templateId)
    : undefined;

  let nextBlocks: LandingBlock[] = currentBlocks;
  if (template) {
    const targetBlockset = template.blocksByLocale[locale] ?? [];
    // First occurrence of each sourceKey wins. Templates today carry each
    // sourceKey at most once, but the guard keeps the swap deterministic
    // even if a future template repeats one.
    const targetBySourceKey = new Map<string, LandingBlock>();
    for (const tb of targetBlockset) {
      if (tb.sourceKey && !targetBySourceKey.has(tb.sourceKey)) {
        targetBySourceKey.set(tb.sourceKey, tb);
      }
    }
    if (!targetBySourceKey.has("checkout")) {
      targetBySourceKey.set("checkout", defaultCheckoutBlockForLocale(locale));
    }

    nextBlocks = currentBlocks.map((b) => {
      if (!b.sourceKey) return b;
      const match = targetBySourceKey.get(b.sourceKey);
      if (!match) return b;
      // Defensive: if a future template ever reshuffles a sourceKey across
      // block types, prefer keeping the current block over crashing the
      // editor with a type mismatch.
      if (match.type !== b.type) return b;
      return cloneTemplateBlockWithId(match, b.id);
    });
  }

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
