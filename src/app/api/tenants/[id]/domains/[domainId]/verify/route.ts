import { NextResponse } from "next/server";
import { requireTenantDomainAdmin } from "@/lib/api-helpers";
import {
  getTenantDomainById,
  isTenantDomainError,
  serializeTenantDomainForAdmin,
  verifyAndActivateTenantDomain,
} from "@/server/tenant-domains";

export const dynamic = "force-dynamic";

type Ctx = { params: Promise<{ id: string; domainId: string }> };

export async function POST(_request: Request, context: Ctx) {
  const { id: tenantId, domainId } = await context.params;
  const { session, response } = await requireTenantDomainAdmin(tenantId);
  if (!session) return response;

  try {
    const result = await verifyAndActivateTenantDomain({ tenantId, domainId });
    const row = await getTenantDomainById(domainId, tenantId);
    return NextResponse.json(
      {
        domain: row ? serializeTenantDomainForAdmin(row) : result.domain,
        verification: result.verification,
      },
      { status: result.ok ? 200 : 422 },
    );
  } catch (e) {
    if (isTenantDomainError(e)) {
      const row = await getTenantDomainById(domainId, tenantId);
      return NextResponse.json(
        {
          error: e.message,
          domain: row ? serializeTenantDomainForAdmin(row) : null,
        },
        { status: e.status },
      );
    }
    console.error(e);
    return NextResponse.json({ error: "Verification failed" }, { status: 500 });
  }
}
