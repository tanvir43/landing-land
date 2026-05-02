import { NextResponse } from "next/server";
import { requireTenantScopedAdmin } from "@/lib/api-helpers";
import {
  assertCanUseTemplate,
  cloneTemplateBlocks,
  getTemplateById,
  type LandingLocale,
} from "@/lib/landing-templates";
import { loadTemplateGateContext } from "@/lib/load-template-gate";

export const dynamic = "force-dynamic";

type Ctx = { params: Promise<{ id: string }> };

/**
 * GET /api/landing-templates/[id]
 *
 * Returns the full template payload for a single template — including a
 * freshly-cloned `blocks` array (with regenerated ids) and the preset
 * `theme`. The same lock rules as `POST /api/landing-pages` apply: premium
 * templates are only returned when the tenant has unlocked them (or the
 * `ALL_THEMES_FREE` override is on).
 *
 * Accepts an optional `?locale=en|bn` query param to pick the blockset to
 * clone. Invalid or missing values fall back to the template's
 * `defaultLocale` so the ChangeThemeModal preview always gets a usable
 * blockset.
 *
 * Used by the optional "Change theme" flow in the landing-page editor, which
 * needs to hydrate `blocks` + `theme` client-side after the user confirms a
 * swap. Kept separate from the catalog list route to keep that response
 * small.
 */
export async function GET(request: Request, context: Ctx) {
  const { tenantId, response } = await requireTenantScopedAdmin();
  if (!tenantId) return response!;

  const { id } = await context.params;

  const ctx = await loadTemplateGateContext(tenantId);
  if (!ctx) {
    return NextResponse.json({ error: "Tenant not found" }, { status: 404 });
  }

  const check = assertCanUseTemplate(ctx.tenant, getTemplateById(id), ctx.gate);
  if (!check.ok) {
    if (check.code === "TEMPLATE_NOT_FOUND" || check.code === "THEME_HIDDEN") {
      return NextResponse.json(
        { error: "Template not found", code: "TEMPLATE_NOT_FOUND" },
        { status: 404 },
      );
    }
    return NextResponse.json(
      { error: "Theme locked", code: "THEME_LOCKED" },
      { status: 403 },
    );
  }

  const { template } = check;
  const localeParam = new URL(request.url).searchParams.get("locale");
  const locale: LandingLocale =
    localeParam === "en" || localeParam === "bn"
      ? localeParam
      : template.defaultLocale;

  return NextResponse.json({
    id: template.id,
    name: template.name,
    description: template.description,
    tier: template.tier,
    category: template.category,
    previewImage: template.previewImage,
    theme: template.theme,
    locale,
    blocks: cloneTemplateBlocks(template, locale),
  });
}
