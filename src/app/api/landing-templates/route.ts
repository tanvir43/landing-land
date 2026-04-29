import { NextResponse } from "next/server";
import { requireTenantScopedAdmin } from "@/lib/api-helpers";
import { getCatalogForTenant } from "@/lib/landing-templates";
import { loadTemplateGateContext } from "@/lib/load-template-gate";

export const dynamic = "force-dynamic";

/**
 * GET /api/landing-templates
 *
 * Returns the built-in landing-page template catalog decorated with a
 * per-tenant `locked` flag. The response intentionally omits the full
 * `theme` and `blocks` payloads — those are copied server-side when the
 * tenant creates a landing page from a template.
 */
export async function GET() {
  const { tenantId, response } = await requireTenantScopedAdmin();
  if (!tenantId) return response!;

  const ctx = await loadTemplateGateContext(tenantId);
  if (!ctx) {
    return NextResponse.json({ error: "Tenant not found" }, { status: 404 });
  }

  return NextResponse.json(getCatalogForTenant(ctx.tenant, ctx.gate));
}
